using BuildOps.Application.DTOs.Auth;

namespace BuildOps.Application.Interfaces;

public interface IAuthService
{
    Task<LoginResponseDto?> LoginAsync(
        LoginRequestDto request);
}