using online_store_backend.DTOs.Requests;
using online_store_backend.DTOs.Responses;
using online_store_backend.Exceptions;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Services.Implementations;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    // Shob category ekbare ana hoy (flat list), tারপর tree hishebe shajano hoy
    public async Task<List<CategoryResponseDto>> GetAllAsync()
    {
        var allCategories = await _categoryRepository.GetAllWithParentAsync();

        // Prothome shob category-r DTO banano hocche, kintu SubCategories khali rekhe
        var flatDtoList = allCategories.Select(MapToResponseWithoutChildren).ToList();

        // Tarpor prottek DTO-r nijer SubCategories bhora hocche, ParentCategoryId match kore
        foreach (var categoryDto in flatDtoList)
        {
            var children = flatDtoList
                .Where(c => c.ParentCategoryId == categoryDto.CategoryId)
                .ToList();

            categoryDto.SubCategories = children;
        }

        // Shesh e, shudhu top-level (jader ParentCategoryId null) category gulo return kora hocche
        // - subcategory gulo already tader parent-er SubCategories list-er bhitore ache
        var topLevelCategories = flatDtoList
            .Where(c => c.ParentCategoryId == null)
            .ToList();

        return topLevelCategories;
    }

    public async Task<CategoryResponseDto> GetByIdAsync(int categoryId)
    {
        var category = await _categoryRepository.GetByIdWithParentAsync(categoryId);
        if (category == null)
            throw new CategoryNotFoundException($"Category {categoryId} was not found.");

        return MapToResponseWithoutChildren(category);
    }

    public async Task<CategoryResponseDto> GetBySlugAsync(string slug)
    {
        var category = await _categoryRepository.GetBySlugWithParentAsync(slug);
        if (category == null)
            throw new CategoryNotFoundException($"Category '{slug}' was not found.");

        return MapToResponseWithoutChildren(category);
    }

    public async Task<CategoryResponseDto> CreateAsync(CreateCategoryRequestDto request)
    {
        if (request.ParentCategoryId.HasValue)
        {
            var parent = await _categoryRepository.GetByIdAsync(request.ParentCategoryId.Value);
            if (parent == null)
                throw new CategoryNotFoundException(
                    $"Parent category {request.ParentCategoryId} was not found.");
        }

        var slug = await GenerateUniqueSlugAsync(request.Name);

        var category = new Category
        {
            ParentCategoryId = request.ParentCategoryId,
            Name = request.Name.Trim(),
            Slug = slug,
            Description = request.Description,
            ImageUrl = request.ImageUrl,
            DisplayOrder = request.DisplayOrder,
            IsActive = true
        };

        await _categoryRepository.AddAsync(category);
        await _categoryRepository.SaveChangesAsync();

        var created = await _categoryRepository.GetByIdWithParentAsync(category.CategoryId);
        return MapToResponseWithoutChildren(created!);
    }

    public async Task<CategoryResponseDto> UpdateAsync(int categoryId, UpdateCategoryRequestDto request)
    {
        var category = await _categoryRepository.GetByIdAsync(categoryId);
        if (category == null)
            throw new CategoryNotFoundException($"Category {categoryId} was not found.");

        if (request.ParentCategoryId == categoryId)
            throw new InvalidOperationException("A category cannot be its own parent.");

        if (request.ParentCategoryId.HasValue)
        {
            var parent = await _categoryRepository.GetByIdAsync(request.ParentCategoryId.Value);
            if (parent == null)
                throw new CategoryNotFoundException(
                    $"Parent category {request.ParentCategoryId} was not found.");
        }

        // NOTE: Slug ta shuru te ekbar-i toiri hoy (CreateAsync e), Update-er shomoy change kora hocche na.
        // Karon slug ta URL-e use hoy - change korle purono link-gulo bhenge jabe.
        category.ParentCategoryId = request.ParentCategoryId;
        category.Name = request.Name.Trim();
        category.Description = request.Description;
        category.ImageUrl = request.ImageUrl;
        category.DisplayOrder = request.DisplayOrder;
        category.IsActive = request.IsActive;

        _categoryRepository.Update(category);
        await _categoryRepository.SaveChangesAsync();

        var updated = await _categoryRepository.GetByIdWithParentAsync(categoryId);
        return MapToResponseWithoutChildren(updated!);
    }

    // IsDeleted field nei, tai "delete" ashole ekta deactivate - IsActive = false kore dewa hocche
    public async Task DeactivateAsync(int categoryId)
    {
        var category = await _categoryRepository.GetByIdAsync(categoryId);
        if (category == null)
            throw new CategoryNotFoundException($"Category {categoryId} was not found.");

        var hasSubCategories = await _categoryRepository.HasSubCategoriesAsync(categoryId);
        if (hasSubCategories)
            throw new InvalidOperationException(
                "Cannot deactivate a category that still has subcategories. Move or deactivate them first.");

        var hasProducts = await _categoryRepository.HasProductsAsync(categoryId);
        if (hasProducts)
            throw new InvalidOperationException(
                "Cannot deactivate a category that still has products. Move or remove them first.");

        category.IsActive = false;

        _categoryRepository.Update(category);
        await _categoryRepository.SaveChangesAsync();
    }

    private async Task<string> GenerateUniqueSlugAsync(string name)
    {
        var baseSlug = name.Trim().ToLowerInvariant().Replace(" ", "-");
        baseSlug = new string(baseSlug.Where(c => char.IsLetterOrDigit(c) || c == '-').ToArray());

        var slug = baseSlug;
        var suffix = 1;
        while (await _categoryRepository.SlugExistsAsync(slug))
        {
            slug = $"{baseSlug}-{suffix}";
            suffix++;
        }

        return slug;
    }

    // SubCategories khali rekhe map kora - GetAllAsync pore nijer moto kore eta bhore dey
    private CategoryResponseDto MapToResponseWithoutChildren(Category category) => new()
    {
        CategoryId = category.CategoryId,
        ParentCategoryId = category.ParentCategoryId,
        ParentCategoryName = category.ParentCategory?.Name,
        Name = category.Name,
        Slug = category.Slug,
        Description = category.Description,
        ImageUrl = category.ImageUrl,
        DisplayOrder = category.DisplayOrder,
        IsActive = category.IsActive,
        SubCategories = new List<CategoryResponseDto>()
    };
}
