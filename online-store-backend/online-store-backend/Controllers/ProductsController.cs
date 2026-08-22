using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using online_store_backend.DTOs;
using online_store_backend.DTOs.Common;
using online_store_backend.DTOs.Requests;
using online_store_backend.DTOs.Rquests;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet]
    public async Task<IActionResult> Search([FromQuery] ProductQueryDto query)
    {
        var result = await _productService.SearchAsync(query);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            return Ok(await _productService.GetByIdAsync(id));
        }
        catch (ProductNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpGet("slug/{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        try
        {
            return Ok(await _productService.GetBySlugAsync(slug));
        }
        catch (ProductNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    //[Authorize(Roles = "Admin")]
    [HttpPost("Create")]
    public async Task<IActionResult> Create([FromBody] CreateProductRequestDto request)
    {
        var created = await _productService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = created.ProductId }, created);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateProductRequestDto request)
    {
        try
        {
            return Ok(await _productService.UpdateAsync(id, request));
        }
        catch (ProductNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _productService.DeleteAsync(id);
            return NoContent();
        }
        catch (ProductNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("{id:int}/images")]
    public async Task<IActionResult> AddImage(int id, [FromBody] AddProductImageRequest request)
    {
        try
        {
            var result = await _productService.AddImageAsync(id, request.ImageUrl, request.AltText, request.IsPrimary, request.DisplayOrder);
            return Ok(result);
        }
        catch (ProductNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}

public class AddProductImageRequest
{
    public string ImageUrl { get; set; } = null!;
    public string? AltText { get; set; }
    public bool IsPrimary { get; set; }
    public int DisplayOrder { get; set; }
}



//using ECommerce.API.DTOs.Common;
//using ECommerce.API.DTOs.Requests;
//using ECommerce.API.Services.Interfaces;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Mvc;

//namespace ECommerce.API.Controllers
//{
//    [ApiController]
//    [Route("api/[controller]")]
//    public class ProductsController : ControllerBase
//    {
//        private readonly IProductService _productService;

//        public ProductsController(IProductService productService)
//        {
//            _productService = productService;
//        }

//        // GET /api/products?pageNumber=1&pageSize=20&search=shirt&categoryId=3&sortBy=price_asc
//        [HttpGet]
//        public async Task<IActionResult> GetAll([FromQuery] ProductQueryDto query)
//        {
//            var result = await _productService.SearchAsync(query);
//            return Ok(result);
//        }

//        // GET /api/products/5
//        [HttpGet("{id:int}")]
//        public async Task<IActionResult> GetById(int id)
//        {
//            var product = await _productService.GetByIdAsync(id);
//            if (product is null)
//                return NotFound(new { message = $"Product with id {id} was not found." });

//            return Ok(product);
//        }

//        // POST /api/products  (Admin only)
//        [HttpPost]
//        [Authorize(Roles = "Admin")]
//        public async Task<IActionResult> Create([FromBody] CreateProductRequestDto dto)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest(ModelState);

//            var created = await _productService.CreateAsync(dto);
//            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
//        }

//        // PUT /api/products/5  (Admin only)
//        [HttpPut("{id:int}")]
//        [Authorize(Roles = "Admin")]
//        public async Task<IActionResult> Update(int id, [FromBody] UpdateProductRequestDto dto)
//        {
//            if (!ModelState.IsValid)
//                return BadRequest(ModelState);

//            var updated = await _productService.UpdateAsync(id, dto);
//            if (!updated)
//                return NotFound(new { message = $"Product with id {id} was not found." });

//            return NoContent();
//        }

//        // DELETE /api/products/5  (Admin only) — soft delete
//        [HttpDelete("{id:int}")]
//        [Authorize(Roles = "Admin")]
//        public async Task<IActionResult> Delete(int id)
//        {
//            var deleted = await _productService.DeleteAsync(id);
//            if (!deleted)
//                return NotFound(new { message = $"Product with id {id} was not found." });

//            return NoContent();
//        }
//    }
//}




