using online_store_backend.DTOs;
using online_store_backend.DTOs.Common;
using online_store_backend.DTOs.Requests;
using online_store_backend.DTOs.Responses;
using online_store_backend.DTOs.Rquests;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Services.Implementations;

public class ProductService : IProductService
{
    // Repository ta constructor er maddhome inject kora hocche
    private readonly IProductRepository _productRepository;

    public ProductService(IProductRepository productRepository)
    {
        _productRepository = productRepository;
    }

    // Search, filter, sort soho product list ana ebong DTO te convert kora
    public async Task<PagedResultDto<ProductResponseDto>> SearchAsync(ProductQueryDto query)
    {
        var searchResult = await _productRepository.SearchAsync(query);
        var products = searchResult.Items;
        var totalCount = searchResult.TotalCount;

        // Prottek ta Product ke, ekta ekta kore, DTO te convert kora hocche - shorashori ekhanei
        var productDtoList = new List<ProductResponseDto>();

        foreach (var product in products)
        {
            var productDto = new ProductResponseDto();
            productDto.ProductId = product.ProductId;
            productDto.CategoryId = product.CategoryId;

            if (product.Category != null)
            {
                productDto.CategoryName = product.Category.Name;
            }
            else
            {
                productDto.CategoryName = string.Empty;
            }

            productDto.BrandId = product.BrandId;

            if (product.Brand != null)
            {
                productDto.BrandName = product.Brand.Name;
            }
            else
            {
                productDto.BrandName = null;
            }

            productDto.Name = product.Name;
            productDto.Slug = product.Slug;
            productDto.Description = product.Description;
            productDto.ShortDescription = product.ShortDescription;
            productDto.BasePrice = product.BasePrice;
            productDto.IsActive = product.IsActive;
            productDto.IsFeatured = product.IsFeatured;
            productDto.CreatedAt = product.CreatedAt;

            var sortedImages = product.ProductImages.OrderBy(i => i.DisplayOrder).ToList();
            var imageDtoList = new List<ProductImageDto>();
            foreach (var image in sortedImages)
            {
                var imageDto = new ProductImageDto();
                imageDto.ImageId = image.ImageId;
                imageDto.ImageUrl = image.ImageUrl;
                imageDto.AltText = image.AltText;
                imageDto.IsPrimary = image.IsPrimary;
                imageDto.DisplayOrder = image.DisplayOrder;
                imageDtoList.Add(imageDto);
            }
            productDto.Images = imageDtoList;

            var variantDtoList = new List<ProductVariantDto>();
            foreach (var variant in product.ProductVariants)
            {
                var variantDto = new ProductVariantDto();
                variantDto.VariantId = variant.VariantId;
                variantDto.Sku = variant.Sku;
                variantDto.Price = variant.Price;
                variantDto.CompareAtPrice = variant.CompareAtPrice;
                variantDto.StockQuantity = variant.StockQuantity;
                variantDto.IsActive = variant.IsActive;
                variantDto.Attributes = variant.AttributeValues.Select(av => new VariantAttributeDto
                {
                    Name = av.Attribute.Name,
                    Value = av.Value
                }).ToList();
                variantDtoList.Add(variantDto);
            }
            productDto.Variants = variantDtoList;

            productDtoList.Add(productDto);
        }

        var result = new PagedResultDto<ProductResponseDto>();
        result.Items = productDtoList;
        result.PageNumber = query.PageNumber;
        result.PageSize = query.PageSize;
        result.TotalCount = totalCount;

        return result;
    }

