using HalkaArz.API.Data;
using HalkaArz.API.DTOs;
using HalkaArz.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace HalkaArz.API.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _dbContext;
    private readonly IPasswordService _passwordService;

    public UserService(AppDbContext dbContext, IPasswordService passwordService)
    {
        _dbContext = dbContext;
        _passwordService = passwordService;
    }

    public async Task<PagedResponse<UserResponse>> GetUsersAsync(
        string? search,
        bool? isActive,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        pageNumber = pageNumber <= 0 ? 1 : pageNumber;
        pageSize = pageSize <= 0 ? 10 : pageSize;
        pageSize = Math.Min(pageSize, 100);

        var query = _dbContext.Users.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var normalized = search.Trim();
            var searchText = normalized.ToLower();
            query = query.Where(x =>
                x.FirstName.ToLower().Contains(searchText) ||
                x.LastName.ToLower().Contains(searchText) ||
                x.Email.ToLower().Contains(searchText) ||
                x.UserName.ToLower().Contains(searchText));
        }

        if (isActive.HasValue)
        {
            query = query.Where(x => x.IsActive == isActive.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Include(x => x.UserRoles)
            .ThenInclude(ur => ur.Role)
            .Select(x => new UserResponse
            {
                Id = x.Id,
                FirstName = x.FirstName,
                LastName = x.LastName,
                Email = x.Email,
                UserName = x.UserName,
                IsActive = x.IsActive,
                CreatedAt = x.CreatedAt,
                UpdatedAt = x.UpdatedAt,
                Roles = x.UserRoles.Select(ur => new RoleResponse
                {
                    Id = ur.Role.Id,
                    Name = ur.Role.Name,
                    Description = ur.Role.Description
                }).ToList()
            })
            .ToListAsync(cancellationToken);

        return new PagedResponse<UserResponse>
        {
            Items = items,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<UserResponse?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        if (id <= 0)
        {
            return null;
        }

        var user = await _dbContext.Users
            .AsNoTracking()
            .Include(x => x.UserRoles)
            .ThenInclude(ur => ur.Role)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (user is null)
        {
            return null;
        }

        return MapToResponse(user);
    }

    public async Task<UserResponse> CreateAsync(CreateUserRequest request, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = NormalizeEmail(request.Email);
        var normalizedUserName = NormalizeUserName(request.UserName);

        var emailExists = await _dbContext.Users
            .AnyAsync(x => x.Email.ToLower() == normalizedEmail.ToLower(), cancellationToken);

        if (emailExists)
        {
            throw new InvalidOperationException("Duplicate email.");
        }

        var userNameExists = await _dbContext.Users
            .AnyAsync(x => x.UserName.ToLower() == normalizedUserName.ToLower(), cancellationToken);

        if (userNameExists)
        {
            throw new InvalidOperationException("Duplicate username.");
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            throw new InvalidOperationException("Şifre gereklidir.");
        }

        var user = new User
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = normalizedEmail,
            UserName = normalizedUserName,
            PasswordHash = _passwordService.HashPassword(request.Password),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = null,
        };

        await _dbContext.Users.AddAsync(user, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        if (request.RoleIds.Count > 0)
        {
            var userRoles = request.RoleIds.Select(roleId => new UserRole
            {
                UserId = user.Id,
                RoleId = roleId
            }).ToList();

            await _dbContext.UserRoles.AddRangeAsync(userRoles, cancellationToken);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        user.UserRoles = request.RoleIds.Count > 0
            ? await _dbContext.UserRoles
                .Where(ur => ur.UserId == user.Id)
                .Include(ur => ur.Role)
                .ToListAsync(cancellationToken)
            : new List<UserRole>();

        return MapToResponse(user);
    }

    public async Task<UserResponse?> UpdateAsync(int id, UpdateUserRequest request, CancellationToken cancellationToken = default)
    {
        if (id <= 0)
        {
            return null;
        }

        var user = await _dbContext.Users
            .Include(x => x.UserRoles)
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (user is null)
        {
            return null;
        }

        var normalizedEmail = NormalizeEmail(request.Email);
        var normalizedUserName = NormalizeUserName(request.UserName);

        var duplicateEmailExists = await _dbContext.Users
            .AnyAsync(x => x.Id != id && x.Email.ToLower() == normalizedEmail.ToLower(), cancellationToken);

        if (duplicateEmailExists)
        {
            throw new InvalidOperationException("Duplicate email.");
        }

        var duplicateUserNameExists = await _dbContext.Users
            .AnyAsync(x => x.Id != id && x.UserName.ToLower() == normalizedUserName.ToLower(), cancellationToken);

        if (duplicateUserNameExists)
        {
            throw new InvalidOperationException("Duplicate username.");
        }

        user.FirstName = request.FirstName.Trim();
        user.LastName = request.LastName.Trim();
        user.Email = normalizedEmail;
        user.UserName = normalizedUserName;

        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            user.PasswordHash = _passwordService.HashPassword(request.Password);
        }

        user.IsActive = request.IsActive;
        user.UpdatedAt = DateTime.UtcNow;

        var existingRoles = await _dbContext.UserRoles
            .Where(ur => ur.UserId == id)
            .ToListAsync(cancellationToken);

        _dbContext.UserRoles.RemoveRange(existingRoles);

        if (request.RoleIds.Count > 0)
        {
            var newUserRoles = request.RoleIds.Select(roleId => new UserRole
            {
                UserId = user.Id,
                RoleId = roleId
            }).ToList();

            await _dbContext.UserRoles.AddRangeAsync(newUserRoles, cancellationToken);
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        user.UserRoles = await _dbContext.UserRoles
            .Where(ur => ur.UserId == user.Id)
            .Include(ur => ur.Role)
            .ToListAsync(cancellationToken);

        return MapToResponse(user);
    }

    public async Task<bool> UpdateStatusAsync(int id, bool isActive, CancellationToken cancellationToken = default)
    {
        if (id <= 0)
        {
            return false;
        }

        var user = await _dbContext.Users
            .SingleOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (user is null)
        {
            return false;
        }

        user.IsActive = isActive;
        user.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static string NormalizeEmail(string value)
    {
        return value.Trim().ToLowerInvariant();
    }

    private static string NormalizeUserName(string value)
    {
        return value.Trim().ToLowerInvariant();
    }

    private static UserResponse MapToResponse(User user)
    {
        return new UserResponse
        {
            Id = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            UserName = user.UserName,
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt,
            Roles = user.UserRoles.Select(ur => new RoleResponse
            {
                Id = ur.Role.Id,
                Name = ur.Role.Name,
                Description = ur.Role.Description
            }).ToList()
        };
    }
}
