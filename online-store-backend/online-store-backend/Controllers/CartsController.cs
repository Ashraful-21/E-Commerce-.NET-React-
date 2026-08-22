using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using online_store_backend.DTOs.Rquests;
using online_store_backend.Services.Interfaces;
using System.Security.Claims;

namespace online_store_backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CartsController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartsController(ICartService cartService)
        {
            _cartService = cartService;
        }

        [HttpGet]
        public async Task<IActionResult> GetCart([FromQuery] string? sessionId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue && string.IsNullOrEmpty(sessionId))
            {
                return BadRequest(new { message = "Either authentication or sessionId is required." });
            }

            var cart = await _cartService.GetCartAsync(userId, sessionId);
            return Ok(cart);
        }

        [HttpPost("items")]
        public async Task<IActionResult> AddItem([FromBody] AddToCartDto dto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue && string.IsNullOrEmpty(dto.SessionId))
            {
                return BadRequest(new { message = "Either authentication or sessionId is required." });
            }

            try
            {
                var cart = await _cartService.AddItemToCartAsync(userId, dto.SessionId, dto);
                return Ok(cart);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [HttpPut("items/{variantId:int}")]
        public async Task<IActionResult> UpdateItem(int variantId, [FromBody] UpdateCartItemDto dto)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue && string.IsNullOrEmpty(dto.SessionId))
            {
                return BadRequest(new { message = "Either authentication or sessionId is required." });
            }

            try
            {
                var cart = await _cartService.UpdateItemQuantityAsync(userId, dto.SessionId, variantId, dto);
                return Ok(cart);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [HttpDelete("items/{variantId:int}")]
        public async Task<IActionResult> RemoveItem(int variantId, [FromQuery] string? sessionId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue && string.IsNullOrEmpty(sessionId))
            {
                return BadRequest(new { message = "Either authentication or sessionId is required." });
            }

            var cart = await _cartService.RemoveItemFromCartAsync(userId, sessionId, variantId);
            return Ok(cart);
        }

        [Authorize]
        [HttpPost("merge")]
        public async Task<IActionResult> MergeCart([FromQuery] string sessionId)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue)
            {
                return Unauthorized();
            }

            if (string.IsNullOrEmpty(sessionId))
            {
                return BadRequest(new { message = "Session ID is required to merge." });
            }

            await _cartService.MergeCartAsync(userId.Value, sessionId);
            var cart = await _cartService.GetCartAsync(userId, null);
            return Ok(cart);
        }

        private int? GetCurrentUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub");
            if (claim != null && int.TryParse(claim.Value, out var id))
            {
                return id;
            }
            return null;
        }
    }
}
