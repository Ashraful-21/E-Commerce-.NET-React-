using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class Return
{
    public int ReturnId { get; set; }

    public int OrderId { get; set; }

    public int OrderItemId { get; set; }

    public string Reason { get; set; } = null!;

    public string Status { get; set; } = null!;

    public DateTime RequestedAt { get; set; }

    public DateTime? ResolvedAt { get; set; }

    public virtual Order Order { get; set; } = null!;

    public virtual OrderItem OrderItem { get; set; } = null!;

    public virtual ICollection<Refund> Refunds { get; set; } = new List<Refund>();
}
