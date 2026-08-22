using Microsoft.EntityFrameworkCore;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;

namespace online_store_backend.Repositories.Implementations;

public class CategoryRepository : ICategoryRepository
{
    private readonly ApplicationDbContext _context;

    public CategoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Shob category, ParentCategory soho - flat list, service e giye tree banano hobe
    public async Task<List<Category>> GetAllWithParentAsync() =>
        await _context.Categories
            .Include(c => c.ParentCategory)
            .OrderBy(c => c.DisplayOrder)
            .ToListAsync();

    // Shudhu category ta - kono related data chara (Update/Delete er age check korar jonno)
    public async Task<Category?> GetByIdAsync(int categoryId) =>
        await _context.Categories.FindAsync(categoryId);

    // ID diye khoja, ParentCategory soho
    public async Task<Category?> GetByIdWithParentAsync(int categoryId) =>
        await _context.Categories
            .Include(c => c.ParentCategory)
            .FirstOrDefaultAsync(c => c.CategoryId == categoryId);

    // Slug diye khoja, ParentCategory soho
    public async Task<Category?> GetBySlugWithParentAsync(string slug) =>
        await _context.Categories
            .Include(c => c.ParentCategory)
            .FirstOrDefaultAsync(c => c.Slug == slug);

    public async Task<bool> SlugExistsAsync(string slug) =>
        await _context.Categories.AnyAsync(c => c.Slug == slug);

    // Ei category-r kono subcategory ache kina (ParentCategoryId hishebe ei ID ke point kore emon kono row)
    public async Task<bool> HasSubCategoriesAsync(int categoryId) =>
        await _context.Categories.AnyAsync(c => c.ParentCategoryId == categoryId);

    // Ei category-r shathe kono product jukto ache kina
    public async Task<bool> HasProductsAsync(int categoryId) =>
        await _context.Products.AnyAsync(p => p.CategoryId == categoryId);

    public async Task AddAsync(Category category) =>
        await _context.Categories.AddAsync(category);

    public void Update(Category category) =>
        _context.Categories.Update(category);

    public async Task<int> SaveChangesAsync() =>
        await _context.SaveChangesAsync();
}
