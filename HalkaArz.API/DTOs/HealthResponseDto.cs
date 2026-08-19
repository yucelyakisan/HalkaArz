namespace HalkaArz.API.DTOs;

public class HealthResponseDto
{
    public string Status { get; set; } = string.Empty;
    public DateTime TimestampUtc { get; set; }
    public bool DatabaseConnected { get; set; }
}
