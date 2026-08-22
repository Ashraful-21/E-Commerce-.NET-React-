using online_store_backend.Models;

namespace online_store_backend.Services.Interfaces
{
    public interface IPaymentService
    {
        Task<Payment> ProcessPaymentAsync(Order order, string method, string? paymentToken);
    }
}
