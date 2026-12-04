using Adressr.Library.Models;

namespace Adressr.Service.Interface
{
    public interface ISkillService
    {
        Task<SkillResponse> AddSkillToExperienceAsync(int userId, int experienceId, SkillRequest request);
        Task DeleteSkillFromExperienceAsync(int userId, int experienceId, string skillName);
    }
}
