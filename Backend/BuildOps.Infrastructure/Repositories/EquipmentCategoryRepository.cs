using System;
using System.Collections.Generic;
using System.Text;
using BuildOps.Application.DTOs.Common;
using BuildOps.Application.DTOs.EquipmentCategories;

using BuildOps.Application.Interfaces;
using BuildOps.Domain.Entities;
using BuildOps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using BuildOps.Application.Exceptions;
using Microsoft.Data.SqlClient;

namespace BuildOps.Infrastructure.Repositories;

public class EquipmentCategoryRepository
    : IEquipmentCategoryRepository
{
    private readonly BuildOpsDbContext _context;

    public EquipmentCategoryRepository(
        BuildOpsDbContext context)
    {
        _context = context;
    }

    public async Task<bool> ExistsByNameAsync(
        string name,
        CancellationToken cancellationToken = default)
    {
        return await _context.EquipmentCategories
            .AnyAsync(
                x => x.Name == name,
                cancellationToken);
    }

    public async Task AddAsync(
        EquipmentCategory category,
        CancellationToken cancellationToken = default)
    {
        await _context.EquipmentCategories.AddAsync(
            category,
            cancellationToken);
    }

    public async Task<int> SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        try
        {
            return await _context.SaveChangesAsync(
                cancellationToken);
        }
        catch (DbUpdateException ex)
            when (
                ex.InnerException is SqlException sqlException &&
                sqlException.Number is 2601 or 2627
            )
        {
            throw new DuplicateEquipmentCategoryException(
                "An equipment category with this name already exists.",
                ex);
        }
        catch (DbUpdateException ex)
            when (
                ex.InnerException is SqlException sqlException &&
                sqlException.Number == 547 &&
                ex.Entries.Any(entry =>
                    entry.Entity is EquipmentCategory &&
                    entry.State == EntityState.Deleted)
            )
        {
            throw new CategoryInUseException(
                "This category cannot be deleted because other records depend on it.",
                ex);
        }
    }

    public async Task<IReadOnlyList<EquipmentCategory>> GetAllAsync(
    CancellationToken cancellationToken = default)
    {
        return await _context.EquipmentCategories
            .AsNoTracking()
            .OrderByDescending(x => x.Id)
            .ToListAsync(cancellationToken);
    }

    public async Task<EquipmentCategory?> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        return await _context.EquipmentCategories
            .AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<EquipmentCategory?> GetByIdForUpdateAsync(
    int id,
    CancellationToken cancellationToken = default)
    {
        return await _context.EquipmentCategories
            .AsTracking()
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<bool> ExistsByNameExcludingIdAsync(
        string name,
        int id,
        CancellationToken cancellationToken = default)
    {
        return await _context.EquipmentCategories
            .AnyAsync(
                x => x.Name == name && x.Id != id,
                cancellationToken);
    }

    public void Remove(EquipmentCategory category)
    {
        _context.EquipmentCategories.Remove(category);
    }

    public async Task<PagedResult<EquipmentCategory>>
    GetPagedAsync(
        EquipmentCategoryQuery request,
        CancellationToken cancellationToken = default)
    {
        IQueryable<EquipmentCategory> query =
            _context.EquipmentCategories.AsNoTracking();

        // Searching

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim();

            query = query.Where(x =>
                x.Name.Contains(search) ||
                (x.Description != null &&
                 x.Description.Contains(search)));
        }

        // Status filtering

        if (request.IsActive.HasValue)
        {
            query = query.Where(x =>
                x.IsActive == request.IsActive.Value);
        }

        // Count matching records before pagination

        var totalCount = await query.CountAsync(
            cancellationToken);

        // Sorting

        var ascending =
            request.SortDirection == "asc";

        query = request.SortBy.ToLowerInvariant() switch
        {
            "name" => ascending
                ? query.OrderBy(x => x.Name)
                       .ThenBy(x => x.Id)
                : query.OrderByDescending(x => x.Name)
                       .ThenBy(x => x.Id),

            "createdat" => ascending
                ? query.OrderBy(x => x.CreatedAt)
                       .ThenBy(x => x.Id)
                : query.OrderByDescending(x => x.CreatedAt)
                       .ThenBy(x => x.Id),

            _ => ascending
                ? query.OrderBy(x => x.Id)
                : query.OrderByDescending(x => x.Id)
        };

        // Pagination

        var items = await query
            .Skip(
                (request.PageNumber - 1) *
                request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        // Return result

        return new PagedResult<EquipmentCategory>
        {
            Items = items,
            PageNumber = request.PageNumber,
            PageSize = request.PageSize,
            TotalCount = totalCount
        };
    }

    public async Task<EquipmentCategorySummaryDto>
    GetSummaryAsync(
        CancellationToken cancellationToken = default)
    {
        var summary = await _context.EquipmentCategories
            .AsNoTracking()
            .GroupBy(x => 1)
            .Select(group => new EquipmentCategorySummaryDto
            {
                TotalCategories = group.Count(),

                ActiveCategories =
                    group.Count(x => x.IsActive),

                InactiveCategories =
                    group.Count(x => !x.IsActive)
            })
            .FirstOrDefaultAsync(cancellationToken);

        return summary ??
            new EquipmentCategorySummaryDto();
    }
}
