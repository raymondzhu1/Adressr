using System.ComponentModel.DataAnnotations;

namespace Adressr.Library.Models
{
    public class CreateSubTask
    {
        [Required, MaxLength(1000)]
        public required string Description { get; set; }

        public bool IsDone { get; set; }

        public DateTime? CompletedDate { get; set; }
    }
}
