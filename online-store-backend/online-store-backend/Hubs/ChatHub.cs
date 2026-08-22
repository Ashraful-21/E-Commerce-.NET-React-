using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;

namespace online_store_backend.Hubs;

public class ChatHub : Hub
{
    // Users or Agents can join a specific session group to listen to messages
    public async Task JoinSession(int sessionId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"Session_{sessionId}");
    }

    // Agents join the Admin console group to see new/active sessions
    public async Task JoinAdminConsole()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "AdminConsole");
    }
}
