using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class Faq
{
    public int FaqId { get; set; }

    public string Question { get; set; } = null!;

    public string Answer { get; set; } = null!;

    public string? Category { get; set; }

    public int DisplayOrder { get; set; }

    public bool IsPublished { get; set; }
}
