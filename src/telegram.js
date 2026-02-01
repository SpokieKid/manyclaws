/**
 * Telegram Bot Handler
 */

/**
 * Setup bot commands
 */
export async function setupCommands(bot, agentPool, sessionManager, config) {
  // /start - Welcome message
  bot.command('start', async (ctx) => {
    if (!checkAccess(ctx, config)) return;
    
    const agents = agentPool.listAgents();
    const agentList = agents.map(a => `• ${a.name} — ${a.description}`).join('\n');
    
    await ctx.reply(
      `🦞 *Welcome to ManyClaws!*\n\n` +
      `I'm your gateway to multiple AI agents. Just send a message and I'll route it to the right expert.\n\n` +
      `*Available Agents:*\n${agentList}\n\n` +
      `*Commands:*\n` +
      `/agents — List agents\n` +
      `/use <agent> — Switch to an agent\n` +
      `/current — Show current agent\n` +
      `/reset — Reset conversation\n` +
      `/help — Show help`,
      { parse_mode: 'Markdown' }
    );
  });
  
  // /agents - List available agents
  bot.command('agents', async (ctx) => {
    if (!checkAccess(ctx, config)) return;
    
    const agents = agentPool.listAgents();
    const userId = ctx.from.id;
    const session = sessionManager.getSession(userId);
    
    const agentList = agents.map(a => {
      const isCurrent = session.currentAgent === a.id;
      const isPinned = session.pinnedAgent === a.id;
      let marker = '';
      if (isPinned) marker = ' 📌';
      else if (isCurrent) marker = ' ◀';
      return `• ${a.name}${marker}\n  └ ${a.description}\n  └ \`/use ${a.id}\``;
    }).join('\n\n');
    
    await ctx.reply(
      `🤖 *Available Agents:*\n\n${agentList}`,
      { parse_mode: 'Markdown' }
    );
  });
  
  // /use <agent> - Switch to an agent
  bot.command('use', async (ctx) => {
    if (!checkAccess(ctx, config)) return;
    
    const args = ctx.message.text.split(/\s+/).slice(1);
    if (args.length === 0) {
      await ctx.reply('Usage: `/use <agent_id>`\nExample: `/use coder`', { parse_mode: 'Markdown' });
      return;
    }
    
    const agentId = args[0].toLowerCase();
    const agent = agentPool.getAgent(agentId);
    
    if (!agent) {
      const agents = agentPool.listAgents();
      const ids = agents.map(a => a.id).join(', ');
      await ctx.reply(`❌ Agent not found: \`${agentId}\`\n\nAvailable: ${ids}`, { parse_mode: 'Markdown' });
      return;
    }
    
    const userId = ctx.from.id;
    sessionManager.pinAgent(userId, agentId);
    
    await ctx.reply(
      `📌 Switched to ${agent.name}\n\n` +
      `All messages will now go to this agent.\n` +
      `Use \`/reset\` to return to auto-routing.`,
      { parse_mode: 'Markdown' }
    );
  });
  
  // /current - Show current agent
  bot.command('current', async (ctx) => {
    if (!checkAccess(ctx, config)) return;
    
    const userId = ctx.from.id;
    const session = sessionManager.getSession(userId);
    
    if (session.pinnedAgent) {
      const agent = agentPool.getAgent(session.pinnedAgent);
      await ctx.reply(
        `📌 Currently pinned to: ${agent?.name || session.pinnedAgent}\n\nUse \`/reset\` to enable auto-routing.`,
        { parse_mode: 'Markdown' }
      );
    } else if (session.currentAgent) {
      const agent = agentPool.getAgent(session.currentAgent);
      await ctx.reply(
        `🤖 Last used: ${agent?.name || session.currentAgent}\n\n_Auto-routing is enabled_`,
        { parse_mode: 'Markdown' }
      );
    } else {
      await ctx.reply(
        `🔄 Auto-routing mode\n\nI'll automatically choose the best agent for each message.`,
        { parse_mode: 'Markdown' }
      );
    }
  });
  
  // /reset - Reset conversation
  bot.command('reset', async (ctx) => {
    if (!checkAccess(ctx, config)) return;
    
    const userId = ctx.from.id;
    sessionManager.resetSession(userId);
    
    await ctx.reply(
      `🔄 Session reset!\n\n` +
      `• Conversation history cleared\n` +
      `• Auto-routing enabled\n\n` +
      `Send a message to start fresh.`
    );
  });
  
  // /stats - Show session stats
  bot.command('stats', async (ctx) => {
    if (!checkAccess(ctx, config)) return;
    
    const userId = ctx.from.id;
    const stats = sessionManager.getStats(userId);
    
    const usage = Object.entries(stats.agentUsage)
      .map(([id, count]) => {
        const agent = agentPool.getAgent(id);
        return `• ${agent?.name || id}: ${count} messages`;
      })
      .join('\n') || 'No agent usage yet';
    
    await ctx.reply(
      `📊 *Session Stats*\n\n` +
      `Messages: ${stats.messagesCount}\n` +
      `Current agent: ${stats.currentAgent || 'auto'}\n` +
      `Pinned: ${stats.pinnedAgent || 'no'}\n\n` +
      `*Agent Usage:*\n${usage}`,
      { parse_mode: 'Markdown' }
    );
  });
  
  // /help - Show help
  bot.command('help', async (ctx) => {
    if (!checkAccess(ctx, config)) return;
    
    await ctx.reply(
      `🦞 *ManyClaws Help*\n\n` +
      `*How it works:*\n` +
      `Just send a message! I'll automatically route it to the best agent based on your message content.\n\n` +
      `*Commands:*\n` +
      `/agents — List all available agents\n` +
      `/use <agent> — Pin a specific agent\n` +
      `/current — Show current agent\n` +
      `/reset — Clear history & enable auto-routing\n` +
      `/stats — Show session statistics\n` +
      `/help — Show this help\n\n` +
      `*Tips:*\n` +
      `• Auto-routing works best with clear intent\n` +
      `• Use \`/use\` to stick with one agent\n` +
      `• Use \`/reset\` to start fresh`,
      { parse_mode: 'Markdown' }
    );
  });
  
  // Register commands with Telegram
  try {
    await bot.api.setMyCommands([
      { command: 'start', description: 'Welcome message' },
      { command: 'agents', description: 'List available agents' },
      { command: 'use', description: 'Switch to an agent' },
      { command: 'current', description: 'Show current agent' },
      { command: 'reset', description: 'Reset conversation' },
      { command: 'stats', description: 'Show session stats' },
      { command: 'help', description: 'Show help' }
    ]);
  } catch (err) {
    console.error('Failed to set commands:', err.message);
  }
}

