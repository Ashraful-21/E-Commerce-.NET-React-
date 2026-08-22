using Microsoft.EntityFrameworkCore;
using online_store_backend.DTOs.Responses;
using online_store_backend.DTOs.Requests;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Services.Implementations
{
    public class OrderService : IOrderService
    {
        private readonly IOrderRepository _orderRepository;
        private readonly ICartService _cartService;
        private readonly ICartRepository _cartRepository;
        private readonly IPaymentService _paymentService;
        private readonly ApplicationDbContext _context;

        public OrderService(
            IOrderRepository orderRepository,
            ICartService cartService,
            ICartRepository cartRepository,
            IPaymentService paymentService,
            ApplicationDbContext context)
        {
            _orderRepository = orderRepository;
            _cartService = cartService;
            _cartRepository = cartRepository;
            _paymentService = paymentService;
            _context = context;
        }

        public async Task<OrderResponseDto> CreateOrderAsync(int? userId, OrderRequestDto dto)
        {
            // 1. Get active cart
            Cart? cart = null;
            if (userId.HasValue)
            {
                cart = await _cartRepository.GetByUserIdAsync(userId.Value);
            }
            else if (!string.IsNullOrEmpty(dto.SessionId))
            {
                cart = await _cartRepository.GetBySessionIdAsync(dto.SessionId);
            }

            if (cart == null || !cart.CartItems.Any())
            {
                throw new InvalidOperationException("Your shopping cart is empty.");
            }

            // 2. Validate stock levels
            foreach (var item in cart.CartItems)
            {
                var variant = await _orderRepository.GetProductVariantByIdAsync(item.VariantId);
                if (variant == null || variant.IsDeleted || !variant.IsActive)
                {
                    throw new StockUnavailableException($"Product variant with SKU {item.Variant.Sku} is no longer available.");
                }

                if (variant.StockQuantity < item.Quantity)
                {
                    throw new StockUnavailableException($"Insufficient stock for item {variant.Product?.Name} ({variant.Sku}). Available: {variant.StockQuantity}, Requested: {item.Quantity}.");
                }
            }

            // 3. Resolve Customer/User
            int finalUserId;
            if (userId.HasValue)
            {
                finalUserId = userId.Value;
            }
            else
            {
                if (string.IsNullOrWhiteSpace(dto.GuestEmail))
                {
                    throw new ArgumentException("Guest email is required for guest checkout.");
                }

                // Check if shadow guest user or real user exists with this email
                var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.GuestEmail.Trim().ToLowerInvariant());
                if (existingUser != null)
                {
                    finalUserId = existingUser.UserId;
                }
                else
                {
                    // Create guest shadow account
                    var guestUser = new User
                    {
                        FullName = dto.ShippingAddress.RecipientName,
                        Email = dto.GuestEmail.Trim().ToLowerInvariant(),
                        PasswordHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString()), // random password
                        IsEmailVerified = false,
                        IsActive = false,
                        CreatedAt = DateTime.UtcNow
                    };
                    await _context.Users.AddAsync(guestUser);
                    await _context.SaveChangesAsync();
                    finalUserId = guestUser.UserId;
                }
            }

            // 4. Save Shipping and Billing Addresses
            var shippingAddress = new Address
            {
                UserId = finalUserId,
                Label = dto.ShippingAddress.Label ?? "Shipping",
                RecipientName = dto.ShippingAddress.RecipientName,
                PhoneNumber = dto.ShippingAddress.PhoneNumber,
                Line1 = dto.ShippingAddress.Line1,
                Line2 = dto.ShippingAddress.Line2,
                City = dto.ShippingAddress.City,
                State = dto.ShippingAddress.State,
                PostalCode = dto.ShippingAddress.PostalCode,
                Country = dto.ShippingAddress.Country,
                CreatedAt = DateTime.UtcNow
            };
            await _context.Addresses.AddAsync(shippingAddress);

            Address billingAddress;
            if (dto.BillingAddress != null)
            {
                billingAddress = new Address
                {
                    UserId = finalUserId,
                    Label = dto.BillingAddress.Label ?? "Billing",
                    RecipientName = dto.BillingAddress.RecipientName,
                    PhoneNumber = dto.BillingAddress.PhoneNumber,
                    Line1 = dto.BillingAddress.Line1,
                    Line2 = dto.BillingAddress.Line2,
                    City = dto.BillingAddress.City,
                    State = dto.BillingAddress.State,
                    PostalCode = dto.BillingAddress.PostalCode,
                    Country = dto.BillingAddress.Country,
                    CreatedAt = DateTime.UtcNow
                };
                await _context.Addresses.AddAsync(billingAddress);
            }
            else
            {
                billingAddress = shippingAddress;
            }
            await _context.SaveChangesAsync();

            // 5. Get Shipping Method
            var shippingMethod = await _orderRepository.GetShippingMethodByIdAsync(dto.ShippingMethodId);
            if (shippingMethod == null)
            {
                // Fallback / Create dynamic ShippingMethod if none in database
                shippingMethod = await _context.ShippingMethods.FirstOrDefaultAsync();
                if (shippingMethod == null)
                {
                    shippingMethod = new ShippingMethod
                    {
                        Name = "Regular Shipping",
                        BaseCost = 100, // 100 BDT
                        CostPerKg = 0,
                        EstimatedDaysMin = 3,
                        EstimatedDaysMax = 5,
                        IsActive = true
                    };
                    await _context.ShippingMethods.AddAsync(shippingMethod);
                    await _context.SaveChangesAsync();
                }
            }

            // 6. Calculate Pricing
            decimal subtotal = cart.CartItems.Sum(ci => ci.Quantity * ci.Variant.Price);
            decimal shippingCost = shippingMethod.BaseCost;
            decimal taxAmount = Math.Round(subtotal * 0.05m, 2); // 5% flat VAT/Tax
            decimal discountAmount = 0;
            Coupon? coupon = null;

            if (!string.IsNullOrWhiteSpace(dto.CouponCode))
            {
                coupon = await _orderRepository.GetCouponByCodeAsync(dto.CouponCode.Trim().ToUpperInvariant());
                if (coupon != null)
                {
                    // Check coupon validity
                    bool isExpired = coupon.ExpiresAt < DateTime.UtcNow;
                    bool isStarted = coupon.StartsAt <= DateTime.UtcNow;
                    bool meetsMinAmount = !coupon.MinOrderAmount.HasValue || subtotal >= coupon.MinOrderAmount.Value;

                    if (!isExpired && isStarted && meetsMinAmount)
                    {
                        if (coupon.DiscountType.Equals("Percentage", StringComparison.OrdinalIgnoreCase))
                        {
                            discountAmount = Math.Round(subtotal * (coupon.DiscountValue / 100m), 2);
                            if (coupon.MaxDiscountAmount.HasValue && discountAmount > coupon.MaxDiscountAmount.Value)
                            {
                                discountAmount = coupon.MaxDiscountAmount.Value;
                            }
                        }
                        else // Flat
                        {
                            discountAmount = coupon.DiscountValue;
                        }
                    }
                }
            }

            decimal totalAmount = subtotal + shippingCost + taxAmount - discountAmount;
            if (totalAmount < 0) totalAmount = 0;

            // 7. Assemble Order
            var order = new Order
            {
                UserId = finalUserId,
                GuestEmail = userId.HasValue ? null : dto.GuestEmail,
                OrderNumber = "ORD-" + DateTime.UtcNow.ToString("yyyyMMdd") + "-" + Guid.NewGuid().ToString("N").Substring(0, 6).ToUpperInvariant(),
                ShippingAddressId = shippingAddress.AddressId,
                BillingAddressId = billingAddress.AddressId,
                ShippingMethodId = shippingMethod.ShippingMethodId,
                CouponId = coupon?.CouponId,
                Subtotal = subtotal,
                DiscountAmount = discountAmount,
                ShippingCost = shippingCost,
                TaxAmount = taxAmount,
                TotalAmount = totalAmount,
                Status = "Pending",
                PlacedAt = DateTime.UtcNow
            };

            await _orderRepository.AddAsync(order);
            await _orderRepository.SaveChangesAsync(); // generates OrderId

            // 8. Create OrderItems & Adjust Stock
            // Get or create a default warehouse to log StockMovement
            var warehouse = await _context.Warehouses.FirstOrDefaultAsync();
            if (warehouse == null)
            {
                warehouse = new Warehouse { Name = "Main Warehouse", Address = "Dhaka, Bangladesh" };
                await _context.Warehouses.AddAsync(warehouse);
                await _context.SaveChangesAsync();
            }

            foreach (var item in cart.CartItems)
            {
                var variant = await _orderRepository.GetProductVariantByIdAsync(item.VariantId);
                
                var orderItem = new OrderItem
                {
                    OrderId = order.OrderId,
                    VariantId = item.VariantId,
                    ProductNameSnapshot = variant!.Product.Name,
                    SkuSnapshot = variant.Sku,
                    UnitPrice = variant.Price,
                    Quantity = item.Quantity,
                    LineTotal = item.Quantity * variant.Price
                };
                order.OrderItems.Add(orderItem);

                // Deduct Variant stock
                variant.StockQuantity -= item.Quantity;
                _context.ProductVariants.Update(variant);

                // Deduct Warehouse StockItem
                var stockItem = await _context.StockItems.FirstOrDefaultAsync(si => si.VariantId == item.VariantId && si.WarehouseId == warehouse.WarehouseId);
                if (stockItem == null)
                {
                    stockItem = new StockItem
                    {
                        WarehouseId = warehouse.WarehouseId,
                        VariantId = item.VariantId,
                        Quantity = variant.StockQuantity, // align with new variant stock quantity
                        ReorderLevel = 5
                    };
                    await _context.StockItems.AddAsync(stockItem);
                }
                else
                {
                    stockItem.Quantity -= item.Quantity;
                    _context.StockItems.Update(stockItem);
                }

                // Log StockMovement
                var movement = new StockMovement
                {
                    StockItemId = stockItem.StockItemId,
                    ChangeQuantity = -item.Quantity,
                    Reason = $"Order Placement: {order.OrderNumber}",
                    ReferenceId = order.OrderId.ToString(),
                    CreatedAt = DateTime.UtcNow
                };
                await _orderRepository.AddStockMovementAsync(movement);
            }

            // 9. Coupon usage tracking
            if (coupon != null && discountAmount > 0)
            {
                var usage = new CouponUsage
                {
                    CouponId = coupon.CouponId,
                    UserId = finalUserId,
                    UsedAt = DateTime.UtcNow
                };
                await _orderRepository.AddCouponUsageAsync(usage);
            }

            // 10. Generate Invoice
            var invoice = new Invoice
            {
                OrderId = order.OrderId,
                InvoiceNumber = "INV-" + DateTime.UtcNow.ToString("yyyyMMdd") + "-" + order.OrderId.ToString().PadLeft(5, '0'),
                IssuedAt = DateTime.UtcNow,
                PdfUrl = null
            };
            await _orderRepository.AddInvoiceAsync(invoice);

            // 11. Generate OrderStatusHistory
            var history = new OrderStatusHistory
            {
                OrderId = order.OrderId,
                Status = "Pending",
                ChangedAt = DateTime.UtcNow,
                ChangedByUserId = finalUserId,
                Note = "Order placed successfully. Awaiting payment or confirmation."
            };
            await _orderRepository.AddOrderStatusHistoryAsync(history);

            await _orderRepository.SaveChangesAsync();

            // 12. Complete payment
            var payment = await _paymentService.ProcessPaymentAsync(order, dto.PaymentMethod, dto.PaymentToken);
            if (payment.Status == "Paid")
            {
                var paymentHistory = new OrderStatusHistory
                {
                    OrderId = order.OrderId,
                    Status = "Confirmed",
                    ChangedAt = DateTime.UtcNow,
                    ChangedByUserId = finalUserId,
                    Note = $"Online Payment Successful. TxnID: {payment.ProviderTransactionId}"
                };
                await _orderRepository.AddOrderStatusHistoryAsync(paymentHistory);
                await _orderRepository.SaveChangesAsync();
            }

            // 13. Clear cart
            await _cartService.ClearCartAsync(cart.CartId);

            // 14. Dispatch Simulated Email Notification
            Console.WriteLine($"[EMAIL SIMULATOR] Sent order confirmation email to {dto.GuestEmail ?? "customer"} for order {order.OrderNumber}");

            // Retrieve populated order detail
            var populatedOrder = await _orderRepository.GetByIdWithDetailsAsync(order.OrderId);
            return MapToResponse(populatedOrder!);
        }

        public async Task<OrderResponseDto> GetOrderByIdAsync(int orderId, int? userId, string? userRole)
        {
            var order = await _orderRepository.GetByIdWithDetailsAsync(orderId);
            if (order == null)
            {
                throw new OrderNotFoundException($"Order {orderId} was not found.");
            }

            // Authorization check
            if (userRole != "Admin" && order.UserId != userId)
            {
                throw new UnauthorizedAccessException("You are not authorized to view this order.");
            }

            return MapToResponse(order);
        }

        public async Task<OrderResponseDto> GetOrderByNumberAsync(string orderNumber, int? userId, string? userRole)
        {
            var order = await _orderRepository.GetByOrderNumberWithDetailsAsync(orderNumber);
            if (order == null)
            {
                throw new OrderNotFoundException($"Order '{orderNumber}' was not found.");
            }

            // For Guest users, if they provide the order number we can let them track it.
            // But if userId is provided, ensure it matches if they own the order
            if (order.UserId.HasValue && userId.HasValue && userRole != "Admin" && order.UserId != userId)
            {
                throw new UnauthorizedAccessException("You are not authorized to view this order.");
            }

            return MapToResponse(order);
        }

        public async Task<List<OrderResponseDto>> GetOrdersForUserAsync(int userId)
        {
            var orders = await _orderRepository.GetByUserIdWithDetailsAsync(userId);
            return orders.Select(MapToResponse).ToList();
        }

        public async Task<List<OrderResponseDto>> GetAllOrdersAsync()
        {
            var orders = await _orderRepository.GetAllWithDetailsAsync();
            return orders.Select(MapToResponse).ToList();
        }

        public async Task<OrderResponseDto> UpdateOrderStatusAsync(int orderId, string status)
        {
            var order = await _orderRepository.GetByIdWithDetailsAsync(orderId);
            if (order == null)
            {
                throw new OrderNotFoundException($"Order {orderId} was not found.");
            }

            order.Status = status;
            _orderRepository.Update(order);

            // Log history
            var history = new OrderStatusHistory
            {
                OrderId = order.OrderId,
                Status = status,
                ChangedAt = DateTime.UtcNow,
                Note = $"Order status manually updated to {status}."
            };
            await _orderRepository.AddOrderStatusHistoryAsync(history);
            await _orderRepository.SaveChangesAsync();

            return MapToResponse(order);
        }

        public async Task<OrderResponseDto> CancelOrderAsync(int orderId, string reason, int? userId, string? userRole)
        {
            var order = await _orderRepository.GetByIdWithDetailsAsync(orderId);
            if (order == null)
            {
                throw new OrderNotFoundException($"Order {orderId} was not found.");
            }

            // Auth check: Customer can only cancel if Pending
            if (userRole != "Admin")
            {
                if (order.UserId != userId)
                {
                    throw new UnauthorizedAccessException("You are not authorized to cancel this order.");
                }
                if (order.Status != "Pending")
                {
                    throw new InvalidOperationException("You can only cancel orders that are still pending.");
                }
            }

            order.Status = "Cancelled";
            _orderRepository.Update(order);

            // Add cancellation info
            var cancellation = new OrderCancellation
            {
                OrderId = order.OrderId,
                Reason = reason,
                CreatedAt = DateTime.UtcNow,
                CancelledByUserId = userId
            };
            await _context.OrderCancellations.AddAsync(cancellation);

            // Rollback stock levels
            var warehouse = await _context.Warehouses.FirstOrDefaultAsync();
            foreach (var item in order.OrderItems)
            {
                var variant = await _orderRepository.GetProductVariantByIdAsync(item.VariantId);
                if (variant != null)
                {
                    variant.StockQuantity += item.Quantity;
                    _context.ProductVariants.Update(variant);
                }

                if (warehouse != null)
                {
                    var stockItem = await _context.StockItems.FirstOrDefaultAsync(si => si.VariantId == item.VariantId && si.WarehouseId == warehouse.WarehouseId);
                    if (stockItem != null)
                    {
                        stockItem.Quantity += item.Quantity;
                        _context.StockItems.Update(stockItem);

                        var movement = new StockMovement
                        {
                            StockItemId = stockItem.StockItemId,
                            ChangeQuantity = item.Quantity,
                            Reason = $"Order Cancellation: {order.OrderNumber}",
                            ReferenceId = order.OrderId.ToString(),
                            CreatedAt = DateTime.UtcNow
                        };
                        await _orderRepository.AddStockMovementAsync(movement);
                    }
                }
            }

            var history = new OrderStatusHistory
            {
                OrderId = order.OrderId,
                Status = "Cancelled",
                ChangedAt = DateTime.UtcNow,
                ChangedByUserId = userId,
                Note = $"Order Cancelled. Reason: {reason}."
            };
            await _orderRepository.AddOrderStatusHistoryAsync(history);
            await _orderRepository.SaveChangesAsync();

            return MapToResponse(order);
        }

        private OrderResponseDto MapToResponse(Order order)
        {
            var primaryInvoiceNumber = order.Invoice?.InvoiceNumber;

            return new OrderResponseDto
            {
                OrderId = order.OrderId,
                OrderNumber = order.OrderNumber,
                UserId = order.UserId,
                GuestEmail = order.GuestEmail,
                Status = order.Status,
                PlacedAt = order.PlacedAt,
                Subtotal = order.Subtotal,
                DiscountAmount = order.DiscountAmount,
                ShippingCost = order.ShippingCost,
                TaxAmount = order.TaxAmount,
                TotalAmount = order.TotalAmount,
                ShippingMethodName = order.ShippingMethod?.Name ?? "Standard Shipping",
                InvoiceNumber = primaryInvoiceNumber,
                
                ShippingAddress = new AddressDetailsDto
                {
                    RecipientName = order.ShippingAddress?.RecipientName ?? string.Empty,
                    PhoneNumber = order.ShippingAddress?.PhoneNumber ?? string.Empty,
                    Line1 = order.ShippingAddress?.Line1 ?? string.Empty,
                    Line2 = order.ShippingAddress?.Line2,
                    City = order.ShippingAddress?.City ?? string.Empty,
                    State = order.ShippingAddress?.State,
                    PostalCode = order.ShippingAddress?.PostalCode,
                    Country = order.ShippingAddress?.Country ?? string.Empty
                },
                
                BillingAddress = order.BillingAddress != null ? new AddressDetailsDto
                {
                    RecipientName = order.BillingAddress.RecipientName,
                    PhoneNumber = order.BillingAddress.PhoneNumber,
                    Line1 = order.BillingAddress.Line1,
                    Line2 = order.BillingAddress.Line2,
                    City = order.BillingAddress.City,
                    State = order.BillingAddress.State,
                    PostalCode = order.BillingAddress.PostalCode,
                    Country = order.BillingAddress.Country
                } : null,

                Items = order.OrderItems.Select(oi => new OrderItemResponseDto
                {
                    OrderItemId = oi.OrderItemId,
                    VariantId = oi.VariantId,
                    ProductName = oi.ProductNameSnapshot,
                    Sku = oi.SkuSnapshot,
                    VariantInfo = oi.Variant != null ? string.Join(", ", oi.Variant.AttributeValues.Select(av => $"{av.Attribute.Name}: {av.Value}")) : null,
                    UnitPrice = oi.UnitPrice,
                    Quantity = oi.Quantity,
                    LineTotal = oi.LineTotal,
                    ImageUrl = oi.Variant?.Product?.ProductImages?.OrderBy(im => im.DisplayOrder).FirstOrDefault(im => im.IsPrimary)?.ImageUrl
                                ?? oi.Variant?.Product?.ProductImages?.OrderBy(im => im.DisplayOrder).FirstOrDefault()?.ImageUrl
                }).ToList()
            };
        }
    }
}
