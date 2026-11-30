using System.ComponentModel.DataAnnotations;

namespace BuildOps.Application.DTOs.Common;

public class PaginationRequest
{
    [Range(1, 1000000)]
    public int PageNumber { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;

    [StringLength(100)]
    public string? Search { get; set; }

    public string SortBy { get; set; } = "id";

    [RegularExpression("^(asc|desc)$")]
    public string SortDirection { get; set; } = "desc";
}