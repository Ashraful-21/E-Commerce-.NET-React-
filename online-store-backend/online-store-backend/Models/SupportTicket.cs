using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class SupportTicket
{
    public int TicketId { get; set; }

    public int? UserId { get; set; }

    public string? GuestEmail { get; set; }

    public int? OrderId { get; set; }

    public string Subject { get; set; } = null!;

    public string Status { get; set; } = null!;

    public string Priority { get; set; } = null!;

    public int? AssignedToUserId { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User? AssignedToUser { get; set; }

    public virtual Order? Order { get; set; }

    public virtual ICollection<TicketMessage> TicketMessages { get; set; } = new List<TicketMessage>();

    public virtual User? User { get; set; }
}
