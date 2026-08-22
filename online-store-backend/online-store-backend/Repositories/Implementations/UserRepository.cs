using Microsoft.EntityFrameworkCore;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;

namespace online_store_backend.Repositories.Implementations;

public class UserRepository : GenericRepository<User>, IUserRepository
{
    public UserRepository(ApplicationDbContext context) : base(context) { }

    public async Task<User?> GetByEmailWithRolesAsync(string email) =>
        await _context.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.Email == email);

    public async Task<User?> GetByIdWithRolesAsync(int userId) =>
        await _context.Users
            .Include(u => u.Roles)
            .FirstOrDefaultAsync(u => u.UserId == userId);

    public async Task<bool> EmailExistsAsync(string email) =>
        await _context.Users.AnyAsync(u => u.Email == email);
}