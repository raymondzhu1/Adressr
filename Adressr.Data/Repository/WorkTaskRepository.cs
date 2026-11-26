using Adressr.Data.Model;
using Adressr.Data.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace Adressr.Data.Repository
{
    public class WorkTaskRepository : IWorkTaskRepository
    {
        private readonly AdressrContext _context;

        public WorkTaskRepository(AdressrContext context)
        {
            _context = context;
        }

        public async Task AddAsync(WorkTask task)
        {
            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            return;
        }

        public Task AddLaterAsync(WorkTask task)
        {
            _context.Tasks.Add(task);
            return Task.CompletedTask;
        }

        public Task<WorkTask?> GetTaskWithTrackingAsync(int userId, int taskId)
        {
            return _context.Tasks.Where(task => task.WorkTaskID == taskId && task.Experience.Profile.UserID == userId).SingleOrDefaultAsync();
        }

        public Task<WorkTask?> GetTaskAndRelatedWithTrackingAsync(int userId, int taskId)
        {
            return _context.Tasks.Include(task => task.Experience).Include(task => task.SubTasks).Include(task => task.ParentTask).Where(task => task.WorkTaskID == taskId && task.Experience.Profile.UserID == userId).SingleOrDefaultAsync();
        }

        public Task<List<WorkTask>> GetTaskByExperienceIdsAsync(IReadOnlyCollection<int> readOnlyExperienceIds, CancellationToken cancellationToken)
        {
            return _context.Tasks.AsNoTracking().Where(task => readOnlyExperienceIds.Contains(task.ExperienceID)).ToListAsync(cancellationToken);
        }

        public Task<WorkTask?> GetTaskAndLoadRelatedAsync(int taskId, int userId)
        {
            //AsSplitQuery should be fine here since it's used for user task updates pre-checks so hopefully user isn't messing with a ton of stuff at once in split milliseconds?
            return _context.Tasks.Include(task => task.Experience).Include(task => task.SubTasks).Include(task => task.ParentTask).ThenInclude(parent => parent!.SubTasks).AsSplitQuery().SingleOrDefaultAsync(task => task.WorkTaskID == taskId && task.Experience.Profile.UserID == userId);
        }
    }
}
