using online_store_backend.DTOs;
using online_store_backend.DTOs.Common;
using online_store_backend.DTOs.Requests;
using online_store_backend.DTOs.Responses;
using online_store_backend.DTOs.Rquests;

namespace online_store_backend.Services.Interfaces;

public class ProductNotFoundException : Exception
{
    public ProductNotFoundException(string message) : base(message) { }
}

public interface IProductService
{
    Task<PagedResultDto<ProductResponseDto>> SearchAsync(ProductQueryDto query);
    Task<ProductResponseDto> GetByIdAsync(int productId);
    Task<ProductResponseDto> GetBySlugAsync(string slug);
    Task<ProductResponseDto> CreateAsync(CreateProductRequestDto request);
    Task<ProductResponseDto> UpdateAsync(int productId, UpdateProductRequestDto request);
    Task DeleteAsync(int productId);
    Task<ProductResponseDto> AddImageAsync(int productId, string imageUrl, string? altText, bool isPrimary, int displayOrder);
}