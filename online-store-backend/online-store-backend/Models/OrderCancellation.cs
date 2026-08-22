using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class OrderCancellation
{
    public int CancellationId { get; set; }

    public int OrderId { get; set; }

    public string Reason { get; set; } = null!;

    public int? CancelledByUserId { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User? CancelledByUser { get; set; }

    public virtual Order Order { get; set; } = null!;
}
