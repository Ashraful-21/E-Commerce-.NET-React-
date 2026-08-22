using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UploadController : ControllerBase
    {
        private readonly IImageUploadService _imageUploadService;

        public UploadController(IImageUploadService imageUploadService)
        {
            _imageUploadService = imageUploadService;
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("image")]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "No file uploaded." });
            }

            try
            {
                var imageUrl = await _imageUploadService.UploadImageAsync(file);
                return Ok(new { imageUrl });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("image")]
        public async Task<IActionResult> DeleteImage([FromQuery] string imageUrl)
        {
            if (string.IsNullOrEmpty(imageUrl))
            {
                return BadRequest(new { message = "Image URL is required." });
            }

            var deleted = await _imageUploadService.DeleteImageAsync(imageUrl);
            if (deleted)
            {
                return Ok(new { message = "Image deleted successfully." });
            }

            return BadRequest(new { message = "Image could not be deleted from the CDN or server storage." });
        }
    }
}
