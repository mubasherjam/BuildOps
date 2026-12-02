using BuildOps.Application.Common.Authorization;
using BuildOps.Application.DTOs.Users;
using BuildOps.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildOps.API.Controllers;

[ApiController]
[Authorize(Roles = Roles.Administrator)]
[Route("api/users")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(
        IUserService userService)
    {
        _userService = userService;
    }

    [HttpPost]
    [Authorize(Policy = Permissions.Users.Create)]
    [Authorize(Policy = Permissions.Users.AssignRoles)]
    public async Task<ActionResult<UserDto>> Create(
        [FromBody] CreateUserDto request)
    {
        var result =
            await _userService.CreateAsync(request);

        return StatusCode(
            StatusCodes.Status201Created,
            result);
    }
}