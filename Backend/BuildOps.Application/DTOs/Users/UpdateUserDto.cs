using System.ComponentModel.DataAnnotations;

namespace BuildOps.Application.DTOs.Users;

public class UpdateUserDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; }
        = string.Empty;
}