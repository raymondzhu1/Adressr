using Adressr.Data.Model;
using Adressr.Data.Repository.Interface;
using Adressr.Library.Models;
using Adressr.Service.Interface;
using Adressr.Library.CustomExceptions;

namespace Adressr.Service
{
    public class WorkTaskService : IWorkTaskService
    {
        private readonly IExperienceRepository _experienceRepository;
        private readonly IWorkTaskRepository _workTaskRepository;
        private readonly IRepositorySaver _repositorySaver;

        private const int MaxTasksPerExperienceForDashboard = 5;

        public WorkTaskService(IExperienceRepository experienceRepository, IWorkTaskRepository workTaskRepository, IRepositorySaver repositorySaver)
        {
            _experienceRepository = experienceRepository;
            _workTaskRepository = workTaskRepository;
            _repositorySaver = repositorySaver;
        }

        private static void ApplyCompletion(WorkTask task, bool isDone)
        {
            if(task.IsDone == isDone)
            {
                return;
            }

            task.IsDone = isDone;
            task.CompletedDate = isDone ? DateTime.UtcNow : null;
        }

        private static WorkTask AddSubtaskToTask(WorkTask parentTask, CreateSubTask childTask)
        {
            WorkTask subTask = new WorkTask
            {
                Description = childTask.Description,
                IsDone = childTask.IsDone,
                ExperienceID = parentTask.ExperienceID
            };
            if (childTask.IsDone)
            {
                subTask.CompletedDate = (childTask.CompletedDate is not null) ? childTask.CompletedDate : DateTime.UtcNow;
            }
            else
            {
                subTask.CompletedDate = null;
            }

            parentTask.SubTasks.Add(subTask);
            return subTask;
        }

        public async Task<List<DashboardExpTaskResponse>> GetOpenTasksForUserAsync(int userId, CancellationToken cancellationToken)
        {
            List<Experience> experiences = await _experienceRepository.GetCurrentExperiencseByUserIdAsync(userId, cancellationToken);
            if (experiences.Count == 0)
            {
                //This section implies the user to be working somewhere, or more technically that they need to have an experience before having tasks.
                //remove this section when that is no longer the case.
                return [];
            }

            List<int> experienceIds = experiences.Select(exp => exp.ExperienceID).ToList();
            List<WorkTask> tasks = await _workTaskRepository.GetTaskByExperienceIdsAsync(experienceIds, cancellationToken);
            ILookup<int, WorkTask> lookupTaskByExpID = tasks.ToLookup(task => task.ExperienceID);

            return experiences.Select(exp =>
            {
                ILookup<int?, WorkTask> parentLookup = lookupTaskByExpID[exp.ExperienceID].ToLookup(task => task.ParentTaskID);
                List<WorkTask> openTasks = parentLookup[null].Where(task => !task.IsDone).OrderBy(task => task.CreatedDate).ToList();
                int taskCounter = 0;

                return new DashboardExpTaskResponse
                {
                    ExperienceID = exp.ExperienceID,
                    CompanyName = exp.CompanyName,
                    RoleTitle = exp.RoleTitle,
                    IsExported = exp.IsExported,
                    OpenTaskCount = openTasks.Count,
                    Tasks = openTasks.TakeWhile(task => taskCounter < MaxTasksPerExperienceForDashboard).Select(task => 
                    {
                        taskCounter++;
                        return new DashboardTaskMiniResponse
                        {
                            WorkTaskID = task.WorkTaskID,
                            Description = task.Description,
                            IsDone = task.IsDone,
                            SubTasks = parentLookup[task.WorkTaskID].Where(sub => !sub.IsDone).OrderBy(sub => sub.CreatedDate).TakeWhile(sub => taskCounter < MaxTasksPerExperienceForDashboard).Select(sub =>
                            {
                                taskCounter++;
                                return new DashboardSubTaskResponse
                                {
                                    WorkTaskID = sub.WorkTaskID,
                                    Description = sub.Description,
                                    IsDone = sub.IsDone
                                };
                            }).ToList()
                        };
                    }).ToList()
                };
            }).Where(group => group.OpenTaskCount > 0).ToList();
        }

        public async Task SetCompletionAsync(int userId, int workTaskId, UpdateTaskCompletionRequest request)
        {
            WorkTask task = await _workTaskRepository.GetTaskAndLoadRelatedAsync(workTaskId, userId) ?? throw new NotFoundException(nameof(WorkTask), workTaskId);

            if(task.Experience.EndDate is not null && !request.IsDone)
            {
                throw new ConflictException("Cannot change task's completion to incomplete after experience has already ended.");
            }

            if(task.SubTasks.Count > 0)
            {
                //If you ever support multi-subtasks this will obviously break.
                throw new ConflictException("This task's completion is based off its subtask completion.");
            }

            ApplyCompletion(task, request.IsDone);

            WorkTask? parent = task.ParentTask;
            if(parent is not null)
            {
                ApplyCompletion(parent, parent.SubTasks.All(sibling => sibling.IsDone)); //Check if all subtasks are done, if done set parent task's IsDone to true.
            }

            await _repositorySaver.SaveChangesAsync();
        }

