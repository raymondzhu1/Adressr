using Adressr.Library.Interfaces;

namespace Adressr.Library.Models
{
    public class ProfileResponse : IProfile
    {
        public int ProfileID { get; set; }
        public required string Name { get; set; }

        public required string ProfilePicLocation { get; set; }

        public required string Education { get; set; }

        public List<ExperienceResponse> Experience { get; set; } = [];

        public List<ProfileHobbyResponse> Hobbies { get; set; } = [];

        public List<ProfileInterestResponse> Interests { get; set; } = [];
    }
}
