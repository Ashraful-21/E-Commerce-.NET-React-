using online_store_backend.DTOs.Requests;
using online_store_backend.DTOs.Responses;

namespace online_store_backend.Services.Interfaces;

public class AuthException : Exception
{
    public AuthException(string message) : base(message) { }
}

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request);
    Task<AuthResponseDto> LoginAsync(LoginRequestDto request);
    Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenRequestDto request);
    Task LogoutAsync(string refreshToken);
}