    // ProductId diye ekta product khoja
    public async Task<ProductResponseDto> GetByIdAsync(int productId)
    {
        var product = await _productRepository.GetByIdWithDetailsAsync(productId);

        if (product == null || product.IsDeleted == true)
        {
            throw new ProductNotFoundException($"Product {productId} was not found.");
        }

        // Mapping ekhane abar shorashori lekha hocche (helper method chara)
        var productDto = new ProductResponseDto();
        productDto.ProductId = product.ProductId;
        productDto.CategoryId = product.CategoryId;

        if (product.Category != null)
        {
            productDto.CategoryName = product.Category.Name;
        }
        else
        {
            productDto.CategoryName = string.Empty;
        }

        productDto.BrandId = product.BrandId;

        if (product.Brand != null)
        {
            productDto.BrandName = product.Brand.Name;
        }
        else
        {
            productDto.BrandName = null;
        }

        productDto.Name = product.Name;
        productDto.Slug = product.Slug;
        productDto.Description = product.Description;
        productDto.ShortDescription = product.ShortDescription;
        productDto.BasePrice = product.BasePrice;
        productDto.IsActive = product.IsActive;
        productDto.IsFeatured = product.IsFeatured;
        productDto.CreatedAt = product.CreatedAt;

        var sortedImages = product.ProductImages.OrderBy(i => i.DisplayOrder).ToList();
        var imageDtoList = new List<ProductImageDto>();
        foreach (var image in sortedImages)
        {
            var imageDto = new ProductImageDto();
            imageDto.ImageId = image.ImageId;
            imageDto.ImageUrl = image.ImageUrl;
            imageDto.AltText = image.AltText;
            imageDto.IsPrimary = image.IsPrimary;
            imageDto.DisplayOrder = image.DisplayOrder;
            imageDtoList.Add(imageDto);
        }
        productDto.Images = imageDtoList;

        var variantDtoList = new List<ProductVariantDto>();
        foreach (var variant in product.ProductVariants)
        {
            var variantDto = new ProductVariantDto();
            variantDto.VariantId = variant.VariantId;
            variantDto.Sku = variant.Sku;
            variantDto.Price = variant.Price;
            variantDto.CompareAtPrice = variant.CompareAtPrice;
            variantDto.StockQuantity = variant.StockQuantity;
            variantDto.IsActive = variant.IsActive;
            variantDto.Attributes = variant.AttributeValues.Select(av => new VariantAttributeDto
            {
                Name = av.Attribute.Name,
                Value = av.Value
            }).ToList();
            variantDtoList.Add(variantDto);
        }
        productDto.Variants = variantDtoList;

        return productDto;
    }

    // Slug diye ekta product khoja
    public async Task<ProductResponseDto> GetBySlugAsync(string slug)
    {
        var product = await _productRepository.GetBySlugWithDetailsAsync(slug);

        if (product == null || product.IsDeleted == true)
        {
            throw new ProductNotFoundException($"Product '{slug}' was not found.");
        }

        var productDto = new ProductResponseDto();
        productDto.ProductId = product.ProductId;
        productDto.CategoryId = product.CategoryId;

        if (product.Category != null)
        {
            productDto.CategoryName = product.Category.Name;
        }
        else
        {
            productDto.CategoryName = string.Empty;
        }

        productDto.BrandId = product.BrandId;

        if (product.Brand != null)
        {
            productDto.BrandName = product.Brand.Name;
        }
        else
        {
            productDto.BrandName = null;
        }

        productDto.Name = product.Name;
        productDto.Slug = product.Slug;
        productDto.Description = product.Description;
        productDto.ShortDescription = product.ShortDescription;
        productDto.BasePrice = product.BasePrice;
        productDto.IsActive = product.IsActive;
        productDto.IsFeatured = product.IsFeatured;
        productDto.CreatedAt = product.CreatedAt;

        var sortedImages = product.ProductImages.OrderBy(i => i.DisplayOrder).ToList();
        var imageDtoList = new List<ProductImageDto>();
        foreach (var image in sortedImages)
        {
            var imageDto = new ProductImageDto();
            imageDto.ImageId = image.ImageId;
            imageDto.ImageUrl = image.ImageUrl;
            imageDto.AltText = image.AltText;
            imageDto.IsPrimary = image.IsPrimary;
            imageDto.DisplayOrder = image.DisplayOrder;
            imageDtoList.Add(imageDto);
        }
        productDto.Images = imageDtoList;

        var variantDtoList = new List<ProductVariantDto>();
        foreach (var variant in product.ProductVariants)
        {
            var variantDto = new ProductVariantDto();
            variantDto.VariantId = variant.VariantId;
            variantDto.Sku = variant.Sku;
            variantDto.Price = variant.Price;
            variantDto.CompareAtPrice = variant.CompareAtPrice;
            variantDto.StockQuantity = variant.StockQuantity;
            variantDto.IsActive = variant.IsActive;
            variantDto.Attributes = variant.AttributeValues.Select(av => new VariantAttributeDto
            {
                Name = av.Attribute.Name,
                Value = av.Value
            }).ToList();
            variantDtoList.Add(variantDto);
        }
        productDto.Variants = variantDtoList;

        return productDto;
    }

