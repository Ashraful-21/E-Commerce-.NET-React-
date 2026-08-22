using online_store_backend.Models;

namespace online_store_backend.Repositories.Interfaces;

public interface IUserRepository : IGenericRepository<User>
{
    Task<User?> GetByEmailWithRolesAsync(string email);
    Task<User?> GetByIdWithRolesAsync(int userId);
    Task<bool> EmailExistsAsync(string email);
}