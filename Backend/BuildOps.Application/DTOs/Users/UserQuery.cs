using BuildOps.Application.DTOs.Common;

namespace BuildOps.Application.DTOs.Users;

public class UserQuery : PaginationRequest
{
    public bool? IsActive { get; set; }

    public string? Role { get; set; }
}