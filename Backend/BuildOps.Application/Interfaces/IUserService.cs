
using BuildOps.Application.DTOs.Common;
using BuildOps.Application.DTOs.Users;

namespace BuildOps.Application.Interfaces;

public interface IUserService
{
    Task<UserDto> CreateAsync(
        CreateUserDto request);

    Task<PagedResult<UserDto>> GetPagedAsync(
        UserQuery request);

    Task<UserSummaryDto> GetSummaryAsync();

    Task<IReadOnlyList<string>> GetRolesAsync();

    Task<UserDto?> GetByIdAsync(
        string id);

    Task<UserDto?> UpdateAsync(
        string id,
        UpdateUserDto request);

    Task<bool> UpdateStatusAsync(
        string id,
        UpdateUserStatusDto request,
        string currentUserId);

    Task<bool> AssignRoleAsync(
        string id,
        AssignRoleDto request,
        string currentUserId);
}
