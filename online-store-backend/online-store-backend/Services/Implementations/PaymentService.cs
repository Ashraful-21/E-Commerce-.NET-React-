using Microsoft.EntityFrameworkCore;
using online_store_backend.Models;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Services.Implementations
{
    public class PaymentService : IPaymentService
    {
        private readonly ApplicationDbContext _context;

        public PaymentService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Payment> ProcessPaymentAsync(Order order, string method, string? paymentToken)
        {
            // Normalize name
            var methodName = method.Trim().ToUpper() == "CARD" ? "Online Payment (Card)" : "Cash on Delivery (COD)";

            // Get or create PaymentMethod
            var paymentMethod = await _context.PaymentMethods.FirstOrDefaultAsync(pm => pm.Name == methodName);
            if (paymentMethod == null)
            {
                paymentMethod = new PaymentMethod { Name = methodName };
                await _context.PaymentMethods.AddAsync(paymentMethod);
                await _context.SaveChangesAsync();
            }

            var payment = new Payment
            {
                OrderId = order.OrderId,
                PaymentMethodId = paymentMethod.PaymentMethodId,
                Amount = order.TotalAmount,
                Currency = "BDT", // default currency
                CreatedAt = DateTime.UtcNow
            };

            if (method.Trim().ToUpper() == "CARD")
            {
                if (paymentToken == "fail")
                {
                    payment.Status = "Failed";
                    payment.ProviderTransactionId = null;
                    payment.RawResponse = "Payment simulation failed. Invalid token.";
                }
                else
                {
                    payment.Status = "Paid";
                    payment.ProviderTransactionId = "ch_" + Guid.NewGuid().ToString("N").Substring(0, 16);
                    payment.RawResponse = "Payment simulation successful. Authorized.";
                    order.Status = "Confirmed"; // Order becomes Confirmed if paid online
                }
            }
            else
            {
                payment.Status = "Pending";
                payment.ProviderTransactionId = null;
                payment.RawResponse = "Pending payment at delivery (COD).";
            }

            await _context.Payments.AddAsync(payment);
            await _context.SaveChangesAsync();

            return payment;
        }
    }
}
