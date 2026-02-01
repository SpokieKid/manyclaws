#!/usr/bin/env node

/**
 * ManyClaws - One Telegram Bot, Many AI Agents
 * 
 * An open-source Agent Hub built on OpenClaw/Clawdbot
 */

import { Bot } from 'grammy';
import { loadConfig } from './config.js';
import { Router } from './router.js';
import { AgentPool } from './agents.js';
import { SessionManager } from './session.js';
import { setupCommands, handleMessage } from './telegram.js';

async function main() {
  console.log('🦞 ManyClaws starting...');
  
  // Load configuration
  const config = await loadConfig();
  console.log(`📋 Loaded ${config.agents.length} agents`);
  
  // Initialize components
  const sessionManager = new SessionManager(config.session);
  const agentPool = new AgentPool(config.agents, config.providers);
  const router = new Router(config.router, config.agents, config.providers);
  
  // Create Telegram bot
  const bot = new Bot(config.telegram.botToken);
  
  // Setup commands
  await setupCommands(bot, agentPool, sessionManager, config);
  
  // Handle messages
  bot.on('message:text', async (ctx) => {
    await handleMessage(ctx, router, agentPool, sessionManager, config);
  });
  
  // Error handling
  bot.catch((err) => {
    console.error('❌ Bot error:', err);
  });
  
  // Start bot
  console.log('🚀 Starting Telegram bot...');
  await bot.start({
    onStart: (botInfo) => {
      console.log(`✅ Bot started: @${botInfo.username}`);
      console.log(`📱 Available agents: ${config.agents.map(a => a.name).join(', ')}`);
    }
  });
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down ManyClaws...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down ManyClaws...');
  process.exit(0);
});

// Run
main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
