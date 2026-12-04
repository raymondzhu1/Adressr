using Adressr.Data.Model;
using Adressr.Library.Models;

namespace Adressr.Data.Repository.Interface
{
    public interface IExperienceRepository
    {
        /// <summary>
        /// Receives a profile id for some user's profile that then goes and checks the experience table for any
        /// experiences that are flagged as being exported from the career manager to being publically available
        /// in their respective profile.
        /// </summary>
        /// <param name="profileId">
        /// A user's profile ID for their publically displayed profile.
        /// </param>
        /// <param name="cancellationToken">
        /// The cancellation token used in case a user cancels the request midway through the request.
        /// </param>
        /// <returns>
        /// A list of experiences corresponding to the profile id given.
        /// </returns>
        Task<List<Experience>> GetExportedByProfileIdAsync(int profileId, CancellationToken cancellationToken);

        /// <summary>
        /// Gets the list of experiences associated with the user of this user ID.
        /// </summary>
        /// <param name="userId">The User ID to search experiences for.</param>
        /// <param name="cancellationToken">
        /// The cancellation token used in case a user cancels the request midway through the request.
        /// </param>
        /// <returns>
        /// List of current experiences associated with a specific user ID.
        /// </returns>
        Task<List<Experience>> GetCurrentExperiencseByUserIdAsync(int userId, CancellationToken cancellationToken);

        /// <summary>
        /// Gets all of the experiences of the user given.
        /// </summary>
        /// <param name="userId">The User ID to search experiences for.</param>
        /// <param name="cancellationToken">
        /// The cancellation token used in case a user cancels the request midway through the request.
        /// </param>
        /// <returns>
        /// List of experiences associated with this specific user ID.
        /// </returns>
        Task<List<Experience>> GetAllExperienceByUserIdAsync(int userId, CancellationToken cancellationToken);

        /// <summary>
        /// Adds the given Experience to the DB.
        /// </summary>
        /// <param name="experience">The experience to save to database.</param>
        /// <returns>
        /// Task to await on.
        /// </returns>
        Task AddAsync(Experience experience);

        /// <summary>
        /// Updates the Experience's basic properties: CompanyName, RoleTitle, Description, StartDate, EndDate(if available).
        /// </summary>
        /// <param name="experience">
        /// The experience used to update the experience in the database.
        /// </param>
        /// <returns>
        /// The updated experience entry that is to be updated in the database. Returns null if no corresponding experience exists.
        /// </returns>
        Task<Experience?> UpdateGeneralAsync(Experience experience);

        /// <summary>
        /// Gets the experience and tracks it.
        /// </summary>
        /// <param name="experienceId">
        /// Experience ID for the experience entry we need to update.
        /// </param>
        /// <param name="userId">
        /// The user ID for the user trying to request an update.
        /// </param>
        /// <returns>
        /// The updated experience entry to be updated in the database. Returns null if no corresponding experience exists.
        /// </returns>
        Task<Experience?> GetExperienceAuthorizedAsync(int userId, int experienceId);

        /// <summary>
        /// Gets the experience and does not track it.
        /// </summary>
        /// <param name="experienceId">
        /// Experience ID for the experience entry we need to update.
        /// </param>
        /// <param name="userId">
        /// The user ID for the user trying to request an update.
        /// </param>
        /// <returns>
        /// The experience entry from the database with no tracking attached. Returns null if no corresponding experience exists.
        /// </returns>
        Task<Experience?> GetAuthorizedNoTrack(int userId, int experienceId);

        Task<Experience?> GetExperienceWithSkillLoadedAsync(int userId, int experienceId);
    }
}
