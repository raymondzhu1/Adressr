using Adressr.Data.Model;
using Adressr.Data.Repository.Interface;
using Microsoft.EntityFrameworkCore;

namespace Adressr.Data.Repository
{
    public class ExperienceRepository : IExperienceRepository
    {
        private readonly AdressrContext _context;

        public ExperienceRepository(AdressrContext context)
        {
            _context = context;
        }

        public async Task AddAsync(Experience experience)
        {
            _context.Experiences.Add(experience);
            await _context.SaveChangesAsync();
            return;
        }

        public async Task<Experience?> GetAuthorizedNoTrack(int userId, int experienceId)
        {
            Experience? experience = await _context.Experiences.AsNoTracking().FirstOrDefaultAsync(exp => exp.ExperienceID == experienceId && exp.Profile.UserID == userId);
            return experience;
        }

        public async Task<Experience?> GetExperienceAuthorizedAsync(int userId, int experienceId)
        {
            Experience? experience = await _context.Experiences.FirstOrDefaultAsync(exp => exp.ExperienceID == experienceId && exp.Profile.UserID == userId);
            return experience;
        }

        public Task<List<Experience>> GetExportedByProfileIdAsync(int profileId, CancellationToken cancellationToken)
        {
            return _context.Experiences.AsNoTracking().Where(exp => exp.ProfileID == profileId && exp.IsExported).OrderByDescending(exp => exp.StartDate).ToListAsync(cancellationToken);
        }

        public Task<List<Experience>> GetCurrentExperiencseByUserIdAsync(int userId, CancellationToken cancellationToken)
        {
            return _context.Experiences.AsNoTracking().Where(exp => exp.Profile.UserID == userId && exp.EndDate == null).OrderByDescending(exp => exp.StartDate).ToListAsync(cancellationToken);
        }

        public Task<List<Experience>> GetAllExperienceByUserIdAsync(int userId, CancellationToken cancellationToken)
        {
            //Could've probably done some kind of factory design pattern with GetCurrentExperiences, but I'll just throw this in for now.
            return _context.Experiences.AsNoTracking().Where(exp => exp.Profile.UserID == userId).OrderByDescending(exp => exp.StartDate).ToListAsync(cancellationToken);
        }

        public Task<Experience?> GetExperienceWithSkillLoadedAsync(int userId, int experienceId)
        {
            return _context.Experiences.Include(experience => experience.Skills).SingleOrDefaultAsync(experience => experience.ExperienceID == experienceId && experience.Profile.UserID == userId);
        }

        public async Task<Experience?> UpdateGeneralAsync(Experience experience)
        {
            //This is but one part of the update process, so no SaveChangesAsync() at the end here, otherwise this whole process is not atomic. Still need to update work tasks and maybe skills.
            Experience? queriedResult = await _context.Experiences.FirstOrDefaultAsync(exp => exp.ExperienceID == experience.ExperienceID);
            if(queriedResult == null)
            {
                return null;
            }

            queriedResult.CompanyName = experience.CompanyName;
            queriedResult.RoleTitle = experience.RoleTitle;
            queriedResult.Description = experience.Description;
            queriedResult.StartDate = experience.StartDate;
            queriedResult.EndDate = experience.EndDate;

            return queriedResult;  
        }
    }
}
