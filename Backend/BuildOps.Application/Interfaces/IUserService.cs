using BuildOps.Application.DTOs.Users;

namespace BuildOps.Application.Interfaces;

public interface IUserService
{
    Task<UserDto> CreateAsync(
        CreateUserDto request);
}