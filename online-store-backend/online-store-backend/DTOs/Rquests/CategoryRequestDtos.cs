using System.ComponentModel.DataAnnotations;

namespace online_store_backend.DTOs.Requests;

public class CreateCategoryRequestDto
{
    //if null then it is a root category it will be placed as parent category,
    //otherwise it will be a child category of the specified parent category
    public int? ParentCategoryId { get; set; }

    [Required, StringLength(150, MinimumLength = 2)]
    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    public string? ImageUrl { get; set; }

    public int DisplayOrder { get; set; } = 0;
}

public class UpdateCategoryRequestDto
{
    public int? ParentCategoryId { get; set; }

    [Required, StringLength(150, MinimumLength = 2)]
    public string Name { get; set; } = null!;

    public string? Description { get; set; }

    public string? ImageUrl { get; set; }

    public int DisplayOrder { get; set; } = 0;

    public bool IsActive { get; set; } = true;
}