    // Notun ekta product toiri kora
    public async Task<ProductResponseDto> CreateAsync(CreateProductRequestDto request)
    {
        var slug = await GenerateUniqueSlugAsync(request.Name);

        var product = new Product();
        product.CategoryId = request.CategoryId;
        product.BrandId = request.BrandId;
        product.Name = request.Name.Trim();
        product.Slug = slug;
        product.Description = request.Description;
        product.ShortDescription = request.ShortDescription;
        product.BasePrice = request.BasePrice;
        product.IsActive = true;
        product.IsFeatured = request.IsFeatured;
        product.CreatedAt = DateTime.UtcNow;
        product.IsDeleted = false;

        await _productRepository.AddAsync(product);
        await _productRepository.SaveChangesAsync();

        // Auto-create a default variant for the product using base price
        var defaultVariant = new ProductVariant
        {
            ProductId = product.ProductId,
            Sku = "SKU-" + product.ProductId + "-" + Guid.NewGuid().ToString("N").Substring(0, 4).ToUpperInvariant(),
            Price = product.BasePrice,
            CompareAtPrice = null,
            StockQuantity = 100, // default stock quantity
            IsActive = true,
            IsDeleted = false
        };
        await _productRepository.AddVariantAsync(defaultVariant);
        await _productRepository.SaveChangesAsync();

        var createdProduct = await _productRepository.GetByIdWithDetailsAsync(product.ProductId);

        // createdProduct null hobar kotha na, kintu compiler ke nishchit korte "!" lagano hoyeche
        var productDto = new ProductResponseDto();
        productDto.ProductId = createdProduct!.ProductId;
        productDto.CategoryId = createdProduct.CategoryId;

        if (createdProduct.Category != null)
        {
            productDto.CategoryName = createdProduct.Category.Name;
        }
        else
        {
            productDto.CategoryName = string.Empty;
        }

        productDto.BrandId = createdProduct.BrandId;

        if (createdProduct.Brand != null)
        {
            productDto.BrandName = createdProduct.Brand.Name;
        }
        else
        {
            productDto.BrandName = null;
        }

        productDto.Name = createdProduct.Name;
        productDto.Slug = createdProduct.Slug;
        productDto.Description = createdProduct.Description;
        productDto.ShortDescription = createdProduct.ShortDescription;
        productDto.BasePrice = createdProduct.BasePrice;
        productDto.IsActive = createdProduct.IsActive;
        productDto.IsFeatured = createdProduct.IsFeatured;
        productDto.CreatedAt = createdProduct.CreatedAt;

        var sortedImages = createdProduct.ProductImages.OrderBy(i => i.DisplayOrder).ToList();
        var imageDtoList = new List<ProductImageDto>();
        foreach (var image in sortedImages)
        {
            var imageDto = new ProductImageDto();
            imageDto.ImageId = image.ImageId;
            imageDto.ImageUrl = image.ImageUrl;
            imageDto.AltText = image.AltText;
            imageDto.IsPrimary = image.IsPrimary;
            imageDto.DisplayOrder = image.DisplayOrder;
            imageDtoList.Add(imageDto);
        }
        productDto.Images = imageDtoList;

        var variantDtoList = new List<ProductVariantDto>();
        foreach (var variant in createdProduct.ProductVariants)
        {
            var variantDto = new ProductVariantDto();
            variantDto.VariantId = variant.VariantId;
            variantDto.Sku = variant.Sku;
            variantDto.Price = variant.Price;
            variantDto.CompareAtPrice = variant.CompareAtPrice;
            variantDto.StockQuantity = variant.StockQuantity;
            variantDto.IsActive = variant.IsActive;
            variantDto.Attributes = variant.AttributeValues.Select(av => new VariantAttributeDto
            {
                Name = av.Attribute.Name,
                Value = av.Value
            }).ToList();
            variantDtoList.Add(variantDto);
        }
        productDto.Variants = variantDtoList;

        return productDto;
    }

