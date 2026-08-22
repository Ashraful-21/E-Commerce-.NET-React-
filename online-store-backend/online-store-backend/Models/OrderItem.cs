using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class OrderItem
{
    public int OrderItemId { get; set; }

    public int OrderId { get; set; }

    public int VariantId { get; set; }

    public string ProductNameSnapshot { get; set; } = null!;

    public string SkuSnapshot { get; set; } = null!;

    public decimal UnitPrice { get; set; }

    public int Quantity { get; set; }

    public decimal LineTotal { get; set; }

    public virtual Order Order { get; set; } = null!;

    public virtual ICollection<Return> Returns { get; set; } = new List<Return>();

    public virtual ProductVariant Variant { get; set; } = null!;
}
