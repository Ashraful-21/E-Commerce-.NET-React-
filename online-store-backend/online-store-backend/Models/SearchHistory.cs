using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class SearchHistory
{
    public long SearchHistoryId { get; set; }

    public int? UserId { get; set; }

    public string? SessionId { get; set; }

    public string Query { get; set; } = null!;

    public int ResultsCount { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User? User { get; set; }
}
