using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class FlashSale
{
    public int FlashSaleId { get; set; }

    public string Name { get; set; } = null!;

    public DateTime StartsAt { get; set; }

    public DateTime EndsAt { get; set; }

    public bool IsActive { get; set; }

    public virtual ICollection<FlashSaleProduct> FlashSaleProducts { get; set; } = new List<FlashSaleProduct>();
}
