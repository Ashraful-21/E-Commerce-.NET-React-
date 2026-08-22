using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class ShippingMethod
{
    public int ShippingMethodId { get; set; }

    public string Name { get; set; } = null!;

    public decimal BaseCost { get; set; }

    public decimal CostPerKg { get; set; }

    public int EstimatedDaysMin { get; set; }

    public int EstimatedDaysMax { get; set; }

    public bool IsActive { get; set; }

    public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
}
