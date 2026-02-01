# 🦞 ManyClaws

**One Telegram Bot, Many AI Agents.**

ManyClaws is an open-source Telegram Agent Hub built on [OpenClaw/Clawdbot](https://github.com/clawdbot/clawdbot). It provides a single bot entry point that intelligently routes messages to specialized AI agents.

## Why ManyClaws?

- **One bot, many experts** — Users add one bot, get access to multiple specialized agents
- **Smart routing** — Messages automatically go to the right agent based on intent
- **Context preservation** — Switch agents without losing conversation history
- **Self-hosted** — Your data, your agents, your rules
- **OpenClaw native** — Built on Clawdbot's multi-agent architecture

## Quick Start

### Prerequisites

- Node.js 20+
- A Telegram Bot Token (from [@BotFather](https://t.me/BotFather))
- OpenClaw/Clawdbot installed (`npm install -g clawdbot`)
- At least one LLM API key (Anthropic, OpenAI, etc.)

### Installation

```bash
# Clone the repo
git clone https://github.com/SpokieKid/manyclaws.git
cd manyclaws

# Install dependencies
npm install

# Copy and edit config
cp config.example.json5 config.json5
nano config.json5

# Start
npm start
```

### Docker (Recommended)

```bash
# Build
docker build -t manyclaws .

# Run
docker run -d \
  -v ~/.manyclaws:/root/.manyclaws \
  -e TELEGRAM_BOT_TOKEN=your_token \
  -e ANTHROPIC_API_KEY=your_key \
  manyclaws
```

## Configuration

ManyClaws uses a simple JSON5 config:

```json5
{
  // Telegram bot token
  telegram: {
    botToken: "YOUR_BOT_TOKEN"
  },

  // Define your agents
  agents: [
    {
      id: "coder",
      name: "🧑‍💻 Coder",
      description: "Code review, debugging, writing code",
      model: "anthropic/claude-sonnet-4-5",
      systemPrompt: "You are a senior software engineer...",
      triggers: ["code", "debug", "programming", "bug", "function"]
    },
    {
      id: "writer",
      name: "✍️ Writer", 
      description: "Writing, editing, copywriting",
      model: "anthropic/claude-sonnet-4-5",
      systemPrompt: "You are a professional writer...",
      triggers: ["write", "edit", "article", "blog", "copy"]
    },
    {
      id: "researcher",
      name: "🔬 Researcher",
      description: "Research, analysis, fact-checking",
      model: "anthropic/claude-opus-4-5",
      systemPrompt: "You are a research analyst...",
      triggers: ["research", "analyze", "find", "compare"]
    }
  ],

  // Router settings
  router: {
    // "keyword" | "llm" | "hybrid"
    mode: "hybrid",
    // Model for LLM-based routing (lightweight recommended)
    model: "anthropic/claude-haiku",
    // Default agent if routing fails
    defaultAgent: "coder"
  }
}
```

## Usage

### For Users

Once the bot is running, users can:

```
/start          - Welcome message and agent list
/agents         - List available agents
/use <agent>    - Switch to a specific agent
/current        - Show current agent
/reset          - Clear conversation and reset to auto-routing
/help           - Show help
```

Or just send a message — ManyClaws will automatically route it to the right agent.

### Example Conversation

```
User: How do I fix this Python error?
Bot: [🧑‍💻 Coder] Let me help you debug that...

User: /use writer
Bot: Switched to ✍️ Writer

User: Write me a blog intro about AI agents
Bot: [✍️ Writer] Here's a compelling introduction...

User: /reset
Bot: Reset to auto-routing mode.
```

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Telegram Bot API                    │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│                   ManyClaws                          │
│  ┌─────────────────────────────────────────────┐    │
│  │              Router Layer                    │    │
│  │   • Keyword matching                         │    │
│  │   • LLM intent classification               │    │
│  │   • User preference (pinned agent)          │    │
│  └─────────────────────┬───────────────────────┘    │
│                        │                             │
│  ┌─────────────────────▼───────────────────────┐    │
│  │              Agent Pool                      │    │
│  │   ┌─────────┐ ┌─────────┐ ┌─────────┐       │    │
│  │   │ Coder   │ │ Writer  │ │Research │ ...   │    │
│  │   └─────────┘ └─────────┘ └─────────┘       │    │
│  └─────────────────────────────────────────────┘    │
│                                                      │
│  ┌─────────────────────────────────────────────┐    │
│  │           Session Manager                    │    │
│  │   • Per-user conversation history           │    │
│  │   • Agent preference memory                 │    │
│  │   • Context handoff between agents          │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│              LLM Providers                           │
│   Anthropic / OpenAI / OpenRouter / Local / ...     │
└─────────────────────────────────────────────────────┘
```

## Integration with Clawdbot

ManyClaws can run standalone or integrate with an existing Clawdbot setup:

### Standalone Mode (Default)

ManyClaws manages its own Telegram connection and agent sessions.

### Clawdbot Integration Mode

Use ManyClaws as a routing layer in front of Clawdbot agents:

```json5
{
  integration: {
    mode: "clawdbot",
    gatewayUrl: "http://localhost:18789",
    // Map ManyClaws agents to Clawdbot agent IDs
    agentMapping: {
      "coder": "main",
      "writer": "writer-agent",
      "researcher": "research-agent"
    }
  }
}
```

## Advanced Configuration

### Custom Router

Implement your own routing logic:

```javascript
// routers/custom.js
export default async function customRouter(message, agents, context) {
  // Your logic here
  // Return agent ID or null for default
  if (message.includes('urgent')) {
    return 'priority-agent';
  }
  return null;
}
```

```json5
{
  router: {
    mode: "custom",
    customRouter: "./routers/custom.js"
  }
}
```

### Agent Chains

Route complex tasks through multiple agents:

```json5
{
  chains: {
    "code-review": {
      steps: [
        { agent: "coder", task: "Review code for bugs" },
        { agent: "security", task: "Check for vulnerabilities" },
        { agent: "writer", task: "Summarize findings" }
      ]
    }
  }
}
```

Trigger with `/chain code-review <your code>`.

### Per-User Agent Access

Restrict which agents users can access:

```json5
{
  access: {
    defaultAgents: ["coder", "writer"],
    userOverrides: {
      "123456789": ["coder", "writer", "researcher", "admin"]
    }
  }
}
```

## Roadmap

- [x] Basic multi-agent routing
- [x] Keyword-based routing
- [x] LLM-based intent classification
- [x] User agent preferences
- [ ] Agent chains (sequential multi-agent workflows)
- [ ] Shared context mode (agents see each other's responses)
- [ ] Web dashboard for configuration
- [ ] Agent marketplace / community templates
- [ ] Discord support
- [ ] WhatsApp support (via Clawdbot)

## Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT License. See [LICENSE](LICENSE).

## Credits

Built on [OpenClaw/Clawdbot](https://github.com/clawdbot/clawdbot).

---

**🦞 ManyClaws** — Because one claw is never enough.
