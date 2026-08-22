using System.ComponentModel.DataAnnotations;

namespace online_store_backend.DTOs.Rquests
{
    public class AddToCartDto
    {
        [Required]
        public int VariantId { get; set; }

        [Range(1, 100, ErrorMessage = "Quantity must be between 1 and 100")]
        public int Quantity { get; set; } = 1;

        // If the user is a guest, they pass a SessionId
        public string? SessionId { get; set; }
    }

    public class UpdateCartItemDto
    {
        [Range(1, 100, ErrorMessage = "Quantity must be between 1 and 100")]
        public int Quantity { get; set; }

        public string? SessionId { get; set; }
    }
}
