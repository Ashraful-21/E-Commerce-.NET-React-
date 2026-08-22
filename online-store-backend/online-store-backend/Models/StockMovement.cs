using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class StockMovement
{
    public long MovementId { get; set; }

    public int StockItemId { get; set; }

    public int ChangeQuantity { get; set; }

    public string Reason { get; set; } = null!;

    public string? ReferenceId { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual StockItem StockItem { get; set; } = null!;
}
