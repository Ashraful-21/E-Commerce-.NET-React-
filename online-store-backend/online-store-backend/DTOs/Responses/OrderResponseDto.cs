using System;
using System.Collections.Generic;

namespace online_store_backend.DTOs.Responses
{
    public class OrderResponseDto
    {
        public int OrderId { get; set; }
        public string OrderNumber { get; set; } = null!;
        public int? UserId { get; set; }
        public string? GuestEmail { get; set; }
        public string Status { get; set; } = null!;
        public DateTime PlacedAt { get; set; }

        public decimal Subtotal { get; set; }
        public decimal DiscountAmount { get; set; }
        public decimal ShippingCost { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal TotalAmount { get; set; }

        public string ShippingMethodName { get; set; } = null!;
        
        public AddressDetailsDto ShippingAddress { get; set; } = null!;
        public AddressDetailsDto? BillingAddress { get; set; }
        
        public List<OrderItemResponseDto> Items { get; set; } = new();
        public string? InvoiceNumber { get; set; }
    }

    public class AddressDetailsDto
    {
        public string RecipientName { get; set; } = null!;
        public string PhoneNumber { get; set; } = null!;
        public string Line1 { get; set; } = null!;
        public string? Line2 { get; set; }
        public string City { get; set; } = null!;
        public string? State { get; set; }
        public string? PostalCode { get; set; }
        public string Country { get; set; } = null!;
    }

    public class OrderItemResponseDto
    {
        public int OrderItemId { get; set; }
        public int VariantId { get; set; }
        public string ProductName { get; set; } = null!;
        public string Sku { get; set; } = null!;
        public string? VariantInfo { get; set; }
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public decimal LineTotal { get; set; }
        public string? ImageUrl { get; set; }
    }
}