    // Ekta existing product update kora
    public async Task<ProductResponseDto> UpdateAsync(int productId, UpdateProductRequestDto request)
    {
        var product = await _productRepository.GetByIdAsync(productId);

        if (product == null || product.IsDeleted == true)
        {
            throw new ProductNotFoundException($"Product {productId} was not found.");
        }

        product.CategoryId = request.CategoryId;
        product.BrandId = request.BrandId;
        product.Name = request.Name.Trim();
        product.Description = request.Description;
        product.ShortDescription = request.ShortDescription;
        product.BasePrice = request.BasePrice;
        product.IsActive = request.IsActive;
        product.IsFeatured = request.IsFeatured;
        product.UpdatedAt = DateTime.UtcNow;

        _productRepository.Update(product);
        await _productRepository.SaveChangesAsync();

        var updatedProduct = await _productRepository.GetByIdWithDetailsAsync(productId);

        var productDto = new ProductResponseDto();
        productDto.ProductId = updatedProduct!.ProductId;
        productDto.CategoryId = updatedProduct.CategoryId;

        if (updatedProduct.Category != null)
        {
            productDto.CategoryName = updatedProduct.Category.Name;
        }
        else
        {
            productDto.CategoryName = string.Empty;
        }

        productDto.BrandId = updatedProduct.BrandId;

        if (updatedProduct.Brand != null)
        {
            productDto.BrandName = updatedProduct.Brand.Name;
        }
        else
        {
            productDto.BrandName = null;
        }

        productDto.Name = updatedProduct.Name;
        productDto.Slug = updatedProduct.Slug;
        productDto.Description = updatedProduct.Description;
        productDto.ShortDescription = updatedProduct.ShortDescription;
        productDto.BasePrice = updatedProduct.BasePrice;
        productDto.IsActive = updatedProduct.IsActive;
        productDto.IsFeatured = updatedProduct.IsFeatured;
        productDto.CreatedAt = updatedProduct.CreatedAt;

        var sortedImages = updatedProduct.ProductImages.OrderBy(i => i.DisplayOrder).ToList();
        var imageDtoList = new List<ProductImageDto>();
        foreach (var image in sortedImages)
        {
            var imageDto = new ProductImageDto();
            imageDto.ImageId = image.ImageId;
            imageDto.ImageUrl = image.ImageUrl;
            imageDto.AltText = image.AltText;
            imageDto.IsPrimary = image.IsPrimary;
            imageDto.DisplayOrder = image.DisplayOrder;
            imageDtoList.Add(imageDto);
        }
        productDto.Images = imageDtoList;

        var variantDtoList = new List<ProductVariantDto>();
        foreach (var variant in updatedProduct.ProductVariants)
        {
            var variantDto = new ProductVariantDto();
            variantDto.VariantId = variant.VariantId;
            variantDto.Sku = variant.Sku;
            variantDto.Price = variant.Price;
            variantDto.CompareAtPrice = variant.CompareAtPrice;
            variantDto.StockQuantity = variant.StockQuantity;
            variantDto.IsActive = variant.IsActive;
            variantDto.Attributes = variant.AttributeValues.Select(av => new VariantAttributeDto
            {
                Name = av.Attribute.Name,
                Value = av.Value
            }).ToList();
            variantDtoList.Add(variantDto);
        }
        productDto.Variants = variantDtoList;

        return productDto;
    }

    // Product delete kora (soft delete - IsDeleted true kore dewa)
    public async Task DeleteAsync(int productId)
    {
        var product = await _productRepository.GetByIdAsync(productId);

        if (product == null || product.IsDeleted == true)
        {
            throw new ProductNotFoundException($"Product {productId} was not found.");
        }

        product.IsDeleted = true;
        product.IsActive = false;
        product.UpdatedAt = DateTime.UtcNow;

        _productRepository.Update(product);
        await _productRepository.SaveChangesAsync();
    }

    public async Task<ProductResponseDto> AddImageAsync(int productId, string imageUrl, string? altText, bool isPrimary, int displayOrder)
    {
        var product = await _productRepository.GetByIdAsync(productId);
        if (product == null || product.IsDeleted == true)
        {
            throw new ProductNotFoundException($"Product {productId} was not found.");
        }

        var image = new ProductImage
        {
            ProductId = productId,
            ImageUrl = imageUrl,
            AltText = altText,
            IsPrimary = isPrimary,
            DisplayOrder = displayOrder
        };

        await _productRepository.AddProductImageAsync(image);
        await _productRepository.SaveChangesAsync();

        return await GetByIdAsync(productId);
    }

    // Product er name theke URL-friendly ekta unique slug toiri kora
    private async Task<string> GenerateUniqueSlugAsync(string name)
    {
        var baseSlug = name.Trim().ToLowerInvariant().Replace(" ", "-");

        var cleanedCharacters = new List<char>();
        foreach (var character in baseSlug)
        {
            if (char.IsLetterOrDigit(character) || character == '-')
            {
                cleanedCharacters.Add(character);
            }
        }
        baseSlug = new string(cleanedCharacters.ToArray());

        var slug = baseSlug;
        var suffix = 1;

        var slugAlreadyExists = await _productRepository.SlugExistsAsync(slug);
        while (slugAlreadyExists == true)
        {
            slug = baseSlug + "-" + suffix;
            suffix = suffix + 1;
            slugAlreadyExists = await _productRepository.SlugExistsAsync(slug);
        }

        return slug;
    }
}