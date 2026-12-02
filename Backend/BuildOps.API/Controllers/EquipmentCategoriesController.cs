using BuildOps.Application.DTOs.EquipmentCategories;
using BuildOps.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using BuildOps.Application.DTOs.Common;
using Microsoft.AspNetCore.Authorization;
using BuildOps.Application.Common.Authorization;

namespace BuildOps.API.Controllers;

[ApiController]
[Authorize]
[Route("api/equipment-categories")]
public class EquipmentCategoriesController : ControllerBase
{
    private readonly IEquipmentCategoryService _service;

    public EquipmentCategoriesController(
        IEquipmentCategoryService service)
    {
        _service = service;
    }

    [Authorize(
    Policy = Permissions.EquipmentCategories.View)]
    [HttpGet]
    public async Task<ActionResult<
        IReadOnlyList<EquipmentCategoryDto>>> GetAll(
        CancellationToken cancellationToken)
    {
        var result = await _service
            .GetAllAsync(cancellationToken);

        return Ok(result);
    }

    [Authorize(
    Policy = Permissions.EquipmentCategories.View)]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<EquipmentCategoryDto>> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        var result = await _service
            .GetByIdAsync(id, cancellationToken);

        if (result is null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Category Not Found",
                Detail = $"Equipment category with ID {id} was not found.",
                Instance = HttpContext.Request.Path.Value
            });
        }

        return Ok(result);
    }

    [Authorize(
    Policy = Permissions.EquipmentCategories.Create)]
    [HttpPost]
    public async Task<ActionResult<EquipmentCategoryDto>> Create(
        [FromBody] CreateEquipmentCategoryDto request,
        CancellationToken cancellationToken)
    {
        var result = await _service
            .CreateAsync(request, cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Id },
            result);
    }

    [Authorize(
    Policy = Permissions.EquipmentCategories.Edit)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<EquipmentCategoryDto>> Update(
    int id,
    [FromBody] UpdateEquipmentCategoryDto request,
    CancellationToken cancellationToken)
    {
        var result = await _service.UpdateAsync(
            id,
            request,
            cancellationToken);

        if (result is null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,

                Title = "Category Not Found",

                Detail =
                    $"Equipment category with ID {id} was not found.",

                Instance = HttpContext.Request.Path.Value
            });
        }

        return Ok(result);
    }

    [Authorize(
    Policy = Permissions.EquipmentCategories.Delete)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(
    int id,
    CancellationToken cancellationToken)
    {
        var deleted = await _service.DeleteAsync(
            id,
            cancellationToken);

        if (!deleted)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,

                Title = "Category Not Found",

                Detail =
                    $"Equipment category with ID {id} was not found.",

                Instance = HttpContext.Request.Path.Value
            });
        }

        return NoContent();
    }

    [HttpGet("paged")]
    public async Task<
    ActionResult<PagedResult<EquipmentCategoryDto>>>
    GetPaged(
        [FromQuery] EquipmentCategoryQuery request,
        CancellationToken cancellationToken)
    {
        var result = await _service.GetPagedAsync(
            request,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("summary")]
    public async Task<
    ActionResult<EquipmentCategorySummaryDto>>
    GetSummary(
        CancellationToken cancellationToken)
    {
        var result = await _service.GetSummaryAsync(
            cancellationToken);

        return Ok(result);
    }
}