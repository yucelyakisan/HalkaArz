using HalkaArz.API.Data;
using HalkaArz.API.DTOs;
using HalkaArz.API.Entities;
using Microsoft.EntityFrameworkCore;

namespace HalkaArz.API.Services;

public class RoleService : IRoleService
{
    private readonly AppDbContext _dbContext;

    public RoleService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<List<RoleResponse>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var roles = await _dbContext.Roles
            .AsNoTracking()
            .OrderBy(r => r.Name)
            .Select(r => new RoleResponse
            {
                Id = r.Id,
                Name = r.Name,
                Description = r.Description
            })
            .ToListAsync(cancellationToken);

        return roles;
    }

    public async Task<RoleResponse?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        if (id <= 0)
        {
            return null;
        }

        var role = await _dbContext.Roles
            .AsNoTracking()
            .SingleOrDefaultAsync(r => r.Id == id, cancellationToken);

        if (role is null)
        {
            return null;
        }

        return MapToResponse(role);
    }

    public async Task<RoleResponse> CreateAsync(CreateRoleRequest request, CancellationToken cancellationToken = default)
    {
        var nameExists = await _dbContext.Roles
            .AnyAsync(r => r.Name.ToLower() == request.Name.Trim().ToLower(), cancellationToken);

        if (nameExists)
        {
            throw new InvalidOperationException("Bu rol adı zaten kullanılıyor.");
        }

        var role = new Role
        {
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        await _dbContext.Roles.AddAsync(role, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return MapToResponse(role);
    }

    public async Task<RoleResponse?> UpdateAsync(int id, UpdateRoleRequest request, CancellationToken cancellationToken = default)
    {
        if (id <= 0)
        {
            return null;
        }

        var role = await _dbContext.Roles
            .SingleOrDefaultAsync(r => r.Id == id, cancellationToken);

        if (role is null)
        {
            return null;
        }

        var duplicateNameExists = await _dbContext.Roles
            .AnyAsync(r => r.Id != id && r.Name.ToLower() == request.Name.Trim().ToLower(), cancellationToken);

        if (duplicateNameExists)
        {
            throw new InvalidOperationException("Bu rol adı zaten kullanılıyor.");
        }

        role.Name = request.Name.Trim();
        role.Description = request.Description.Trim();

        await _dbContext.SaveChangesAsync(cancellationToken);

        return MapToResponse(role);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        if (id <= 0)
        {
            return false;
        }

        var role = await _dbContext.Roles
            .SingleOrDefaultAsync(r => r.Id == id, cancellationToken);

        if (role is null)
        {
            return false;
        }

        var userCount = await GetUserCountAsync(id, cancellationToken);
        if (userCount > 0)
        {
            throw new InvalidOperationException($"Bu role {userCount} kullanıcı atanmış. Silemezsiniz.");
        }

        _dbContext.Roles.Remove(role);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return true;
    }

    public async Task<int> GetUserCountAsync(int roleId, CancellationToken cancellationToken = default)
    {
        return await _dbContext.UserRoles
            .Where(ur => ur.RoleId == roleId)
            .CountAsync(cancellationToken);
    }

    private static RoleResponse MapToResponse(Role role)
    {
        return new RoleResponse
        {
            Id = role.Id,
            Name = role.Name,
            Description = role.Description
        };
    }
}