        public async Task<WorkTaskResponse> AddSubtaskToTaskAsync(int userId, int parentTaskId, CreateSubTask request)
        {
            WorkTask parentTask = await _workTaskRepository.GetTaskAndRelatedWithTrackingAsync(userId, parentTaskId) ?? throw new NotFoundException(nameof(WorkTask), parentTaskId);

            if(parentTask.Experience.EndDate is not null && !request.IsDone)
            {
                throw new ConflictException("A subtask is not allowed to be incomplete if experience is completed. Please add it as finished.");
            }

            if(request.CompletedDate is DateTime date)
            {
                if (date > DateTime.UtcNow)
                {
                    throw new ConflictException("A completion date cannot be in the future.");
                }
                if (DateOnly.FromDateTime(date) < parentTask.Experience.StartDate)
                {
                    throw new ConflictException("A completion date cannot be before the experience even started.");
                }
                if (parentTask.Experience.EndDate is not null)
                {
                    if (DateOnly.FromDateTime(date) > parentTask.Experience.EndDate)
                    {
                        throw new ConflictException("A completion date cannot be after the experience already ended. Add when you completed during the experience, add a new experience, or edit the experience's end date.");
                    }
                }
            }

            WorkTask subTask = AddSubtaskToTask(parentTask, request);

            //if(parentTask.IsDone && !subTask.IsDone)
            //{
            ApplyCompletion(parentTask, parentTask.SubTasks.All(subTask => subTask.IsDone)); //If there exists a subtask that isn't done now, then parentTask isDone will be false and CompletedDate will be nulled.
            //}

            await _workTaskRepository.AddAsync(subTask);

            WorkTaskResponse toReturn = new WorkTaskResponse
            {
                WorkTaskID = subTask.WorkTaskID,
                Description = subTask.Description,
                IsDone = subTask.IsDone,
                CreatedDate = subTask.CreatedDate,
                CompletedDate = subTask.CompletedDate
            };
            return toReturn;
        }

        public async Task<WorkTaskResponse> AddTaskToExperienceAsync(int userId, int experienceId, CreateWorkTaskRequest request)
        {
            Experience experience = await _experienceRepository.GetAuthorizedNoTrack(userId, experienceId) ?? throw new NotFoundException(nameof(Experience), experienceId);

            //List<CreateSubTask> subTasks = request.SubTasks.Select(subtask => new CreateSubTask //Uncomment if SubTasks in CreateWorkTaskRequest changes again to another type/support multilayer subtasks.
            //{
            //    Description = subtask.Description,
            //    IsDone = subtask.IsDone
            //}).ToList();
            if(experience.EndDate is not null && (!request.IsDone || request.SubTasks.Any(subTask => !subTask.IsDone)))
            {
                throw new ConflictException("A task or its subtask is not allowed to have an unfinished task.");
            }

            if(request.CompletedDate is DateTime date)
            {
                if(date > DateTime.UtcNow)
                {
                    throw new ConflictException("A completion date cannot be in the future.");
                }
                if(DateOnly.FromDateTime(date) < experience.StartDate)
                {
                    throw new ConflictException("A completion date cannot be before the experience even started.");
                }
                if (experience.EndDate is not null)
                {
                    if (DateOnly.FromDateTime(date) > experience.EndDate)
                    {
                        throw new ConflictException("A task's completion date cannot be after the experience already ended. Either make a new experience, edit the experience end date, or fix the end date of this task to be before the end date.");
                    }
                }
            }

            WorkTask parentTask = new WorkTask
            {
                Description = request.Description,
                IsDone = false,
                ExperienceID = experienceId
            };

            foreach (CreateSubTask subtask in request.SubTasks) 
            {
                //Add this to list of tasks in experience.
                WorkTask translated = AddSubtaskToTask(parentTask, subtask);
                await _workTaskRepository.AddLaterAsync(translated);
            }

            if (parentTask.SubTasks.All(sibling => sibling.IsDone))
            {
                if(parentTask.SubTasks.Count == 0)
                {
                    parentTask.IsDone = request.IsDone;
                    parentTask.CompletedDate = request.IsDone ? request.CompletedDate : null;
                }
                else
                {
                    parentTask.IsDone = true;
                    parentTask.CompletedDate = (parentTask.SubTasks.Count > 0) ? parentTask.SubTasks.Max(subTask => subTask.CompletedDate) : DateTime.UtcNow;
                }
            }
            else
            {
                parentTask.CompletedDate = null;
            }

            await _workTaskRepository.AddAsync(parentTask);

            WorkTaskResponse response = new WorkTaskResponse
            {
                WorkTaskID = parentTask.WorkTaskID,
                Description = parentTask.Description,
                IsDone = parentTask.IsDone,
                CreatedDate = parentTask.CreatedDate,
                CompletedDate = parentTask.CompletedDate,
                SubTasks = parentTask.SubTasks.Select(subTask => new WorkTaskResponse
                {
                    WorkTaskID = subTask.WorkTaskID,
                    Description = subTask.Description,
                    IsDone = subTask.IsDone,
                    CreatedDate = subTask.CreatedDate,
                    CompletedDate = subTask.CompletedDate
                }).ToList()
            };
            return response;
        }
    }
}
