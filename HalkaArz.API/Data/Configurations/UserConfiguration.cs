using HalkaArz.API.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HalkaArz.API.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("Users");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id)
            .HasColumnType("int")
            .ValueGeneratedOnAdd()
            .UseIdentityColumn();

        builder.Property(x => x.FirstName)
            .IsRequired()
            .HasMaxLength(100)
            .HasColumnType("nvarchar(100)");

        builder.Property(x => x.LastName)
            .IsRequired()
            .HasMaxLength(100)
            .HasColumnType("nvarchar(100)");

        builder.Property(x => x.Email)
            .IsRequired()
            .HasMaxLength(256)
            .HasColumnType("nvarchar(256)")
            .UseCollation("SQL_Latin1_General_CP1_CI_AS")
            .HasConversion(
                value => value.Trim().ToLowerInvariant(),
                dbValue => dbValue.Trim());

        builder.Property(x => x.UserName)
            .IsRequired()
            .HasMaxLength(50)
            .HasColumnType("nvarchar(50)")
            .UseCollation("SQL_Latin1_General_CP1_CI_AS")
            .HasConversion(
                value => value.Trim().ToLowerInvariant(),
                dbValue => dbValue.Trim());

        builder.Property(x => x.IsActive)
            .HasDefaultValue(true)
            .IsRequired();

        builder.Property(x => x.CreatedAt)
            .HasColumnType("datetime2")
            .HasDefaultValueSql("GETUTCDATE()")
            .IsRequired();

        builder.Property(x => x.UpdatedAt)
            .HasColumnType("datetime2")
            .IsRequired(false);

        builder.HasIndex(x => x.Email)
            .IsUnique()
            .HasDatabaseName("IX_Users_Email");

        builder.HasIndex(x => x.UserName)
            .IsUnique()
            .HasDatabaseName("IX_Users_UserName");
    }
}
