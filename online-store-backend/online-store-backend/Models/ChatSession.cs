using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class ChatSession
{
    public int ChatSessionId { get; set; }

    public int? UserId { get; set; }

    public int? AgentUserId { get; set; }

    public string Status { get; set; } = null!;

    public DateTime StartedAt { get; set; }

    public DateTime? EndedAt { get; set; }

    public virtual User? AgentUser { get; set; }

    public virtual ICollection<ChatMessage> ChatMessages { get; set; } = new List<ChatMessage>();

    public virtual User? User { get; set; }
}
