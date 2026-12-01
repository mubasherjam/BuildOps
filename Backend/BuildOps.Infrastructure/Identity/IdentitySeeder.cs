using System.Security.Claims;
using BuildOps.Application.Common.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace BuildOps.Infrastructure.Identity;

public static class IdentitySeeder
{
    public static async Task SeedAsync(
        IServiceProvider services)
    {
        using var scope = services.CreateScope();

        var roleManager = scope.ServiceProvider
            .GetRequiredService<RoleManager<IdentityRole>>();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var configuration = scope.ServiceProvider
            .GetRequiredService<IConfiguration>();

        // Step 1: Create all roles.

        foreach (var roleName in Roles.All)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                var result = await roleManager.CreateAsync(
                    new IdentityRole(roleName));

                EnsureSucceeded(result);
            }
        }

        // Step 2: Assign administrator permissions.

        await AssignPermissionsAsync(
            roleManager,
            Roles.Administrator,
            Permissions.All);

        // Step 3: Assign equipment manager permissions.

        await AssignPermissionsAsync(
            roleManager,
            Roles.EquipmentManager,
            new[]
            {
                Permissions.EquipmentCategories.View,
                Permissions.EquipmentCategories.Create,
                Permissions.EquipmentCategories.Edit
            });

        // Step 4: Assign viewer permissions.

        await AssignPermissionsAsync(
            roleManager,
            Roles.Viewer,
            new[]
            {
                Permissions.EquipmentCategories.View
            });

        // Step 5: Read administrator credentials.

        var email = configuration["SeedAdmin:Email"];

        var password = configuration["SeedAdmin:Password"];

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException(
                "Administrator credentials are missing.");
        }

        // Step 6: Find or create administrator.

        var user = await userManager.FindByEmailAsync(email);

        if (user is null)
        {
            user = new ApplicationUser
            {
                UserName = email,
                Email = email,
                FullName = "BuildOps Administrator",
                IsActive = true,
                EmailConfirmed = true
            };

            var result = await userManager.CreateAsync(
                user,
                password);

            EnsureSucceeded(result);
        }

        // Step 7: Assign administrator role.

        if (!await userManager.IsInRoleAsync(
                user,
                Roles.Administrator))
        {
            var result = await userManager.AddToRoleAsync(
                user,
                Roles.Administrator);

            EnsureSucceeded(result);
        }
    }

    private static async Task AssignPermissionsAsync(
        RoleManager<IdentityRole> roleManager,
        string roleName,
        IEnumerable<string> permissions)
    {
        var role = await roleManager.FindByNameAsync(roleName)
            ?? throw new InvalidOperationException(
                $"Role '{roleName}' was not found.");

        var existingClaims =
            await roleManager.GetClaimsAsync(role);

        foreach (var permission in permissions)
        {
            var exists = existingClaims.Any(claim =>
                claim.Type == Permissions.ClaimType &&
                claim.Value == permission);

            if (!exists)
            {
                var result = await roleManager.AddClaimAsync(
                    role,
                    new Claim(
                        Permissions.ClaimType,
                        permission));

                EnsureSucceeded(result);
            }
        }
    }

    private static void EnsureSucceeded(
        IdentityResult result)
    {
        if (!result.Succeeded)
        {
            var errors = string.Join(
                ", ",
                result.Errors.Select(x => x.Description));

            throw new InvalidOperationException(errors);
        }
    }
}