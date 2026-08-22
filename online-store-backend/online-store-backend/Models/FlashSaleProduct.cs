using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class FlashSaleProduct
{
    public int FlashSaleId { get; set; }

    public int VariantId { get; set; }

    public decimal SalePrice { get; set; }

    public int? StockLimit { get; set; }

    public int QuantitySold { get; set; }

    public virtual FlashSale FlashSale { get; set; } = null!;

    public virtual ProductVariant Variant { get; set; } = null!;
}
