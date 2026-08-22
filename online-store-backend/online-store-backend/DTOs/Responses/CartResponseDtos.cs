namespace online_store_backend.DTOs.Responses
{
    public class CartResponseDto
    {
        public int CartId { get; set; }
        public int? UserId { get; set; }
        public string? SessionId { get; set; }
        public List<CartItemResponseDto> Items { get; set; } = new();
        public decimal Subtotal => Items.Sum(i => i.TotalPrice);
    }

    public class CartItemResponseDto
    {
        public int CartItemId { get; set; }
        public int VariantId { get; set; }
        public string Sku { get; set; } = string.Empty;
        public string ProductName { get; set; } = string.Empty;
        public string ProductSlug { get; set; } = string.Empty;
        public string? VariantInfo { get; set; } // size / color
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice => Quantity * UnitPrice;
        public string? ImageUrl { get; set; }
        public int StockQuantity { get; set; }
    }
}
