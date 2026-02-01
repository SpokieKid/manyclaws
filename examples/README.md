# ManyClaws Examples

## Agent Templates

Ready-to-use agent configurations. Copy any of these into your `config.json5` agents array.

| Agent | Description |
|-------|-------------|
| [translator.json5](agents/translator.json5) | Multi-language translation with cultural context |
| [crypto-analyst.json5](agents/crypto-analyst.json5) | Cryptocurrency and DeFi analysis |
| [travel-planner.json5](agents/travel-planner.json5) | Trip planning and local recommendations |

## Creating Your Own Agent

An agent needs:

```json5
{
  id: "unique-id",           // Used in /use command
  name: "🎯 Display Name",   // Shown to users
  description: "What it does", // For agent list
  model: "anthropic/claude-sonnet-4-5",  // LLM to use
  systemPrompt: "...",       // Agent's personality/instructions
  triggers: ["word1", "word2"],  // Keywords for auto-routing
  isDefault: false           // Set true for fallback agent
}
```

## Tips

1. **Be specific** in systemPrompt — the more context, the better
2. **Choose triggers** that are unique to this agent's domain
3. **Test routing** by sending messages that should hit different agents
4. **Use examples** in systemPrompt to guide the agent's style

## Share Your Agents!

Made a useful agent? Submit a PR to add it here!
