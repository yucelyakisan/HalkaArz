using Microsoft.EntityFrameworkCore.Migrations;
using BCrypt.Net;

#nullable disable

namespace HalkaArz.API.Migrations
{
    /// <inheritdoc />
    public partial class SetDefaultPassword : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            var defaultPassword = "Asm123**";
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(defaultPassword);

            migrationBuilder.Sql($"UPDATE [Users] SET [PasswordHash] = '{hashedPassword.Replace("'", "''")}' WHERE [PasswordHash] = '' OR [PasswordHash] IS NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE [Users] SET [PasswordHash] = '' WHERE [PasswordHash] IS NOT NULL");
        }
    }
}
