/**
 * Session Manager - Manages user sessions and conversation history
 */

export class SessionManager {
  constructor(config) {
    this.config = config;
    this.sessions = new Map();
    
    // Cleanup old sessions periodically
    setInterval(() => this.cleanup(), 60 * 60 * 1000); // Every hour
  }
  
  /**
   * Get or create session for a user
   */
  getSession(userId) {
    if (!this.sessions.has(userId)) {
      this.sessions.set(userId, {
        userId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        currentAgent: null,
        pinnedAgent: null,
        history: [],
        agentHistories: new Map() // Per-agent history
      });
    }
    
    const session = this.sessions.get(userId);
    session.updatedAt = Date.now();
    return session;
  }
  
  /**
   * Set the current agent for a user
   */
  setCurrentAgent(userId, agentId) {
    const session = this.getSession(userId);
    const previousAgent = session.currentAgent;
    session.currentAgent = agentId;
    return previousAgent;
  }
  
  /**
   * Pin an agent (disables auto-routing)
   */
  pinAgent(userId, agentId) {
    const session = this.getSession(userId);
    session.pinnedAgent = agentId;
    session.currentAgent = agentId;
  }
  
  /**
   * Unpin agent (re-enable auto-routing)
   */
  unpinAgent(userId) {
    const session = this.getSession(userId);
    session.pinnedAgent = null;
  }
  
  /**
   * Check if agent is pinned
   */
  isPinned(userId) {
    const session = this.getSession(userId);
    return session.pinnedAgent !== null;
  }
  
  /**
   * Add a message to history
   */
  addMessage(userId, role, content, agentId = null) {
    const session = this.getSession(userId);
    
    const message = {
      role,
      content,
      agentId,
      timestamp: Date.now()
    };
    
    // Add to main history
    session.history.push(message);
    
    // Keep history size bounded
    if (session.history.length > this.config.maxHistory * 2) {
      session.history = session.history.slice(-this.config.maxHistory);
    }
    
    // Add to per-agent history
    if (agentId) {
      if (!session.agentHistories.has(agentId)) {
        session.agentHistories.set(agentId, []);
      }
      const agentHistory = session.agentHistories.get(agentId);
      agentHistory.push(message);
      
      // Keep agent history bounded
      if (agentHistory.length > this.config.maxHistory) {
        session.agentHistories.set(
          agentId,
          agentHistory.slice(-this.config.maxHistory)
        );
      }
    }
  }
  
  /**
   * Get conversation history for an agent
   */
  getHistory(userId, agentId = null) {
    const session = this.getSession(userId);
    
    if (agentId && session.agentHistories.has(agentId)) {
      return session.agentHistories.get(agentId);
    }
    
    return session.history;
  }
  
  /**
   * Get recent history (for handoff context)
   */
  getRecentHistory(userId, limit = 5) {
    const session = this.getSession(userId);
    return session.history.slice(-limit);
  }
  
  /**
   * Reset a user's session
   */
  resetSession(userId) {
    const session = this.getSession(userId);
    session.history = [];
    session.agentHistories = new Map();
    session.currentAgent = null;
    session.pinnedAgent = null;
    return session;
  }
  
  /**
   * Get session stats
   */
  getStats(userId) {
    const session = this.getSession(userId);
    return {
      messagesCount: session.history.length,
      currentAgent: session.currentAgent,
      pinnedAgent: session.pinnedAgent,
      sessionAge: Date.now() - session.createdAt,
      agentUsage: Object.fromEntries(
        Array.from(session.agentHistories.entries()).map(([id, h]) => [id, h.length])
      )
    };
  }
  
  /**
   * Cleanup expired sessions
   */
  cleanup() {
    const now = Date.now();
    const ttl = this.config.ttl || 86400000;
    
    for (const [userId, session] of this.sessions) {
      if (now - session.updatedAt > ttl) {
        this.sessions.delete(userId);
      }
    }
  }
}
