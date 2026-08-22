using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using online_store_backend.Hubs;
using online_store_backend.Models;

namespace online_store_backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChatController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IHubContext<ChatHub> _hubContext;

    public ChatController(ApplicationDbContext context, IHubContext<ChatHub> hubContext)
    {
        _context = context;
        _hubContext = hubContext;
    }

    public class MessageSendRequest
    {
        public int? SenderUserId { get; set; }
        public string Message { get; set; } = null!;
    }

    // GET: api/Chat/sessions (Admin Only)
    [Authorize(Roles = "Admin")]
    [HttpGet("sessions")]
    public async Task<IActionResult> GetSessions()
    {
        var list = await _context.ChatSessions
            .Include(s => s.User)
            .Include(s => s.ChatMessages)
            .OrderByDescending(s => s.StartedAt)
            .Select(s => new
            {
                s.ChatSessionId,
                s.UserId,
                CustomerName = s.User != null ? s.User.FullName : "Guest Visitor",
                s.Status,
                s.StartedAt,
                LastMessage = s.ChatMessages.OrderByDescending(m => m.SentAt).Select(m => m.Message).FirstOrDefault()
            })
            .ToListAsync();

        return Ok(list);
    }

    // POST: api/Chat/session (Get or Create Session)
    [HttpPost("session")]
    public async Task<IActionResult> GetOrCreateSession([FromQuery] int? sessionId)
    {
        ChatSession? session = null;

        if (sessionId.HasValue)
        {
            session = await _context.ChatSessions.FindAsync(sessionId.Value);
        }

        var loggedInUserId = GetCurrentUserId();
        if (session == null && loggedInUserId.HasValue)
        {
            // Find active session for logged-in user
            session = await _context.ChatSessions
                .FirstOrDefaultAsync(s => s.UserId == loggedInUserId.Value && s.Status == "Active");
        }

        if (session == null)
        {
            session = new ChatSession
            {
                UserId = loggedInUserId,
                Status = "Active",
                StartedAt = DateTime.UtcNow
            };
            _context.ChatSessions.Add(session);
            await _context.SaveChangesAsync();

            // Notify Admin Console of a new active chat session
            await _hubContext.Clients.Group("AdminConsole").SendAsync("SessionCreated", new
            {
                session.ChatSessionId,
                session.UserId,
                CustomerName = loggedInUserId.HasValue ? (await _context.Users.FindAsync(loggedInUserId.Value))?.FullName : "Guest Visitor",
                session.Status,
                session.StartedAt
            });
        }

        return Ok(session);
    }

    // GET: api/Chat/sessions/{sessionId}/messages
    [HttpGet("sessions/{sessionId:int}/messages")]
    public async Task<IActionResult> GetMessages(int sessionId)
    {
        var sessionExists = await _context.ChatSessions.AnyAsync(s => s.ChatSessionId == sessionId);
        if (!sessionExists)
        {
            return NotFound(new { message = "Session not found." });
        }

        var messages = await _context.ChatMessages
            .Where(m => m.ChatSessionId == sessionId)
            .OrderBy(m => m.SentAt)
            .Select(m => new
            {
                m.ChatMessageId,
                m.ChatSessionId,
                m.SenderUserId,
                m.Message,
                m.SentAt
            })
            .ToListAsync();

        return Ok(messages);
    }

    // POST: api/Chat/sessions/{sessionId}/messages
    [HttpPost("sessions/{sessionId:int}/messages")]
    public async Task<IActionResult> SendMessage(int sessionId, [FromBody] MessageSendRequest request)
    {
        var session = await _context.ChatSessions.FindAsync(sessionId);
        if (session == null)
        {
            return NotFound(new { message = "Session not found." });
        }

        var loggedInUserId = GetCurrentUserId();
        var msg = new ChatMessage
        {
            ChatSessionId = sessionId,
            SenderUserId = loggedInUserId ?? request.SenderUserId,
            Message = request.Message,
            SentAt = DateTime.UtcNow
        };

        _context.ChatMessages.Add(msg);
        await _context.SaveChangesAsync();

        var broadcastMsg = new
        {
            msg.ChatMessageId,
            msg.ChatSessionId,
            msg.SenderUserId,
            msg.Message,
            msg.SentAt
        };

        // Real-time broadcast using SignalR to session subscribers
        await _hubContext.Clients.Group($"Session_{sessionId}").SendAsync("ReceiveMessage", broadcastMsg);

        // Notify AdminConsole to update live message highlights
        await _hubContext.Clients.Group("AdminConsole").SendAsync("SessionUpdated", new
        {
            sessionId,
            LastMessage = msg.Message
        });

        return Ok(broadcastMsg);
    }

    private int? GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub");
        if (claim != null && int.TryParse(claim.Value, out var id))
        {
            return id;
        }
        return null;
    }
}
