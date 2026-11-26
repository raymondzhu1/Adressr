using Adressr.Library.Models;
using Adressr.Service.Interface;
using AdressrNET.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AdressrNET.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WorkTaskController : ControllerBase
    {
        private readonly IWorkTaskService _workTaskService;

        public WorkTaskController(IWorkTaskService workTaskService)
        {
            _workTaskService = workTaskService;
        }

        [HttpGet("dashboard")]
        public async Task<List<DashboardExpTaskResponse>> DashboardGetTasks(CancellationToken cancellationToken)
        {
            List<DashboardExpTaskResponse> response = await _workTaskService.GetOpenTasksForUserAsync(User.GetUserId(), cancellationToken);
            return response;
        }

        [HttpPost("addtask/{experienceId:int}")]
        public async Task<ActionResult<WorkTaskResponse>> AddWorkTaskToExperience(int experienceId, CreateWorkTaskRequest request)
        {
            WorkTaskResponse response = await _workTaskService.AddTaskToExperienceAsync(User.GetUserId(), experienceId, request);
            return CreatedAtAction(nameof(ExperienceController.GetExperiences), "Experience", null, response);
        }

        [HttpPost("addsubtask/{parentTaskId:int}")]
        public async Task<ActionResult<WorkTaskResponse>> AddSubTaskToTask(int parentTaskId, CreateSubTask request)
        {
            WorkTaskResponse response = await _workTaskService.AddSubtaskToTaskAsync(User.GetUserId(), parentTaskId, request);
            return CreatedAtAction(nameof(ExperienceController.GetExperiences), "Experience", null, response);
        }

        [HttpPatch("taskcompletion/{workTaskId:int}")]
        public async Task<IActionResult> UpdateTaskCompletion(int workTaskId, UpdateTaskCompletionRequest request)
        {
            await _workTaskService.SetCompletionAsync(User.GetUserId(), workTaskId, request);
            return NoContent();
        }
    }
}
