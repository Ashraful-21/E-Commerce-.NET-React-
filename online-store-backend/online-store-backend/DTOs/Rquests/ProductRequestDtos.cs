using System.ComponentModel.DataAnnotations;

namespace online_store_backend.DTOs.Rquests
{
    public class CreateProductRequestDto
    {
        [Required]
        public int CategoryId { get; set; }

        public int? BrandId { get; set; }

        [Required, MaxLength(250)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }
        public string? ShortDescription { get; set; }

        [Range(0.01, double.MaxValue, ErrorMessage = "BasePrice must be greater than 0")]
        public decimal BasePrice { get; set; }

        public bool IsFeatured { get; set; } = false;
    }

    public class UpdateProductRequestDto
    {
        [Required]
        public int CategoryId { get; set; }

        public int? BrandId { get; set; }

        [Required, MaxLength(250)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }
        public string? ShortDescription { get; set; }

        [Range(0.01, double.MaxValue)]
        public decimal BasePrice { get; set; }

        public bool IsActive { get; set; }
        public bool IsFeatured { get; set; }
    }
}
