using online_store_backend.DTOs.Responses;
using online_store_backend.DTOs.Rquests;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Services.Implementations
{
    public class CartService : ICartService
    {
        private readonly ICartRepository _cartRepository;
        private readonly IOrderRepository _orderRepository;

        public CartService(ICartRepository cartRepository, IOrderRepository orderRepository)
        {
            _cartRepository = cartRepository;
            _orderRepository = orderRepository;
        }

        public async Task<CartResponseDto> GetCartAsync(int? userId, string? sessionId)
        {
            var cart = await GetOrCreateActiveCartAsync(userId, sessionId);
            return MapToCartDto(cart);
        }

        public async Task<CartResponseDto> AddItemToCartAsync(int? userId, string? sessionId, AddToCartDto dto)
        {
            var cart = await GetOrCreateActiveCartAsync(userId, sessionId);

            var variant = await _orderRepository.GetProductVariantByIdAsync(dto.VariantId);
            if (variant == null || variant.IsDeleted || !variant.IsActive)
            {
                throw new KeyNotFoundException($"Product variant with ID {dto.VariantId} was not found or is inactive.");
            }

            var cartItem = cart.CartItems.FirstOrDefault(ci => ci.VariantId == dto.VariantId);
            if (cartItem != null)
            {
                cartItem.Quantity += dto.Quantity;
                cartItem.UnitPriceSnapshot = variant.Price;
            }
            else
            {
                cartItem = new CartItem
                {
                    CartId = cart.CartId,
                    VariantId = dto.VariantId,
                    Quantity = dto.Quantity,
                    UnitPriceSnapshot = variant.Price,
                    CreatedAt = DateTime.UtcNow
                };
                cart.CartItems.Add(cartItem);
            }

            await _cartRepository.SaveChangesAsync();
            
            // Reload cart with details
            cart = await _cartRepository.GetCartWithItemsAsync(cart.CartId);
            return MapToCartDto(cart!);
        }

        public async Task<CartResponseDto> UpdateItemQuantityAsync(int? userId, string? sessionId, int variantId, UpdateCartItemDto dto)
        {
            var cart = await GetOrCreateActiveCartAsync(userId, sessionId);
            var cartItem = cart.CartItems.FirstOrDefault(ci => ci.VariantId == variantId);
            if (cartItem == null)
            {
                throw new KeyNotFoundException($"Item with variant ID {variantId} was not found in the cart.");
            }

            if (dto.Quantity <= 0)
            {
                _cartRepository.RemoveItem(cartItem);
            }
            else
            {
                cartItem.Quantity = dto.Quantity;
                var variant = await _orderRepository.GetProductVariantByIdAsync(variantId);
                if (variant != null)
                {
                    cartItem.UnitPriceSnapshot = variant.Price;
                }
            }

            await _cartRepository.SaveChangesAsync();
            
            // Reload cart
            cart = await _cartRepository.GetCartWithItemsAsync(cart.CartId);
            return MapToCartDto(cart!);
        }

        public async Task<CartResponseDto> RemoveItemFromCartAsync(int? userId, string? sessionId, int variantId)
        {
            var cart = await GetOrCreateActiveCartAsync(userId, sessionId);
            var cartItem = cart.CartItems.FirstOrDefault(ci => ci.VariantId == variantId);
            if (cartItem != null)
            {
                _cartRepository.RemoveItem(cartItem);
                await _cartRepository.SaveChangesAsync();
            }

            // Reload cart
            cart = await _cartRepository.GetCartWithItemsAsync(cart.CartId);
            return MapToCartDto(cart!);
        }

        public async Task MergeCartAsync(int userId, string sessionId)
        {
            // Fetch guest cart
            var guestCart = await _cartRepository.GetBySessionIdAsync(sessionId);
            if (guestCart == null || !guestCart.CartItems.Any()) return;

            // Fetch user cart
            var userCart = await _cartRepository.GetByUserIdAsync(userId);
            if (userCart == null)
            {
                userCart = new Cart
                {
                    UserId = userId,
                    Status = "Active",
                    CreatedAt = DateTime.UtcNow
                };
                await _cartRepository.AddAsync(userCart);
                await _cartRepository.SaveChangesAsync();
            }

            foreach (var guestItem in guestCart.CartItems)
            {
                var userItem = userCart.CartItems.FirstOrDefault(ci => ci.VariantId == guestItem.VariantId);
                if (userItem != null)
                {
                    userItem.Quantity += guestItem.Quantity;
                    userItem.UnitPriceSnapshot = guestItem.UnitPriceSnapshot;
                }
                else
                {
                    userCart.CartItems.Add(new CartItem
                    {
                        CartId = userCart.CartId,
                        VariantId = guestItem.VariantId,
                        Quantity = guestItem.Quantity,
                        UnitPriceSnapshot = guestItem.UnitPriceSnapshot,
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }

            // Deactivate guest cart
            guestCart.Status = "Merged";
            guestCart.UpdatedAt = DateTime.UtcNow;

            await _cartRepository.SaveChangesAsync();
        }

        public async Task ClearCartAsync(int cartId)
        {
            var cart = await _cartRepository.GetCartWithItemsAsync(cartId);
            if (cart != null)
            {
                foreach (var item in cart.CartItems.ToList())
                {
                    _cartRepository.RemoveItem(item);
                }
                cart.Status = "CheckedOut";
                cart.UpdatedAt = DateTime.UtcNow;
                await _cartRepository.SaveChangesAsync();
            }
        }

        private async Task<Cart> GetOrCreateActiveCartAsync(int? userId, string? sessionId)
        {
            Cart? cart = null;
            if (userId.HasValue)
            {
                cart = await _cartRepository.GetByUserIdAsync(userId.Value);
            }
            else if (!string.IsNullOrEmpty(sessionId))
            {
                cart = await _cartRepository.GetBySessionIdAsync(sessionId);
            }

            if (cart == null)
            {
                cart = new Cart
                {
                    UserId = userId,
                    SessionId = userId.HasValue ? null : sessionId,
                    Status = "Active",
                    CreatedAt = DateTime.UtcNow
                };
                await _cartRepository.AddAsync(cart);
                await _cartRepository.SaveChangesAsync();
                
                // Fetch fully mapped empty cart
                cart = await _cartRepository.GetCartWithItemsAsync(cart.CartId);
            }

            return cart!;
        }

        private CartResponseDto MapToCartDto(Cart cart)
        {
            return new CartResponseDto
            {
                CartId = cart.CartId,
                UserId = cart.UserId,
                SessionId = cart.SessionId,
                Items = cart.CartItems.Select(MapToItemDto).ToList()
            };
        }

        private CartItemResponseDto MapToItemDto(CartItem item)
        {
            var primaryImage = item.Variant.Product?.ProductImages?.OrderBy(i => i.DisplayOrder).FirstOrDefault(i => i.IsPrimary)?.ImageUrl 
                             ?? item.Variant.Product?.ProductImages?.OrderBy(i => i.DisplayOrder).FirstOrDefault()?.ImageUrl;
            
            var variantInfo = string.Join(", ", item.Variant.AttributeValues.Select(av => $"{av.Attribute.Name}: {av.Value}"));

            return new CartItemResponseDto
            {
                CartItemId = item.CartItemId,
                VariantId = item.VariantId,
                Sku = item.Variant.Sku,
                ProductName = item.Variant.Product?.Name ?? string.Empty,
                ProductSlug = item.Variant.Product?.Slug ?? string.Empty,
                VariantInfo = variantInfo,
                Quantity = item.Quantity,
                UnitPrice = item.Variant.Price,
                ImageUrl = primaryImage,
                StockQuantity = item.Variant.StockQuantity
            };
        }
    }
}
