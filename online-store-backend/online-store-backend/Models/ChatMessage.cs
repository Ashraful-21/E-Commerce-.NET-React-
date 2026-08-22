using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class ChatMessage
{
    public long ChatMessageId { get; set; }

    public int ChatSessionId { get; set; }

    public int? SenderUserId { get; set; }

    public string Message { get; set; } = null!;

    public DateTime SentAt { get; set; }

    public virtual ChatSession ChatSession { get; set; } = null!;

    public virtual User? SenderUser { get; set; }
}
