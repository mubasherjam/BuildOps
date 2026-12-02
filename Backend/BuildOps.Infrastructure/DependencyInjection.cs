using System;
using System.Collections.Generic;
using System.Text;
using BuildOps.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;

using BuildOps.Application.Interfaces;
using BuildOps.Infrastructure.Persistence;
using BuildOps.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace BuildOps.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(


        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration
            .GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException(
                "Database connection string is missing.");

        services.AddDbContext<BuildOpsDbContext>(options =>
            options.UseSqlServer(connectionString));

        services.AddScoped<
            IEquipmentCategoryRepository,
            EquipmentCategoryRepository>();

        services.AddIdentityCore<ApplicationUser>(options =>
        {
            options.Password.RequiredLength = 8;

            options.Password.RequireDigit = true;

            options.Password.RequireUppercase = true;

            options.Password.RequireLowercase = true;

            options.Password.RequireNonAlphanumeric = true;

            options.User.RequireUniqueEmail = true;

            options.Lockout.MaxFailedAccessAttempts = 5;

            options.Lockout.DefaultLockoutTimeSpan =
                TimeSpan.FromMinutes(5);

            options.Lockout.AllowedForNewUsers = true;
                    })
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<BuildOpsDbContext>()
            .AddSignInManager()
            .AddDefaultTokenProviders();

                    services.Configure<JwtSettings>(
                        configuration.GetSection("Jwt"));

                    services.AddScoped<JwtTokenService>();

                    services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserService, UserService>();

        return services;
    }


}