using BuildOps.Domain.Entities;
using BuildOps.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BuildOps.Infrastructure.Persistence;

public class BuildOpsDbContext
    : IdentityDbContext<ApplicationUser>
{
    public BuildOpsDbContext(
        DbContextOptions<BuildOpsDbContext> options)
        : base(options)
    {
    }

    public DbSet<EquipmentCategory> EquipmentCategories
        => Set<EquipmentCategory>();

    protected override void OnModelCreating(
        ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(BuildOpsDbContext).Assembly);
    }
}