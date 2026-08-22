using online_store_backend.Models;

namespace online_store_backend.Repositories.Interfaces
{
    public interface ICartRepository
    {
        Task<Cart?> GetByUserIdAsync(int userId);
        Task<Cart?> GetBySessionIdAsync(string sessionId);
        Task<Cart?> GetCartWithItemsAsync(int cartId);
        
        Task AddAsync(Cart cart);
        void Update(Cart cart);
        void RemoveItem(CartItem item);
        
        Task<int> SaveChangesAsync();
    }
}
