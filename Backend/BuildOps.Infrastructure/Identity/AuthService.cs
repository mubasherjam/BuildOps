using BuildOps.Application.DTOs.Auth;
using BuildOps.Application.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace BuildOps.Infrastructure.Identity;

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser>
        _userManager;

    private readonly SignInManager<ApplicationUser>
        _signInManager;

    private readonly JwtTokenService _tokenService;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        JwtTokenService tokenService)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _tokenService = tokenService;
    }

    public async Task<LoginResponseDto?> LoginAsync(
        LoginRequestDto request)
    {
        var user = await _userManager.FindByEmailAsync(
            request.Email.Trim());

        if (user is null || !user.IsActive)
        {
            return null;
        }

        var result = await _signInManager
            .CheckPasswordSignInAsync(
                user,
                request.Password,
                lockoutOnFailure: true);

        if (!result.Succeeded)
        {
            return null;
        }

        var tokenResult =
            _tokenService.GenerateToken(user);

        return new LoginResponseDto
        {
            UserId = user.Id,

            FullName = user.FullName,

            Email = user.Email ?? string.Empty,

            AccessToken = tokenResult.Token,

            ExpiresAt = tokenResult.ExpiresAt
        };
    }
}