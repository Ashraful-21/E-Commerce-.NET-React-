using System;
using System.Collections.Generic;

namespace online_store_backend.Models;

public partial class RelatedProduct
{
    public int ProductId { get; set; }

    public int RelatedProductId { get; set; }

    public string RelationType { get; set; } = null!;

    public virtual Product Product { get; set; } = null!;

    public virtual Product RelatedProductNavigation { get; set; } = null!;
}
