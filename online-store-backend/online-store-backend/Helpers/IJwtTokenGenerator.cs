using online_store_backend.Models;

namespace online_store_backend.Helpers;

public interface IJwtTokenGenerator
{
    (string Token, DateTime ExpiresAt) GenerateAccessToken(User user, IList<string> roles);
    string GenerateRefreshToken();
}

