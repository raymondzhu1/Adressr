using Adressr.Data.Model;
using Adressr.Data.Repository.Interface;
using Adressr.Library.CustomExceptions;
using Adressr.Library.Models;
using Adressr.Service.Interface;

namespace Adressr.Service
{
    public class SkillService : ISkillService
    {
        private readonly ISkillRepository _skillRepository;
        private readonly IExperienceRepository _experienceRepository;
        private readonly IRepositorySaver _repositorySaver;

        public SkillService(ISkillRepository skillRepository, IExperienceRepository experienceRepository, IRepositorySaver repositorySaver)
        {
            _skillRepository = skillRepository;
            _experienceRepository = experienceRepository;
            _repositorySaver = repositorySaver;
        }

        private static SkillResponse ToResponse(Skill skill)
        {
            return new SkillResponse
            {
                Name = skill.Name
            };
        }

        private static Skill ToSkill(SkillRequest request)
        {
            return new Skill
            {
                Name = request.Name
            };
        }

        public async Task<SkillResponse> AddSkillToExperienceAsync(int userId, int experienceId, SkillRequest request)
        {
            Experience experience = await _experienceRepository.GetExperienceWithSkillLoadedAsync(userId, experienceId) ?? throw new NotFoundException(nameof(Experience), experienceId);
            Skill? skillCheck = experience.Skills.FirstOrDefault((skill) => skill.Name == request.Name);

            if (skillCheck is not null)
            {
                throw new ConflictException("Skill already exists for this experience.");
            }

            Skill? skill = await _skillRepository.GetSkillAsync(request.Name);
            if(skill is null)
            {
                skill = ToSkill(request);
                await _skillRepository.AddLaterAsync(skill);
            }

            experience.Skills.Add(skill);
            await _repositorySaver.SaveChangesAsync();

            return ToResponse(skill);
        }

        public async Task DeleteSkillFromExperienceAsync(int userId, int experienceId, string skillName)
        {
            Experience experience = await _experienceRepository.GetExperienceWithSkillLoadedAsync(userId, experienceId) ?? throw new NotFoundException(nameof(Experience), experienceId);
            Skill skill = experience.Skills.FirstOrDefault((skill) => skill.Name == skillName) ?? throw new NotFoundException(nameof(Skill));

            experience.Skills.Remove(skill);
            await _repositorySaver.SaveChangesAsync();
        }
    }
}
