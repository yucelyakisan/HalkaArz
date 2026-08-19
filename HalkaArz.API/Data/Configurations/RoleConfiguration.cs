using HalkaArz.API.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HalkaArz.API.Data.Configurations;

public class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> builder)
    {
        builder.HasKey(r => r.Id);

        builder.Property(r => r.Name)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(r => r.Description)
            .HasMaxLength(500);

        var now = new DateTime(2026, 8, 19, 0, 0, 0, DateTimeKind.Utc);
        builder.HasData(
            new Role { Id = 1, Name = "Admin", Description = "Tam erişim", CreatedAt = now },
            new Role { Id = 2, Name = "Yönetici", Description = "Kullanıcıları yönet", CreatedAt = now },
            new Role { Id = 3, Name = "Kullanıcı", Description = "Temel erişim", CreatedAt = now }
        );
    }
}
