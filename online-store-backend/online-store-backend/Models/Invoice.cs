using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class Invoice
{
    public int InvoiceId { get; set; }

    public int OrderId { get; set; }

    public string InvoiceNumber { get; set; } = null!;

    public string? PdfUrl { get; set; }

    public DateTime IssuedAt { get; set; }

    public virtual Order Order { get; set; } = null!;
}
