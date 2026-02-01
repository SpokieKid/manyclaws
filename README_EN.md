# 🦞 ManyClaws

**One Telegram Bot, Many AI Agents.**

A single Telegram bot entry point with multiple specialized AI agents. Messages are automatically routed to the right expert.

## Why ManyClaws?

- **One bot, many experts** — No need to add multiple bots
- **Smart routing** — Messages automatically go to the best agent
- **Self-hosted** — Your data, your control
- **Ready to use** — 4 pre-configured agents, fully customizable

---

## Quick Start (5 min deploy)

### Prerequisites

1. **Telegram Bot Token** — Create a bot via [@BotFather](https://t.me/BotFather)
2. **LLM API Key** — [Anthropic](https://console.anthropic.com/) or [OpenAI](https://platform.openai.com/)
3. **Server** — Any VPS / local machine / Docker environment

### Option 1: Direct Run

```bash
# 1. Clone
git clone https://github.com/SpokieKid/manyclaws.git
cd manyclaws

# 2. Install dependencies
npm install

# 3. Create config
cp config.example.json5 config.json5

# 4. Edit config (add your tokens)
nano config.json5

# 5. Start
npm start
```

### Option 2: Docker (Recommended)

```bash
# 1. Clone
git clone https://github.com/SpokieKid/manyclaws.git
cd manyclaws

# 2. Create config
cp config.example.json5 config.json5
nano config.json5  # Add your tokens

# 3. Start
docker-compose up -d

# View logs
docker-compose logs -f
```

### Option 3: Environment Variables

```bash
export TELEGRAM_BOT_TOKEN="your_bot_token"
export ANTHROPIC_API_KEY="your_api_key"
npm start
```

---

## Configuration

Edit `config.json5`:

```json5
{
  // Telegram settings
  telegram: {
    botToken: "123456:ABC-xxx",  // From @BotFather
    dmPolicy: "allowlist",       // "open" = anyone, "allowlist" = whitelist only
    allowFrom: [123456789]       // Allowed user IDs (check via @userinfobot)
  },

  // LLM providers
  providers: {
    anthropic: {
      apiKey: "sk-ant-xxx"
    }
    // Or use OpenAI
    // openai: { apiKey: "sk-xxx" }
  },

  // Agent list (customizable)
  agents: [
    {
      id: "coder",
      name: "🧑‍💻 Coder",
      description: "Code, debug, code review",
      model: "anthropic/claude-sonnet-4-5",
      systemPrompt: "You are a senior software engineer...",
      triggers: ["code", "bug", "function", "api"]
    },
    // ... more agents
  ]
}
```

---

## Usage

### Commands

| Command | Description |
|---------|-------------|
| `/start` | Welcome message, list agents |
| `/agents` | List all available agents |
| `/use <agent>` | Switch to specific agent (e.g., `/use coder`) |
| `/current` | Show current agent |
| `/reset` | Clear history, enable auto-routing |
| `/stats` | Show usage statistics |
| `/help` | Help message |

### Example Conversation

```
👤: Help me debug this Python code
🤖: [🧑‍💻 Coder] Let me take a look...

👤: /use writer
🤖: 📌 Switched to ✍️ Writer

👤: Write a blog intro about AI agents
🤖: [✍️ Writer] Here's an engaging opening...

👤: /reset
🤖: 🔄 Reset! Auto-routing enabled
```

### How Routing Works

1. **Keyword matching** — Message contains "code", "bug" → Coder agent
2. **LLM classification** — When keywords are ambiguous, use lightweight LLM
3. **Default fallback** — No match → Assistant agent

---

## Built-in Agents

| Agent | Description | Triggers |
|-------|-------------|----------|
| 🧑‍💻 Coder | Programming, debugging, code review | code, bug, function, api, python... |
| ✍️ Writer | Writing, editing, copywriting | write, article, blog, copy, edit... |
| 🔬 Researcher | Research, analysis, comparisons | research, analyze, compare, explain... |
| 🤖 Assistant | General help (fallback) | help, question, idea... |

---

## Custom Agents

Add to `agents` array in `config.json5`:

```json5
{
  id: "translator",           // Unique ID for /use command
  name: "🌐 Translator",      // Display name
  description: "Multi-language translation",
  model: "anthropic/claude-sonnet-4-5",
  systemPrompt: `You are a professional translator...`,
  triggers: ["translate", "翻译", "chinese", "english"]
}
```

More templates in `examples/agents/`.

---

## Advanced Configuration

### Router Mode

```json5
{
  router: {
    mode: "hybrid",  // "keyword" | "llm" | "hybrid"
    model: "anthropic/claude-haiku",  // Model for LLM routing (use cheap one)
    confidenceThreshold: 0.6
  }
}
```

### Session Settings

```json5
{
  session: {
    ttl: 86400000,       // Session expiry (ms), default 24h
    maxHistory: 50,      // Max history messages
    handoffContext: true // Include context summary when switching agents
  }
}
```

---

## Clawdbot Integration

ManyClaws can route to [Clawdbot](https://github.com/clawdbot/clawdbot) agents:

```json5
{
  integration: {
    mode: "clawdbot",
    gatewayUrl: "http://localhost:18789",
    agentMapping: {
      "coder": "main",
      "writer": "writer-agent"
    }
  }
}
```

This gives you full Clawdbot capabilities (tools, skills, sandboxing, etc.).

---

## Troubleshooting

### Bot not responding?

1. Check `dmPolicy` — if `allowlist`, ensure your User ID is in `allowFrom`
2. Verify API key is correct
3. Check logs: `docker-compose logs -f`

### Group chat support?

Current version focuses on DMs. Group support is on the roadmap.

### Supported LLMs?

- Anthropic (Claude) ✅
- OpenAI (GPT) ✅
- OpenAI-compatible APIs — configure via `providers.openai.baseURL`

---

## Roadmap

- [x] Basic multi-agent routing
- [x] Keyword + LLM hybrid routing
- [x] User commands
- [x] Docker deployment
- [ ] Group chat support
- [ ] Agent chains (multi-agent workflows)
- [ ] Web configuration UI
- [ ] More LLM providers

---

## Contributing

PRs welcome! See [CONTRIBUTING.md](CONTRIBUTING.md)

---

## License

MIT

---

**🦞 ManyClaws** — Because one claw is never enough.
