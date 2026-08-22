using online_store_backend.Models;

namespace online_store_backend.Repositories.Interfaces;

public interface ICategoryRepository
{
    // সব ক্যাটাগরি একসাথে আনে (ParentCategory সহ) — service লেয়ারে এখান থেকে tree বানানো হয়
    Task<List<Category>> GetAllWithParentAsync();

    Task<Category?> GetByIdAsync(int categoryId);
    Task<Category?> GetByIdWithParentAsync(int categoryId);
    Task<Category?> GetBySlugWithParentAsync(string slug);

    Task<bool> SlugExistsAsync(string slug);

    // ডিলিট/ডিঅ্যাক্টিভেট করার আগে চেক করার জন্য
    Task<bool> HasSubCategoriesAsync(int categoryId);
    Task<bool> HasProductsAsync(int categoryId);

    Task AddAsync(Category category);
    void Update(Category category);
    Task<int> SaveChangesAsync();
}