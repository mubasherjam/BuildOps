using BuildOps.Application.Common.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace BuildOps.Infrastructure.Identity;

public static class UserProvisioning
{
    public static async Task CreateUserAsync(
        IServiceProvider services)
    {
        using var scope = services.CreateScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var roleManager = scope.ServiceProvider
            .GetRequiredService<RoleManager<IdentityRole>>();

        Console.Write("Full Name: ");
        var fullName = Console.ReadLine()?.Trim();

        Console.Write("Email: ");
        var email = Console.ReadLine()?.Trim();

        Console.Write("Password: ");
        var password = ReadPassword();

        Console.WriteLine("Available roles:");

        foreach (var role in Roles.All)
        {
            if (role != Roles.Administrator)
            {
                Console.WriteLine($"- {role}");
            }
        }

        Console.Write("Role: ");
        var roleName = Console.ReadLine()?.Trim();

        if (string.IsNullOrWhiteSpace(fullName) ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(password) ||
            string.IsNullOrWhiteSpace(roleName))
        {
            Console.WriteLine("All fields are required.");
            return;
        }

        if (!Roles.All.Contains(roleName) ||
            roleName == Roles.Administrator ||
            !await roleManager.RoleExistsAsync(roleName))
        {
            Console.WriteLine("Invalid role.");
            return;
        }

        var existingUser =
            await userManager.FindByEmailAsync(email);

        if (existingUser is not null)
        {
            Console.WriteLine("User already exists.");
            return;
        }

        var user = new ApplicationUser
        {
            FullName = fullName,
            Email = email,
            UserName = email,
            IsActive = true,
            EmailConfirmed = false,
            CreatedAt = DateTime.UtcNow
        };

        var result = await userManager.CreateAsync(
            user,
            password);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
            {
                Console.WriteLine(error.Description);
            }

            return;
        }

        var roleResult = await userManager.AddToRoleAsync(
            user,
            roleName);

        if (!roleResult.Succeeded)
        {
            foreach (var error in roleResult.Errors)
            {
                Console.WriteLine(error.Description);
            }

            var cleanupResult =
                await userManager.DeleteAsync(user);

            if (!cleanupResult.Succeeded)
            {
                Console.WriteLine(
                    "Account cleanup failed. Inspect the database.");
            }

            return;
        }

        Console.WriteLine("User created successfully!");
        Console.WriteLine($"Email: {email}");
        Console.WriteLine($"Role: {roleName}");
    }

    private static string ReadPassword()
    {
        var password = new System.Text.StringBuilder();

        while (true)
        {
            var key = Console.ReadKey(intercept: true);

            if (key.Key == ConsoleKey.Enter)
            {
                break;
            }

            if (key.Key == ConsoleKey.Backspace)
            {
                if (password.Length > 0)
                {
                    password.Length--;
                }
            }
            else if (!char.IsControl(key.KeyChar))
            {
                password.Append(key.KeyChar);
            }
        }

        Console.WriteLine();

        return password.ToString();
    }
}