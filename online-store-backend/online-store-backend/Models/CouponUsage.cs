using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class CouponUsage
{
    public long CouponUsageId { get; set; }

    public int CouponId { get; set; }

    public int? UserId { get; set; }

    public int? OrderId { get; set; }

    public DateTime UsedAt { get; set; }

    public virtual Coupon Coupon { get; set; } = null!;

    public virtual User? User { get; set; }
}
