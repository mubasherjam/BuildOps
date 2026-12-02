using BuildOps.Application.Common.Authorization;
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

    private readonly RoleManager<IdentityRole>
        _roleManager;

    private readonly JwtTokenService _tokenService;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        RoleManager<IdentityRole> roleManager,
        JwtTokenService tokenService)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _roleManager = roleManager;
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

        // Retrieve assigned roles.

        var roles = await _userManager.GetRolesAsync(user);

        // Retrieve permissions from assigned roles.

        var permissions = new HashSet<string>(
            StringComparer.Ordinal);

        foreach (var roleName in roles)
        {
            var role = await _roleManager
                .FindByNameAsync(roleName);

            if (role is null)
            {
                continue;
            }

            var claims = await _roleManager
                .GetClaimsAsync(role);

            foreach (var claim in claims)
            {
                if (claim.Type == Permissions.ClaimType)
                {
                    permissions.Add(claim.Value);
                }
            }
        }

        // Generate JWT with roles and permissions.

        var tokenResult = _tokenService.GenerateToken(
            user,
            roles,
            permissions);

        return new LoginResponseDto
        {
            UserId = user.Id,

            FullName = user.FullName,

            Email = user.Email ?? string.Empty,

            AccessToken = tokenResult.Token,

            ExpiresAt = tokenResult.ExpiresAt,

            Roles = roles.ToList(),

            Permissions = permissions.ToList()
        };
    }
}