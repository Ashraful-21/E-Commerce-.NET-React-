using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class Product
{
    public int ProductId { get; set; }

    public int CategoryId { get; set; }

    public int? BrandId { get; set; }

    public string Name { get; set; } = null!;

    public string Slug { get; set; } = null!;

    public string? Description { get; set; }

    public string? ShortDescription { get; set; }

    public decimal BasePrice { get; set; }

    public bool IsActive { get; set; }

    public bool IsFeatured { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public bool IsDeleted { get; set; }

    public virtual Brand? Brand { get; set; }

    public virtual Category Category { get; set; } = null!;

    public virtual ICollection<ProductImage> ProductImages { get; set; } = new List<ProductImage>();

    public virtual ProductSeo? ProductSeo { get; set; }

    public virtual ICollection<ProductVariant> ProductVariants { get; set; } = new List<ProductVariant>();

    public virtual ICollection<RelatedProduct> RelatedProductProducts { get; set; } = new List<RelatedProduct>();

    public virtual ICollection<RelatedProduct> RelatedProductRelatedProductNavigations { get; set; } = new List<RelatedProduct>();

    public virtual ICollection<Wishlist> Wishlists { get; set; } = new List<Wishlist>();
}
