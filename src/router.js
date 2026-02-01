/**
 * Message Router - Routes messages to the appropriate agent
 */

import Anthropic from 'anthropic';
import OpenAI from 'openai';

export class Router {
  constructor(routerConfig, agents, providers) {
    this.config = routerConfig;
    this.agents = agents;
    this.providers = providers;
    
    // Build keyword index for fast matching
    this.keywordIndex = new Map();
    for (const agent of agents) {
      if (agent.triggers) {
        for (const trigger of agent.triggers) {
          const lower = trigger.toLowerCase();
          if (!this.keywordIndex.has(lower)) {
            this.keywordIndex.set(lower, []);
          }
          this.keywordIndex.get(lower).push(agent.id);
        }
      }
    }
    
    // Initialize LLM client for smart routing
    this.llmClient = this.initLLMClient();
  }
  
  initLLMClient() {
    const model = this.config.model || 'anthropic/claude-haiku';
    const [provider] = model.split('/');
    
    if (provider === 'anthropic' && this.providers.anthropic?.apiKey) {
      return new Anthropic({ apiKey: this.providers.anthropic.apiKey });
    } else if (provider === 'openai' && this.providers.openai?.apiKey) {
      return new OpenAI({ apiKey: this.providers.openai.apiKey });
    }
    
    // Fallback: try anthropic with env
    if (process.env.ANTHROPIC_API_KEY) {
      return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    }
    
    return null;
  }
  
  /**
   * Route a message to an agent
   * @param {string} message - The user's message
   * @param {object} context - Session context (user preferences, history, etc)
   * @returns {Promise<{agentId: string, confidence: number, method: string}>}
   */
  async route(message, context = {}) {
    // If user has pinned an agent, use it
    if (context.pinnedAgent) {
      return {
        agentId: context.pinnedAgent,
        confidence: 1.0,
        method: 'pinned'
      };
    }
    
    const mode = this.config.mode || 'hybrid';
    
    if (mode === 'keyword') {
      return this.routeByKeyword(message);
    } else if (mode === 'llm') {
      return await this.routeByLLM(message);
    } else {
      // hybrid: try keyword first, fallback to LLM
      const keywordResult = this.routeByKeyword(message);
      if (keywordResult.confidence >= 0.7) {
        return keywordResult;
      }
      
      // Try LLM routing
      if (this.llmClient) {
        const llmResult = await this.routeByLLM(message);
        if (llmResult.confidence >= this.config.confidenceThreshold) {
          return llmResult;
        }
      }
      
      // Fallback to default
      return {
        agentId: this.config.defaultAgent,
        confidence: 0.5,
        method: 'default'
      };
    }
  }
  
  /**
   * Route by keyword matching
   */
  routeByKeyword(message) {
    const words = message.toLowerCase().split(/\s+/);
    const scores = new Map();
    
    for (const word of words) {
      // Check exact match
      if (this.keywordIndex.has(word)) {
        for (const agentId of this.keywordIndex.get(word)) {
          scores.set(agentId, (scores.get(agentId) || 0) + 1);
        }
      }
      
      // Check partial match (word contains keyword)
      for (const [keyword, agentIds] of this.keywordIndex) {
        if (word.includes(keyword) || keyword.includes(word)) {
          for (const agentId of agentIds) {
            scores.set(agentId, (scores.get(agentId) || 0) + 0.5);
          }
        }
      }
    }
    
    // Find best match
    let bestAgent = this.config.defaultAgent;
    let bestScore = 0;
    
    for (const [agentId, score] of scores) {
      if (score > bestScore) {
        bestScore = score;
        bestAgent = agentId;
      }
    }
    
    // Normalize confidence
    const confidence = Math.min(bestScore / 3, 1.0);
    
    return {
      agentId: bestAgent,
      confidence,
      method: 'keyword'
    };
  }
  
  /**
   * Route by LLM classification
   */
  async routeByLLM(message) {
    if (!this.llmClient) {
      return {
        agentId: this.config.defaultAgent,
        confidence: 0.5,
        method: 'default'
      };
    }
    
    // Build agent descriptions for the classifier
    const agentDescriptions = this.agents.map(a => 
      `- ${a.id}: ${a.description}`
    ).join('\n');
    
    const classificationPrompt = `You are a message router. Given a user message, classify which agent should handle it.

Available agents:
${agentDescriptions}

User message: "${message}"

Respond with ONLY a JSON object in this exact format:
{"agent": "<agent_id>", "confidence": <0.0-1.0>}

Choose the most appropriate agent. Set confidence based on how clear the match is.`;

    try {
      const model = this.config.model || 'anthropic/claude-haiku';
      const [provider, modelName] = model.split('/');
      
      let response;
      
      if (provider === 'anthropic') {
        const result = await this.llmClient.messages.create({
          model: modelName || 'claude-3-haiku-20240307',
          max_tokens: 100,
          messages: [{ role: 'user', content: classificationPrompt }]
        });
        response = result.content[0].text;
      } else if (provider === 'openai') {
        const result = await this.llmClient.chat.completions.create({
          model: modelName || 'gpt-4o-mini',
          max_tokens: 100,
          messages: [{ role: 'user', content: classificationPrompt }]
        });
        response = result.choices[0].message.content;
      }
      
      // Parse response
      const jsonMatch = response.match(/\{[^}]+\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        // Validate agent exists
        const validAgent = this.agents.find(a => a.id === parsed.agent);
        if (validAgent) {
          return {
            agentId: parsed.agent,
            confidence: Math.max(0, Math.min(1, parsed.confidence || 0.7)),
            method: 'llm'
          };
        }
      }
    } catch (err) {
      console.error('LLM routing error:', err.message);
    }
    
    // Fallback
    return {
      agentId: this.config.defaultAgent,
      confidence: 0.5,
      method: 'default'
    };
  }
  
  /**
   * Get agent by ID
   */
  getAgent(agentId) {
    return this.agents.find(a => a.id === agentId);
  }
  
  /**
   * Get default agent
   */
  getDefaultAgent() {
    return this.agents.find(a => a.isDefault) || this.agents[0];
  }
}
