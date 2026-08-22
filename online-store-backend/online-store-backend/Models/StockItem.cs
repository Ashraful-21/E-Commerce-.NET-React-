using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class StockItem
{
    public int StockItemId { get; set; }

    public int WarehouseId { get; set; }

    public int VariantId { get; set; }

    public int Quantity { get; set; }

    public int ReorderLevel { get; set; }

    public virtual ICollection<LowStockAlert> LowStockAlerts { get; set; } = new List<LowStockAlert>();

    public virtual ICollection<StockMovement> StockMovements { get; set; } = new List<StockMovement>();

    public virtual ProductVariant Variant { get; set; } = null!;

    public virtual Warehouse Warehouse { get; set; } = null!;
}
