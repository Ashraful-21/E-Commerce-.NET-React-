using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using online_store_backend.Models;

namespace online_store_backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShippingMethodsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ShippingMethodsController(ApplicationDbContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Returns all active shipping methods. Seeds a default one if none exist.
    /// </summary>
    [AllowAnonymous]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var methods = _context.ShippingMethods
            .Where(s => s.IsActive)
            .OrderBy(s => s.BaseCost)
            .Select(s => new
            {
                s.ShippingMethodId,
                s.Name,
                s.BaseCost,
                s.CostPerKg,
                s.EstimatedDaysMin,
                s.EstimatedDaysMax,
                s.IsActive
            })
            .ToList();

        // Seed a default shipping method if none exist
        if (!methods.Any())
        {
            var defaultMethod = new ShippingMethod
            {
                Name = "Standard Delivery",
                BaseCost = 100,
                CostPerKg = 0,
                EstimatedDaysMin = 3,
                EstimatedDaysMax = 5,
                IsActive = true
            };
            _context.ShippingMethods.Add(defaultMethod);
            await _context.SaveChangesAsync();

            methods = _context.ShippingMethods
                .Where(s => s.IsActive)
                .OrderBy(s => s.BaseCost)
                .Select(s => new
                {
                    s.ShippingMethodId,
                    s.Name,
                    s.BaseCost,
                    s.CostPerKg,
                    s.EstimatedDaysMin,
                    s.EstimatedDaysMax,
                    s.IsActive
                })
                .ToList();
        }

        return Ok(methods);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ShippingMethodCreateDto dto)
    {
        var method = new ShippingMethod
        {
            Name = dto.Name,
            BaseCost = dto.BaseCost,
            CostPerKg = dto.CostPerKg,
            EstimatedDaysMin = dto.EstimatedDaysMin,
            EstimatedDaysMax = dto.EstimatedDaysMax,
            IsActive = true
        };
        _context.ShippingMethods.Add(method);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAll), new { id = method.ShippingMethodId }, method);
    }
}

public class ShippingMethodCreateDto
{
    public string Name { get; set; } = null!;
    public decimal BaseCost { get; set; }
    public decimal CostPerKg { get; set; }
    public int EstimatedDaysMin { get; set; }
    public int EstimatedDaysMax { get; set; }
}
