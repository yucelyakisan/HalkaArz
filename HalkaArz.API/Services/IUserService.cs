using HalkaArz.API.DTOs;

namespace HalkaArz.API.Services;

public interface IUserService
{
    Task<PagedResponse<UserResponse>> GetUsersAsync(
        string? search,
        bool? isActive,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default);

    Task<UserResponse?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<UserResponse> CreateAsync(CreateUserRequest request, CancellationToken cancellationToken = default);
    Task<UserResponse?> UpdateAsync(int id, UpdateUserRequest request, CancellationToken cancellationToken = default);
    Task<bool> UpdateStatusAsync(int id, bool isActive, CancellationToken cancellationToken = default);
}
