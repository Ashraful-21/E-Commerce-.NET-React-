using online_store_backend.DTOs.Responses;
using online_store_backend.DTOs.Requests;

namespace online_store_backend.Services.Interfaces
{
    public class OrderNotFoundException : Exception
    {
        public OrderNotFoundException(string message) : base(message) { }
    }

    public class StockUnavailableException : Exception
    {
        public StockUnavailableException(string message) : base(message) { }
    }

    public interface IOrderService
    {
        Task<OrderResponseDto> CreateOrderAsync(int? userId, OrderRequestDto dto);
        Task<OrderResponseDto> GetOrderByIdAsync(int orderId, int? userId, string? userRole);
        Task<OrderResponseDto> GetOrderByNumberAsync(string orderNumber, int? userId, string? userRole);
        Task<List<OrderResponseDto>> GetOrdersForUserAsync(int userId);
        Task<List<OrderResponseDto>> GetAllOrdersAsync(); // Admin
        Task<OrderResponseDto> UpdateOrderStatusAsync(int orderId, string status); // Admin
        Task<OrderResponseDto> CancelOrderAsync(int orderId, string reason, int? userId, string? userRole);
    }
}
