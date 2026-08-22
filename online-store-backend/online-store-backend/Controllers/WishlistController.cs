using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using online_store_backend.Models;

namespace online_store_backend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class WishlistController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public WishlistController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/Wishlist
    [HttpGet]
    public async Task<IActionResult> GetWishlist()
    {
        var userId = GetUserId();
        var items = await _context.Wishlists
            .Where(w => w.UserId == userId)
            .Include(w => w.Product)
                .ThenInclude(p => p.ProductImages)
            .Select(w => new
            {
                w.WishlistId,
                w.ProductId,
                Product = new
                {
                    w.Product.ProductId,
                    w.Product.Name,
                    w.Product.Slug,
                    w.Product.BasePrice,
                    Images = w.Product.ProductImages.Select(img => new { img.ImageUrl, img.IsPrimary })
                }
            })
            .ToListAsync();

        return Ok(items);
    }

    // POST: api/Wishlist/5
    [HttpPost("{productId:int}")]
    public async Task<IActionResult> AddToWishlist(int productId)
    {
        var userId = GetUserId();

        // Verify product exists
        var productExists = await _context.Products.AnyAsync(p => p.ProductId == productId);
        if (!productExists)
        {
            return NotFound(new { message = "Product not found." });
        }

        // Verify not already in wishlist
        var exists = await _context.Wishlists.AnyAsync(w => w.UserId == userId && w.ProductId == productId);
        if (exists)
        {
            return Ok(new { message = "Product already in wishlist." });
        }

        var wish = new Wishlist
        {
            UserId = userId,
            ProductId = productId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Wishlists.Add(wish);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Product added to wishlist successfully." });
    }

    // DELETE: api/Wishlist/5
    [HttpDelete("{productId:int}")]
    public async Task<IActionResult> RemoveFromWishlist(int productId)
    {
        var userId = GetUserId();

        var wish = await _context.Wishlists.FirstOrDefaultAsync(w => w.UserId == userId && w.ProductId == productId);
        if (wish == null)
        {
            return NotFound(new { message = "Product not found in wishlist." });
        }

        _context.Wishlists.Remove(wish);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Product removed from wishlist." });
    }

    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub");
        if (claim == null)
        {
            throw new UnauthorizedAccessException("User not authenticated.");
        }
        return int.Parse(claim.Value);
    }
}
