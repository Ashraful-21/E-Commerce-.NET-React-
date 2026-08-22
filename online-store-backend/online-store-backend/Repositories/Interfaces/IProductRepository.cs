using online_store_backend.DTOs;
using online_store_backend.DTOs.Common;
using online_store_backend.Models;

namespace online_store_backend.Repositories.Interfaces;

public interface IProductRepository
{
    Task<Product?> GetByIdAsync(int productId);
    Task<Product?> GetByIdWithDetailsAsync(int productId);
    Task<Product?> GetBySlugWithDetailsAsync(string slug);
    Task<(List<Product> Items, int TotalCount)> SearchAsync(ProductQueryDto query);
    Task<bool> SlugExistsAsync(string slug);

    Task AddAsync(Product product);
    void Update(Product product);
    Task AddVariantAsync(ProductVariant variant);
    Task AddProductImageAsync(ProductImage image);
    Task<int> SaveChangesAsync();
}