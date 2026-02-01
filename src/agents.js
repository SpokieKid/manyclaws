/**
 * Agent Pool - Manages agent instances and message handling
 */

import Anthropic from 'anthropic';
import OpenAI from 'openai';

export class AgentPool {
  constructor(agentsConfig, providers) {
    this.agents = new Map();
    this.providers = providers;
    this.llmClients = {};
    
    // Initialize LLM clients
    this.initClients();
    
    // Register agents
    for (const agentConfig of agentsConfig) {
      this.agents.set(agentConfig.id, {
        ...agentConfig,
        client: this.getClientForModel(agentConfig.model)
      });
    }
  }
  
  initClients() {
    if (this.providers.anthropic?.apiKey || process.env.ANTHROPIC_API_KEY) {
      this.llmClients.anthropic = new Anthropic({
        apiKey: this.providers.anthropic?.apiKey || process.env.ANTHROPIC_API_KEY
      });
    }
    
    if (this.providers.openai?.apiKey || process.env.OPENAI_API_KEY) {
      this.llmClients.openai = new OpenAI({
        apiKey: this.providers.openai?.apiKey || process.env.OPENAI_API_KEY
      });
    }
  }
  
  getClientForModel(model) {
    const [provider] = (model || 'anthropic/claude-sonnet-4-5').split('/');
    return this.llmClients[provider] || this.llmClients.anthropic || this.llmClients.openai;
  }
  
  /**
   * Get agent by ID
   */
  getAgent(agentId) {
    return this.agents.get(agentId);
  }
  
  /**
   * List all agents
   */
  listAgents() {
    return Array.from(this.agents.values());
  }
  
  /**
   * Process a message with a specific agent
   */
  async processMessage(agentId, message, history = []) {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent not found: ${agentId}`);
    }
    
    const client = agent.client;
    if (!client) {
      throw new Error(`No LLM client available for agent: ${agentId}`);
    }
    
    const model = agent.model || 'anthropic/claude-sonnet-4-5';
    const [provider, modelName] = model.split('/');
    
    // Build messages
    const messages = [
      ...history.map(h => ({
        role: h.role,
        content: h.content
      })),
      { role: 'user', content: message }
    ];
    
    try {
      if (provider === 'anthropic') {
        const response = await client.messages.create({
          model: modelName || 'claude-sonnet-4-5-20250514',
          max_tokens: 4096,
          system: agent.systemPrompt || '',
          messages
        });
        
        return {
          content: response.content[0].text,
          usage: {
            inputTokens: response.usage?.input_tokens,
            outputTokens: response.usage?.output_tokens
          }
        };
      } else if (provider === 'openai') {
        const messagesWithSystem = agent.systemPrompt
          ? [{ role: 'system', content: agent.systemPrompt }, ...messages]
          : messages;
        
        const response = await client.chat.completions.create({
          model: modelName || 'gpt-4o',
          max_tokens: 4096,
          messages: messagesWithSystem
        });
        
        return {
          content: response.choices[0].message.content,
          usage: {
            inputTokens: response.usage?.prompt_tokens,
            outputTokens: response.usage?.completion_tokens
          }
        };
      }
      
      throw new Error(`Unsupported provider: ${provider}`);
    } catch (err) {
      console.error(`Agent ${agentId} error:`, err.message);
      throw err;
    }
  }
  
  /**
   * Generate a context handoff summary
   */
  async generateHandoffSummary(fromAgentId, toAgentId, history) {
    if (history.length === 0) return null;
    
    const fromAgent = this.agents.get(fromAgentId);
    const toAgent = this.agents.get(toAgentId);
    
    if (!fromAgent || !toAgent) return null;
    
    // Use a simple summary for now
    const recentHistory = history.slice(-5);
    const summary = recentHistory
      .map(h => `${h.role}: ${h.content.slice(0, 200)}${h.content.length > 200 ? '...' : ''}`)
      .join('\n');
    
    return `[Context handoff from ${fromAgent.name} to ${toAgent.name}]\nRecent conversation:\n${summary}`;
  }
}
