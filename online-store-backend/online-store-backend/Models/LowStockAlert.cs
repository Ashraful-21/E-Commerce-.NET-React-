using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class LowStockAlert
{
    public long AlertId { get; set; }

    public int StockItemId { get; set; }

    public DateTime TriggeredAt { get; set; }

    public bool IsResolved { get; set; }

    public virtual StockItem StockItem { get; set; } = null!;
}
