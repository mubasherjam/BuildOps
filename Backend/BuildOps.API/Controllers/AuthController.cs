using BuildOps.Application.DTOs.Auth;
using BuildOps.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BuildOps.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponseDto>>
        Login([FromBody] LoginRequestDto request)
    {
        var result =
            await _authService.LoginAsync(request);

        if (result is null)
        {
            return Unauthorized(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,

                Title = "Authentication Failed",

                Detail =
                    "Invalid email or password, or account unavailable."
            });
        }

        return Ok(result);
    }
}