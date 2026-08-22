using Microsoft.Extensions.Options;
using online_store_backend.DTOs.Requests;
using online_store_backend.DTOs.Responses;
using online_store_backend.Helpers;
using online_store_backend.Models;
using online_store_backend.Repositories.Interfaces;
using online_store_backend.Services.Interfaces;

namespace online_store_backend.Services.Implementations;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IGenericRepository<Role> _roleRepository;
    private readonly IGenericRepository<RefreshToken> _refreshTokenRepository;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;
    private readonly JwtSettings _jwtSettings;

    private const string DefaultRoleName = "Customer";

    public AuthService(
        IUserRepository userRepository,
        IGenericRepository<Role> roleRepository,
        IGenericRepository<RefreshToken> refreshTokenRepository,
        IJwtTokenGenerator jwtTokenGenerator,
        IOptions<JwtSettings> jwtOptions)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _jwtTokenGenerator = jwtTokenGenerator;
        _jwtSettings = jwtOptions.Value;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        if (await _userRepository.EmailExistsAsync(email))
            throw new AuthException("An account with this email already exists.");

        var customerRole = await _roleRepository.FirstOrDefaultAsync(r => r.Name == DefaultRoleName);
        if (customerRole == null)
        {
            customerRole = new Role { Name = DefaultRoleName };
            await _roleRepository.AddAsync(customerRole);
            await _roleRepository.SaveChangesAsync();
        }

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            PhoneNumber = request.PhoneNumber,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            IsEmailVerified = false,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            IsDeleted = false
        };
        user.Roles.Add(customerRole);

        await _userRepository.AddAsync(user);
        await _userRepository.SaveChangesAsync();

        return await IssueTokensAsync(user, new List<string> { DefaultRoleName });
    }

    public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _userRepository.GetByEmailWithRolesAsync(email);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new AuthException("Invalid email or password.");

        if (!user.IsActive || user.IsDeleted)
            throw new AuthException("This account is disabled. Please contact support.");

        var roleNames = user.Roles.Select(r => r.Name).ToList();
        return await IssueTokensAsync(user, roleNames);
    }

    public async Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenRequestDto request)
    {
        var storedToken = await _refreshTokenRepository.FirstOrDefaultAsync(
            t => t.Token == request.RefreshToken);

        if (storedToken == null || storedToken.RevokedAt != null || storedToken.ExpiresAt < DateTime.UtcNow)
            throw new AuthException("Refresh token is invalid or has expired. Please log in again.");

        var user = await _userRepository.GetByIdWithRolesAsync(storedToken.UserId);
        if (user == null)
            throw new AuthException("User for this token no longer exists.");

        storedToken.RevokedAt = DateTime.UtcNow;

        var roleNames = user.Roles.Select(r => r.Name).ToList();
        var response = await IssueTokensAsync(user, roleNames);

        storedToken.ReplacedByToken = response.RefreshToken;
        _refreshTokenRepository.Update(storedToken);
        await _refreshTokenRepository.SaveChangesAsync();

        return response;
    }

    public async Task LogoutAsync(string refreshToken)
    {
        var storedToken = await _refreshTokenRepository.FirstOrDefaultAsync(
            t => t.Token == refreshToken);

        if (storedToken != null && storedToken.RevokedAt == null)
        {
            storedToken.RevokedAt = DateTime.UtcNow;
            _refreshTokenRepository.Update(storedToken);
            await _refreshTokenRepository.SaveChangesAsync();
        }
    }

    private async Task<AuthResponseDto> IssueTokensAsync(User user, List<string> roles)
    {
        var (accessToken, expiresAt) = _jwtTokenGenerator.GenerateAccessToken(user, roles);
        var refreshTokenValue = _jwtTokenGenerator.GenerateRefreshToken();

        var refreshToken = new RefreshToken
        {
            UserId = user.UserId,
            Token = refreshTokenValue,
            ExpiresAt = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpiryDays),
            CreatedAt = DateTime.UtcNow
        };

        await _refreshTokenRepository.AddAsync(refreshToken);
        await _refreshTokenRepository.SaveChangesAsync();

        return new AuthResponseDto
        {
            AccessToken = accessToken,
            AccessTokenExpiresAt = expiresAt,
            RefreshToken = refreshTokenValue,
            User = new UserResponseDto
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                IsEmailVerified = user.IsEmailVerified,
                ProfileImageUrl = user.ProfileImageUrl,
                Roles = roles
            }
        };
    }
}