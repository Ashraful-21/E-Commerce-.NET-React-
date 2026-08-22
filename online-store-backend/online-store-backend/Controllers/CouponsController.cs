using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using online_store_backend.Models;

namespace online_store_backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CouponsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CouponsController(ApplicationDbContext context)
    {
        _context = context;
    }

    public class CouponValidateRequest
    {
        public string Code { get; set; } = null!;
        public decimal CartTotal { get; set; }
    }

    // POST: api/Coupons/validate
    [HttpPost("validate")]
    public async Task<IActionResult> ValidateCoupon([FromBody] CouponValidateRequest request)
    {
        var code = request.Code.Trim().ToUpper();
        var coupon = await _context.Coupons
            .FirstOrDefaultAsync(c => c.Code.ToUpper() == code && c.IsActive);

        if (coupon == null)
        {
            return NotFound(new { message = "Invalid coupon code." });
        }

        var now = DateTime.UtcNow;
        if (now < coupon.StartsAt || now > coupon.ExpiresAt)
        {
            return BadRequest(new { message = "This coupon has expired or is not yet active." });
        }

        if (coupon.MinOrderAmount.HasValue && request.CartTotal < coupon.MinOrderAmount.Value)
        {
            return BadRequest(new { message = $"Minimum order of ৳{coupon.MinOrderAmount.Value} required to apply this coupon." });
        }

        decimal discount = 0;
        if (coupon.DiscountType.Equals("Percentage", StringComparison.OrdinalIgnoreCase))
        {
            discount = request.CartTotal * (coupon.DiscountValue / 100m);
            if (coupon.MaxDiscountAmount.HasValue && discount > coupon.MaxDiscountAmount.Value)
            {
                discount = coupon.MaxDiscountAmount.Value;
            }
        }
        else if (coupon.DiscountType.Equals("FixedAmount", StringComparison.OrdinalIgnoreCase))
        {
            discount = coupon.DiscountValue;
        }

        if (discount > request.CartTotal)
        {
            discount = request.CartTotal;
        }

        return Ok(new
        {
            coupon.Code,
            DiscountAmount = discount,
            coupon.DiscountType,
            coupon.DiscountValue
        });
    }

    // GET: api/Coupons (Admin Only)
    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _context.Coupons.OrderByDescending(c => c.StartsAt).ToListAsync();
        return Ok(list);
    }

    // POST: api/Coupons (Admin Only)
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Coupon coupon)
    {
        if (string.IsNullOrWhiteSpace(coupon.Code))
        {
            return BadRequest(new { message = "Coupon code is required." });
        }

        coupon.Code = coupon.Code.Trim().ToUpper();
        var exists = await _context.Coupons.AnyAsync(c => c.Code == coupon.Code);
        if (exists)
        {
            return BadRequest(new { message = "A coupon with this code already exists." });
        }

        coupon.StartsAt = coupon.StartsAt.ToUniversalTime();
        coupon.ExpiresAt = coupon.ExpiresAt.ToUniversalTime();
        coupon.IsActive = true;

        _context.Coupons.Add(coupon);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { id = coupon.CouponId }, coupon);
    }

    // DELETE: api/Coupons/5 (Admin Only)
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var coupon = await _context.Coupons.FindAsync(id);
        if (coupon == null)
        {
            return NotFound();
        }

        _context.Coupons.Remove(coupon);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
