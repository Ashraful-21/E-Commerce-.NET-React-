using online_store_backend.DTOs.Responses;
using online_store_backend.DTOs.Rquests;

namespace online_store_backend.Services.Interfaces
{
    public interface ICartService
    {
        Task<CartResponseDto> GetCartAsync(int? userId, string? sessionId);
        Task<CartResponseDto> AddItemToCartAsync(int? userId, string? sessionId, AddToCartDto dto);
        Task<CartResponseDto> UpdateItemQuantityAsync(int? userId, string? sessionId, int variantId, UpdateCartItemDto dto);
        Task<CartResponseDto> RemoveItemFromCartAsync(int? userId, string? sessionId, int variantId);
        Task MergeCartAsync(int userId, string sessionId);
        Task ClearCartAsync(int cartId);
    }
}
