using System.ComponentModel.DataAnnotations;

namespace online_store_backend.DTOs.Requests
{
    public class OrderRequestDto
    {
        // For Guest checkout, Email is required
        [EmailAddress]
        public string? GuestEmail { get; set; }

        // If checking out as user, this is determined from token. Else if guest, these address details are used:
        [Required]
        public AddressDto ShippingAddress { get; set; } = null!;

        public AddressDto? BillingAddress { get; set; } // If null, copy ShippingAddress

        [Required]
        public int ShippingMethodId { get; set; }

        public string? CouponCode { get; set; }

        [Required]
        public string PaymentMethod { get; set; } = "COD"; // "COD" | "Card"

        public string? PaymentToken { get; set; } // for Stripe payment token if paying online
        
        public string? SessionId { get; set; } // to identify cart items if guest
    }

    public class AddressDto
    {
        public string? Label { get; set; }

        [Required, StringLength(150)]
        public string RecipientName { get; set; } = null!;

        [Required, StringLength(20)]
        public string PhoneNumber { get; set; } = null!;

        [Required, StringLength(250)]
        public string Line1 { get; set; } = null!;

        public string? Line2 { get; set; }

        [Required, StringLength(100)]
        public string City { get; set; } = null!;

        public string? State { get; set; }

        public string? PostalCode { get; set; }

        [Required, StringLength(100)]
        public string Country { get; set; } = null!;
    }
}
