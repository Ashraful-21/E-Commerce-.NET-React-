namespace online_store_backend.DTOs.Responses;

public class AuthResponseDto
{
    public string AccessToken { get; set; } = null!;
    public DateTime AccessTokenExpiresAt { get; set; }
    public string RefreshToken { get; set; } = null!;
    public UserResponseDto User { get; set; } = null!;
}