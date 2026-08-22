using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class OtpCode
{
    public long OtpId { get; set; }

    public int? UserId { get; set; }

    public string Email { get; set; } = null!;

    public string Purpose { get; set; } = null!;

    public string CodeHash { get; set; } = null!;

    public DateTime ExpiresAt { get; set; }

    public bool IsUsed { get; set; }

    public int Attempts { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User? User { get; set; }
}
