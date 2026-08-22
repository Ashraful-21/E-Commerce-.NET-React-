using online_store_backend.Models;

namespace online_store_backend.Repositories.Interfaces
{
    public interface IOrderRepository
    {
        Task<Order?> GetByIdAsync(int orderId);
        Task<Order?> GetByIdWithDetailsAsync(int orderId);
        Task<Order?> GetByOrderNumberWithDetailsAsync(string orderNumber);
        Task<List<Order>> GetByUserIdWithDetailsAsync(int userId);
        Task<List<Order>> GetAllWithDetailsAsync(); // Admin
        
        Task AddAsync(Order order);
        void Update(Order order);
        
        Task<ShippingMethod?> GetShippingMethodByIdAsync(int shippingMethodId);
        Task<Coupon?> GetCouponByCodeAsync(string code);
        Task AddCouponUsageAsync(CouponUsage usage);
        Task AddOrderStatusHistoryAsync(OrderStatusHistory history);
        Task AddInvoiceAsync(Invoice invoice);
        
        Task<ProductVariant?> GetProductVariantByIdAsync(int variantId);
        Task AddStockMovementAsync(StockMovement movement);
        
        Task<int> SaveChangesAsync();
    }
}
