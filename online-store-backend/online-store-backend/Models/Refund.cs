using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class Refund
{
    public int RefundId { get; set; }

    public int OrderId { get; set; }

    public int? ReturnId { get; set; }

    public long PaymentId { get; set; }

    public decimal Amount { get; set; }

    public string Status { get; set; } = null!;

    public DateTime? ProcessedAt { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual Order Order { get; set; } = null!;

    public virtual Payment Payment { get; set; } = null!;

    public virtual Return? Return { get; set; }
}
