using System.ComponentModel.DataAnnotations;

namespace online_store_backend.DTOs.Requests;

public class RegisterRequestDto
{
    [Required, StringLength(150, MinimumLength = 2)]
    public string FullName { get; set; } = null!;

    [Required, EmailAddress, StringLength(256)]
    public string Email { get; set; } = null!;

    [Phone, StringLength(20)]
    public string? PhoneNumber { get; set; }

    [Required, StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = null!;
}