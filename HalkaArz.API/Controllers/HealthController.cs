using HalkaArz.API.DTOs;
using HalkaArz.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace HalkaArz.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly IHealthService _healthService;

    public HealthController(IHealthService healthService)
    {
        _healthService = healthService;
    }

    [HttpGet]
    public async Task<ActionResult<HealthResponseDto>> Get()
    {
        var result = await _healthService.GetStatusAsync();
        return Ok(result);
    }
}
