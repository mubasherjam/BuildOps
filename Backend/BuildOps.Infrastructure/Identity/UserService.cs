using BuildOps.Application.Common.Authorization;
using BuildOps.Application.DTOs.Users;
using BuildOps.Application.Interfaces;
using BuildOps.Domain.Exceptions;
using BuildOps.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;

namespace BuildOps.Infrastructure.Identity;

public class UserService : IUserService
{
    private readonly UserManager<ApplicationUser>
        _userManager;

    private readonly RoleManager<IdentityRole>
        _roleManager;

    private readonly BuildOpsDbContext _context;

    public UserService(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        BuildOpsDbContext context)
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _context = context;
    }

    public async Task<UserDto> CreateAsync(
        CreateUserDto request)
    {
        var fullName = request.FullName.Trim();

        var email = request.Email.Trim();

        var roleName = request.Role.Trim();

        // Step 1: Validate full name.

        if (string.IsNullOrWhiteSpace(fullName))
        {
            throw new DomainValidationException(
                "Full name is required.");
        }

        // Step 2: Validate the requested role.

        if (!Roles.All.Contains(roleName))
        {
            throw new DomainValidationException(
                "Invalid role selected.");
        }

        // Administrator provisioning remains
        // separate from normal user creation.

        if (roleName == Roles.Administrator)
        {
            throw new DomainValidationException(
                "Administrator accounts cannot be created through this endpoint.");
        }

        if (!await _roleManager.RoleExistsAsync(roleName))
        {
            throw new DomainValidationException(
                "The selected role does not exist.");
        }

        // Step 3: Check duplicate email.

        var existingUser =
            await _userManager.FindByEmailAsync(email);

        if (existingUser is not null)
        {
            throw new DomainValidationException(
                "A user with this email already exists.");
        }

        // Step 4: Begin database transaction.

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        // Step 5: Create user object.

        var user = new ApplicationUser
        {
            FullName = fullName,

            UserName = email,

            Email = email,

            IsActive = true,

            EmailConfirmed = false,

            CreatedAt = DateTime.UtcNow
        };

        // Step 6: Create Identity account.

        var createResult =
            await _userManager.CreateAsync(
                user,
                request.Password);

        EnsureSucceeded(createResult);

        // Step 7: Assign requested role.

        var roleResult =
            await _userManager.AddToRoleAsync(
                user,
                roleName);

        EnsureSucceeded(roleResult);

        // Step 8: Commit database transaction.

        await transaction.CommitAsync();

        // Step 9: Return response.

        return new UserDto
        {
            Id = user.Id,

            FullName = user.FullName,

            Email = user.Email ?? string.Empty,

            IsActive = user.IsActive,

            CreatedAt = user.CreatedAt,

            Roles = new List<string>
            {
                roleName
            }
        };
    }

    private static void EnsureSucceeded(
        IdentityResult result)
    {
        if (!result.Succeeded)
        {
            var errors = string.Join(
                ", ",
                result.Errors.Select(
                    error => error.Description));

            throw new DomainValidationException(errors);
        }
    }
}