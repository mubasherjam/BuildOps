using System.ComponentModel.DataAnnotations;

namespace BuildOps.Application.DTOs.Users;

public class AssignRoleDto
{
    [Required]
    public string Role { get; set; }
        = string.Empty;
}