/**
 * Configuration loader for ManyClaws
 */

import fs from 'fs/promises';
import path from 'path';
import JSON5 from 'json5';

const CONFIG_PATHS = [
  './config.json5',
  './config.json',
  '~/.manyclaws/config.json5',
  '~/.manyclaws/config.json'
];

function expandHome(filepath) {
  if (filepath.startsWith('~/')) {
    return path.join(process.env.HOME || '', filepath.slice(2));
  }
  return filepath;
}

export async function loadConfig() {
  let configPath = null;
  let configData = null;
  
  // Try to find config file
  for (const p of CONFIG_PATHS) {
    const expanded = expandHome(p);
    try {
      configData = await fs.readFile(expanded, 'utf-8');
      configPath = expanded;
      break;
    } catch (e) {
      // File not found, try next
    }
  }
  
  if (!configData) {
    throw new Error(
      'Config file not found. Create config.json5 from config.example.json5'
    );
  }
  
  console.log(`📁 Loading config from: ${configPath}`);
  
  // Parse JSON5
  const config = JSON5.parse(configData);
  
  // Apply environment variable overrides
  config.telegram = config.telegram || {};
  config.telegram.botToken = config.telegram.botToken || process.env.TELEGRAM_BOT_TOKEN;
  
  config.providers = config.providers || {};
  config.providers.anthropic = config.providers.anthropic || {};
  config.providers.anthropic.apiKey = 
    config.providers.anthropic.apiKey || process.env.ANTHROPIC_API_KEY;
  
  config.providers.openai = config.providers.openai || {};
  config.providers.openai.apiKey = 
    config.providers.openai.apiKey || process.env.OPENAI_API_KEY;
  
  // Validate required fields
  if (!config.telegram.botToken) {
    throw new Error('Missing Telegram bot token. Set in config or TELEGRAM_BOT_TOKEN env.');
  }
  
  if (!config.agents || config.agents.length === 0) {
    throw new Error('No agents defined in config.');
  }
  
  // Set defaults
  config.router = config.router || {};
  config.router.mode = config.router.mode || 'hybrid';
  config.router.confidenceThreshold = config.router.confidenceThreshold || 0.6;
  
  config.session = config.session || {};
  config.session.ttl = config.session.ttl || 86400000; // 24 hours
  config.session.maxHistory = config.session.maxHistory || 50;
  config.session.handoffContext = config.session.handoffContext !== false;
  
  config.telegram.dmPolicy = config.telegram.dmPolicy || 'open';
  config.telegram.allowFrom = config.telegram.allowFrom || [];
  
  // Find default agent
  const defaultAgent = config.agents.find(a => a.isDefault);
  if (!defaultAgent) {
    // Mark first agent as default
    config.agents[0].isDefault = true;
  }
  config.router.defaultAgent = config.router.defaultAgent || 
    config.agents.find(a => a.isDefault)?.id || 
    config.agents[0]?.id;
  
  return config;
}
