using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Adressr.Service.Interface;
using Adressr.Library.Models;
using AdressrNET.Extensions;
using System.ComponentModel.DataAnnotations;

namespace AdressrNET.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SkillController : ControllerBase
    {
        private readonly ISkillService _skillService;

        public SkillController(ISkillService skillService)
        {
            _skillService = skillService;
        }

        [HttpPost("addskilltoexperience/{experienceId:int}")]
        public async Task<ActionResult<SkillResponse>> AddSkillToExperience(int experienceId, SkillRequest request)
        {
            SkillResponse response = await _skillService.AddSkillToExperienceAsync(User.GetUserId(), experienceId, request);
            return CreatedAtAction(nameof(ExperienceController.GetExperiences), "Experience", null, response);
        }

        [HttpDelete("removeskillfromexperience/{experienceId:int}/skills")]
        public async Task<IActionResult> RemoveSkillFromExperience(int experienceId, [FromQuery, MinLength(1), MaxLength(40)] string name)
        {
            await _skillService.DeleteSkillFromExperienceAsync(User.GetUserId(), experienceId, name);
            return NoContent();
        }
    }
}