/**
 * Handle incoming messages
 */
export async function handleMessage(ctx, router, agentPool, sessionManager, config) {
  if (!checkAccess(ctx, config)) return;
  
  const userId = ctx.from.id;
  const message = ctx.message.text;
  
  // Skip commands
  if (message.startsWith('/')) return;
  
  const session = sessionManager.getSession(userId);
  
  // Show typing indicator
  await ctx.replyWithChatAction('typing');
  
  try {
    // Route the message
    const routeResult = await router.route(message, {
      pinnedAgent: session.pinnedAgent,
      currentAgent: session.currentAgent,
      history: session.history
    });
    
    const agent = agentPool.getAgent(routeResult.agentId);
    if (!agent) {
      await ctx.reply('❌ No agent available. Please try again.');
      return;
    }
    
    // Check if agent changed (for handoff context)
    const previousAgent = session.currentAgent;
    const agentChanged = previousAgent && previousAgent !== routeResult.agentId;
    
    // Update current agent
    sessionManager.setCurrentAgent(userId, routeResult.agentId);
    
    // Get history for this agent
    let history = sessionManager.getHistory(userId, routeResult.agentId);
    
    // Add handoff context if switching agents
    if (agentChanged && config.session.handoffContext) {
      const handoffSummary = await agentPool.generateHandoffSummary(
        previousAgent,
        routeResult.agentId,
        sessionManager.getRecentHistory(userId, 5)
      );
      
      if (handoffSummary) {
        // Inject handoff context
        history = [
          ...history,
          { role: 'user', content: handoffSummary }
        ];
      }
    }
    
    // Process with agent
    const response = await agentPool.processMessage(
      routeResult.agentId,
      message,
      history
    );
    
    // Store in history
    sessionManager.addMessage(userId, 'user', message, routeResult.agentId);
    sessionManager.addMessage(userId, 'assistant', response.content, routeResult.agentId);
    
    // Build reply prefix
    let prefix = '';
    if (!session.pinnedAgent) {
      // Show which agent responded (only in auto-routing mode)
      prefix = `[${agent.name}] `;
    }
    if (agentChanged && !session.pinnedAgent) {
      prefix = `↪️ ${agent.name}\n\n`;
    }
    
    // Send response (chunk if needed)
    const fullResponse = prefix + response.content;
    await sendLongMessage(ctx, fullResponse);
    
  } catch (err) {
    console.error('Message handling error:', err);
    await ctx.reply(`❌ Error: ${err.message}\n\nPlease try again or use /reset.`);
  }
}

/**
 * Check user access
 */
function checkAccess(ctx, config) {
  const userId = ctx.from?.id;
  if (!userId) return false;
  
  const policy = config.telegram.dmPolicy || 'open';
  const allowFrom = config.telegram.allowFrom || [];
  
  if (policy === 'open') return true;
  if (policy === 'allowlist') {
    if (allowFrom.length === 0) return true; // Empty allowlist = open
    return allowFrom.includes(userId);
  }
  
  return false;
}

/**
 * Send a long message, chunking if necessary
 */
async function sendLongMessage(ctx, text, chunkSize = 4000) {
  if (text.length <= chunkSize) {
    await ctx.reply(text);
    return;
  }
  
  // Split by paragraphs first
  const paragraphs = text.split(/\n\n+/);
  let currentChunk = '';
  
  for (const para of paragraphs) {
    if (currentChunk.length + para.length + 2 > chunkSize) {
      if (currentChunk) {
        await ctx.reply(currentChunk.trim());
        currentChunk = '';
      }
      
      // Handle single paragraph longer than chunk size
      if (para.length > chunkSize) {
        const words = para.split(/\s+/);
        for (const word of words) {
          if (currentChunk.length + word.length + 1 > chunkSize) {
            await ctx.reply(currentChunk.trim());
            currentChunk = '';
          }
          currentChunk += (currentChunk ? ' ' : '') + word;
        }
      } else {
        currentChunk = para;
      }
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + para;
    }
  }
  
  if (currentChunk.trim()) {
    await ctx.reply(currentChunk.trim());
  }
}
