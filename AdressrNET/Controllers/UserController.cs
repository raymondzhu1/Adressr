using Microsoft.AspNetCore.Mvc;
using Adressr.Service.Interface;
using Adressr.Library.Models;
using Adressr.Library;
using Microsoft.Extensions.Options;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Authorization;
using AdressrNET.Extensions;

namespace AdressrNET.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly JWTSettings _jwtSettings;

        public UserController(IUserService userService, IOptions<JWTSettings> jwtSettings)
        {
            _userService = userService;
            _jwtSettings = jwtSettings.Value;
        }

        [HttpPost("register")]
        public async Task<ActionResult<UserDTO>> Register(RegisterUserRequest request)
        {
            //Might need to add token here as well if we want user immediately signed in on registration. Otherwise keep as is.
            UserDTO response = await _userService.RegisterAsync(request);
            return CreatedAtAction(nameof(ProfileController.GetProfile), "Profile", new { username = response.Username }, response);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            UserDTO? loginAttempt = await _userService.VerifyIdentityAsync(request.Identifier, request.Password);

            if (loginAttempt is null)
            {
                return Unauthorized();
            }
            else
            {
                Claim[] claims = [new Claim(ClaimTypes.NameIdentifier, loginAttempt.UserID.ToString()), new Claim("preferred_username", loginAttempt.Username)];
                SymmetricSecurityKey key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSettings.Key));
                JwtSecurityToken token = new JwtSecurityToken(
                    issuer: _jwtSettings.Issuer,
                    audience: _jwtSettings.Audience,
                    claims: claims,
                    expires: DateTime.UtcNow.AddHours(1),
                    signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
                );

                return Ok(new { token = new JwtSecurityTokenHandler().WriteToken(token) });
            }
        }

        [HttpGet("userdetails")]
        [Authorize]
        public async Task<ActionResult<UserDetailsDTO>> GetUserDetails()
        {
            UserDetailsDTO? response = await _userService.GetUserDetailsAsync(User.GetUserId());
            if(response is null)
            {
                return NotFound();
            }
            else
            {
                return response;
            }
        }
    }
}
