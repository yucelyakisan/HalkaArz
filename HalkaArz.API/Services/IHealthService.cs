using HalkaArz.API.DTOs;

namespace HalkaArz.API.Services;

public interface IHealthService
{
    Task<HealthResponseDto> GetStatusAsync();
}
