namespace online_store_backend.DTOs.Responses;

public class ProductImageDto
{
    public int ImageId { get; set; }
    public string ImageUrl { get; set; } = null!; // full CDN URL, composed by the service
    public string? AltText { get; set; }
    public bool IsPrimary { get; set; }
    public int DisplayOrder { get; set; }
}

public class VariantAttributeDto
{
    public string Name { get; set; } = null!; // e.g. "Size", "Color"
    public string Value { get; set; } = null!; // e.g. "XL", "Red"
}

public class ProductVariantDto
{
    public int VariantId { get; set; }
    public string Sku { get; set; } = null!;
    public decimal Price { get; set; }
    public decimal? CompareAtPrice { get; set; }
    public int StockQuantity { get; set; }
    public bool IsActive { get; set; }
    public List<VariantAttributeDto> Attributes { get; set; } = new();
}

public class ProductResponseDto
{
    public int ProductId { get; set; }
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = null!;
    public int? BrandId { get; set; }
    public string? BrandName { get; set; }
    public string Name { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public string? Description { get; set; }
    public string? ShortDescription { get; set; }
    public decimal BasePrice { get; set; }
    public bool IsActive { get; set; }
    public bool IsFeatured { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<ProductImageDto> Images { get; set; } = new();
    public List<ProductVariantDto> Variants { get; set; } = new();
}