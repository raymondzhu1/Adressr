using Adressr.Library.Models;

namespace Adressr.Service.Interface
{
    public interface IWorkTaskService
    {
        Task<List<DashboardExpTaskResponse>> GetOpenTasksForUserAsync(int userId, CancellationToken cancellationToken);
        Task SetCompletionAsync(int userId, int workTaskId, UpdateTaskCompletionRequest request);
        Task<WorkTaskResponse> AddSubtaskToTaskAsync(int userId, int parentTaskId, CreateSubTask request);
        Task<WorkTaskResponse> AddTaskToExperienceAsync(int userId, int experienceId, CreateWorkTaskRequest request);
    }
}
