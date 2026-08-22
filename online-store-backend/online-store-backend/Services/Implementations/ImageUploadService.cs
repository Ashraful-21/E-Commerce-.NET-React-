using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Services.Implementations
{
    public class ImageUploadService : IImageUploadService
    {
        private readonly IWebHostEnvironment _environment;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly Cloudinary? _cloudinary;
        private readonly bool _useCloudinary;

        public ImageUploadService(
            IWebHostEnvironment environment,
            IHttpContextAccessor httpContextAccessor,
            IConfiguration configuration)
        {
            _environment = environment;
            _httpContextAccessor = httpContextAccessor;

            var cloudName = configuration["Cloudinary:CloudName"];
            var apiKey = configuration["Cloudinary:ApiKey"];
            var apiSecret = configuration["Cloudinary:ApiSecret"];

            if (!string.IsNullOrEmpty(cloudName) && !string.IsNullOrEmpty(apiKey) && !string.IsNullOrEmpty(apiSecret))
            {
                var account = new Account(cloudName, apiKey, apiSecret);
                _cloudinary = new Cloudinary(account);
                _useCloudinary = true;
            }
            else
            {
                _useCloudinary = false;
            }
        }

        public async Task<string> UploadImageAsync(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                throw new ArgumentException("File is empty.");
            }

            if (_useCloudinary && _cloudinary != null)
            {
                using var stream = file.OpenReadStream();
                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    Folder = "online_store_products",
                    Transformation = new Transformation().Quality("auto").FetchFormat("auto")
                };

                var uploadResult = await _cloudinary.UploadAsync(uploadParams);
                if (uploadResult.Error != null)
                {
                    throw new Exception($"Cloudinary upload failed: {uploadResult.Error.Message}");
                }

                return uploadResult.SecureUrl.ToString();
            }
            else
            {
                // Local Upload Fallback
                var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
                if (!Directory.Exists(uploadsFolder))
                {
                    Directory.CreateDirectory(uploadsFolder);
                }

                var uniqueFileName = Guid.NewGuid().ToString("N") + Path.GetExtension(file.FileName);
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var fileStream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(fileStream);
                }

                // Construct base URL from current request
                var request = _httpContextAccessor.HttpContext?.Request;
                if (request != null)
                {
                    var baseUrl = $"{request.Scheme}://{request.Host}{request.PathBase}";
                    return $"{baseUrl}/uploads/{uniqueFileName}";
                }

                return $"/uploads/{uniqueFileName}";
            }
        }

        public async Task<bool> DeleteImageAsync(string imageUrl)
        {
            if (string.IsNullOrEmpty(imageUrl)) return false;

            if (_useCloudinary && _cloudinary != null)
            {
                // Extract public ID from Cloudinary URL
                // E.g., https://res.cloudinary.com/cloud_name/image/upload/v12345678/folder/public_id.jpg
                try
                {
                    var uri = new Uri(imageUrl);
                    var segments = uri.AbsolutePath.Split('/');
                    
                    // The public ID is typically the segments after 'upload/vXXXXXXX/'
                    var uploadIndex = Array.IndexOf(segments, "upload");
                    if (uploadIndex != -1 && segments.Length > uploadIndex + 2)
                    {
                        // segments starting from uploadIndex + 2 (skips version segment 'v123456')
                        var publicIdWithExt = string.Join("/", segments.Skip(uploadIndex + 2));
                        var publicId = Path.GetFileNameWithoutExtension(publicIdWithExt);
                        
                        // If it has folder prefix
                        var folderSegments = segments.Skip(uploadIndex + 2).Take(segments.Length - (uploadIndex + 3)).ToList();
                        if (folderSegments.Any())
                        {
                            publicId = string.Join("/", folderSegments) + "/" + publicId;
                        }

                        var deletionParams = new DeletionParams(publicId);
                        var deletionResult = await _cloudinary.DestroyAsync(deletionParams);
                        return deletionResult.Result == "ok";
                    }
                }
                catch
                {
                    // Ignore errors during delete
                }
                return false;
            }
            else
            {
                // Local Deletion
                try
                {
                    var filename = Path.GetFileName(imageUrl);
                    var uploadsFolder = Path.Combine(_environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "uploads");
                    var filePath = Path.Combine(uploadsFolder, filename);

                    if (File.Exists(filePath))
                    {
                        File.Delete(filePath);
                        return true;
                    }
                }
                catch
                {
                    // Ignore
                }
                return false;
            }
        }
    }
}
