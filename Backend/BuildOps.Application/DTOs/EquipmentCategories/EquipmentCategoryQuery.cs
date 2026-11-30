using BuildOps.Application.DTOs.Common;

namespace BuildOps.Application.DTOs.EquipmentCategories;

public class EquipmentCategoryQuery : PaginationRequest
{
    public bool? IsActive { get; set; }
}