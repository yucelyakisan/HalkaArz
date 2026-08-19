using HalkaArz.API.Data;
using HalkaArz.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace HalkaArz.API.Services;

public class HealthService : IHealthService
{
    private readonly AppDbContext _dbContext;

    public HealthService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<HealthResponseDto> GetStatusAsync()
    {
        var databaseConnected = await _dbContext.Database.CanConnectAsync();

        return new HealthResponseDto
        {
            Status = "Healthy",
            TimestampUtc = DateTime.UtcNow,
            DatabaseConnected = databaseConnected
        };
    }
}
