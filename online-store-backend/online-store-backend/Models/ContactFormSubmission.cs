using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class ContactFormSubmission
{
    public int SubmissionId { get; set; }

    public string Name { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string? Subject { get; set; }

    public string Message { get; set; } = null!;

    public bool IsResolved { get; set; }

    public DateTime CreatedAt { get; set; }
}
