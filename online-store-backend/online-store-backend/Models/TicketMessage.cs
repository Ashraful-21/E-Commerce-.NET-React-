using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class TicketMessage
{
    public long MessageId { get; set; }

    public int TicketId { get; set; }

    public int? SenderUserId { get; set; }

    public string Message { get; set; } = null!;

    public string? AttachmentUrl { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User? SenderUser { get; set; }

    public virtual SupportTicket Ticket { get; set; } = null!;
}
