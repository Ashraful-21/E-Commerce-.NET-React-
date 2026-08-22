using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class Order
{
    public int OrderId { get; set; }

    public string OrderNumber { get; set; } = null!;

    public int? UserId { get; set; }

    public string? GuestEmail { get; set; }

    public int? ShippingAddressId { get; set; }

    public int? BillingAddressId { get; set; }

    public int ShippingMethodId { get; set; }

    public int? CouponId { get; set; }

    public decimal Subtotal { get; set; }

    public decimal DiscountAmount { get; set; }

    public decimal ShippingCost { get; set; }

    public decimal TaxAmount { get; set; }

    public decimal TotalAmount { get; set; }

    public string Status { get; set; } = null!;

    public DateTime PlacedAt { get; set; }

    public virtual Address? BillingAddress { get; set; }

    public virtual Coupon? Coupon { get; set; }

    public virtual Invoice? Invoice { get; set; }

    public virtual OrderCancellation? OrderCancellation { get; set; }

    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    public virtual ICollection<OrderStatusHistory> OrderStatusHistories { get; set; } = new List<OrderStatusHistory>();

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();

    public virtual ICollection<Refund> Refunds { get; set; } = new List<Refund>();

    public virtual ICollection<Return> Returns { get; set; } = new List<Return>();

    public virtual Address? ShippingAddress { get; set; }

    public virtual ShippingMethod ShippingMethod { get; set; } = null!;

    public virtual ICollection<SupportTicket> SupportTickets { get; set; } = new List<SupportTicket>();

    public virtual User? User { get; set; }
}
