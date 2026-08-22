using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class CmsPage
{
    public int PageId { get; set; }

    public string Slug { get; set; } = null!;

    public string Title { get; set; } = null!;

    public string Content { get; set; } = null!;

    public bool IsPublished { get; set; }

    public DateTime? UpdatedAt { get; set; }
}
