using System.ComponentModel.DataAnnotations;

namespace online_store_backend.DTOs.Requests;

public class RefreshTokenRequestDto
{
    [Required]
    public string RefreshToken { get; set; } = null!;
}