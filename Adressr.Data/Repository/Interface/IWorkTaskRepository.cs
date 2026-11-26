using Adressr.Data.Model;

namespace Adressr.Data.Repository.Interface
{
    public interface IWorkTaskRepository
    {
        Task AddAsync(WorkTask task);
        Task AddLaterAsync(WorkTask task);
        Task<WorkTask?> GetTaskWithTrackingAsync(int userId, int taskId);
        Task<WorkTask?> GetTaskAndRelatedWithTrackingAsync(int userId, int taskId);
        Task<List<WorkTask>> GetTaskByExperienceIdsAsync(IReadOnlyCollection<int> readOnlyExperienceIds, CancellationToken cancellationToken);
        Task<WorkTask?> GetTaskAndLoadRelatedAsync(int taskId, int userId);
    }
}
