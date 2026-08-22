using online_store_backend.DTOs.Requests;
using online_store_backend.DTOs.Responses;

namespace online_store_backend.Services.Interfaces;

public interface ICategoryService
{
    Task<List<CategoryResponseDto>> GetAllAsync();      // full parent -> child tree
    Task<CategoryResponseDto> GetByIdAsync(int categoryId);
    Task<CategoryResponseDto> GetBySlugAsync(string slug);
    Task<CategoryResponseDto> CreateAsync(CreateCategoryRequestDto request);
    Task<CategoryResponseDto> UpdateAsync(int categoryId, UpdateCategoryRequestDto request);
    Task DeactivateAsync(int categoryId);                // IsDeleted nei, tai eta actually IsActive = false kore
}
