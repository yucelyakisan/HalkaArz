using HalkaArz.API.DTOs;
using HalkaArz.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace HalkaArz.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResponse<UserResponse>>> GetUsers(
        [FromQuery] string? search,
        [FromQuery] bool? isActive,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        if (pageNumber <= 0)
        {
            pageNumber = 1;
        }

        if (pageSize <= 0)
        {
            pageSize = 10;
        }

        if (pageSize > 100)
        {
            pageSize = 100;
        }

        var result = await _userService.GetUsersAsync(search, isActive, pageNumber, pageSize, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        if (id <= 0)
        {
            return BadRequest(new { message = "User id must be greater than 0." });
        }

        var user = await _userService.GetByIdAsync(id, cancellationToken);
        if (user is null)
        {
            return NotFound();
        }

        return Ok(user);
    }

    [HttpPost]
    public async Task<ActionResult<UserResponse>> Create([FromBody] CreateUserRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var created = await _userService.CreateAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (InvalidOperationException ex) when (ex.Message == "Duplicate email.")
        {
            return Conflict(new { message = "Duplicate email." });
        }
        catch (InvalidOperationException ex) when (ex.Message == "Duplicate username.")
        {
            return Conflict(new { message = "Duplicate username." });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<UserResponse>> Update(int id, [FromBody] UpdateUserRequest request, CancellationToken cancellationToken)
    {
        if (id <= 0)
        {
            return BadRequest(new { message = "User id must be greater than 0." });
        }

        try
        {
            var user = await _userService.UpdateAsync(id, request, cancellationToken);
            if (user is null)
            {
                return NotFound();
            }

            return Ok(user);
        }
        catch (InvalidOperationException ex) when (ex.Message == "Duplicate email.")
        {
            return Conflict(new { message = "Duplicate email." });
        }
        catch (InvalidOperationException ex) when (ex.Message == "Duplicate username.")
        {
            return Conflict(new { message = "Duplicate username." });
        }
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateUserStatusRequest request, CancellationToken cancellationToken)
    {
        if (id <= 0)
        {
            return BadRequest(new { message = "User id must be greater than 0." });
        }

        var updated = await _userService.UpdateStatusAsync(id, request.IsActive, cancellationToken);
        if (!updated)
        {
            return NotFound();
        }

        return NoContent();
    }
}
