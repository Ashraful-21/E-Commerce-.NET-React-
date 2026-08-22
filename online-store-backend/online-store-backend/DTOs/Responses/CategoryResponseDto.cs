namespace online_store_backend.DTOs.Responses;

public class CategoryResponseDto
{
    public int CategoryId { get; set; }
    public int? ParentCategoryId { get; set; }
    public string? ParentCategoryName { get; set; }
    public string Name { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public string? Description { get; set; }
    public string? ImageUrl { get; set; }
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; }

    // এই ক্যাটাগরির নিচে যে সাবক্যাটাগরি গুলো আছে (tree structure বানানোর জন্য)
    public List<CategoryResponseDto> SubCategories { get; set; } = new();
}