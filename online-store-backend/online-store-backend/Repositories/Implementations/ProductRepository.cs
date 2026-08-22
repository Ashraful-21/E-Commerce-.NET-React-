using Microsoft.EntityFrameworkCore;
using online_store_backend.DTOs;
using online_store_backend.DTOs.Common;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;

namespace online_store_backend.Repositories.Implementations
{
    public class ProductRepository : IProductRepository
    {
        private readonly ApplicationDbContext _context;

        public ProductRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Product?> GetByIdAsync(int productId)
        {
            var product = await _context.Products.FindAsync(productId);
            return product;
        }

        public async Task<Product?> GetByIdWithDetailsAsync(int productId)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductVariants)
                    .ThenInclude(v => v.AttributeValues)
                        .ThenInclude(av => av.Attribute)
                .FirstOrDefaultAsync(p => p.ProductId == productId);

            return product;
        }

        public async Task<Product?> GetBySlugWithDetailsAsync(string slug)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductVariants)
                    .ThenInclude(v => v.AttributeValues)
                        .ThenInclude(av => av.Attribute)
                .FirstOrDefaultAsync(p => p.Slug == slug);

            return product;
        }

        public async Task<bool> SlugExistsAsync(string slug)
        {
            var exists = await _context.Products.AnyAsync(p => p.Slug == slug);
            return exists;
        }

        public async Task<(List<Product> Items, int TotalCount)> SearchAsync(ProductQueryDto query)
        {
            var products = _context.Products
                .Include(p => p.Category)
                .Include(p => p.Brand)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductVariants)
                    .ThenInclude(v => v.AttributeValues)
                        .ThenInclude(av => av.Attribute)
                .Where(p => p.IsActive && !p.IsDeleted);

            if (!string.IsNullOrWhiteSpace(query.Search))
            {
                var term = query.Search.Trim();
                products = products.Where(p =>
                    p.Name.Contains(term) ||
                    (p.ShortDescription != null && p.ShortDescription.Contains(term)));
            }

            if (query.CategoryId.HasValue)
            {
                products = products.Where(p => p.CategoryId == query.CategoryId.Value);
            }

            if (query.BrandId.HasValue)
            {
                products = products.Where(p => p.BrandId == query.BrandId.Value);
            }

            if (query.MinPrice.HasValue)
            {
                products = products.Where(p => p.BasePrice >= query.MinPrice.Value);
            }

            if (query.MaxPrice.HasValue)
            {
                products = products.Where(p => p.BasePrice <= query.MaxPrice.Value);
            }

            if (query.SortBy == "price_asc")
            {
                products = products.OrderBy(p => p.BasePrice);
            }
            else if (query.SortBy == "price_desc")
            {
                products = products.OrderByDescending(p => p.BasePrice);
            }
            else if (query.SortBy == "name")
            {
                products = products.OrderBy(p => p.Name);
            }
            else
            {
                products = products.OrderByDescending(p => p.CreatedAt);
            }

            var totalCount = await products.CountAsync();

            var items = await products
                .Skip((query.PageNumber - 1) * query.PageSize)
                .Take(query.PageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public async Task AddAsync(Product product)
        {
            await _context.Products.AddAsync(product);
        }

        public void Update(Product product)
        {
            _context.Products.Update(product);
        }

        public async Task AddVariantAsync(ProductVariant variant)
        {
            await _context.ProductVariants.AddAsync(variant);
        }

        public async Task AddProductImageAsync(ProductImage image)
        {
            await _context.ProductImages.AddAsync(image);
        }

        public async Task<int> SaveChangesAsync()
        {
            var affectedRows = await _context.SaveChangesAsync();
            return affectedRows;
        }
    }
}