# 🦞 ManyClaws

**One Telegram Bot, Many AI Agents.**

一个 Telegram Bot 入口，背后多个专业 AI Agent。发消息自动路由到合适的专家。

## 为什么用 ManyClaws？

- **一个 Bot，多个专家** — 不用加一堆 bot，一个入口搞定
- **智能路由** — 发消息自动分配给最合适的 agent
- **自己部署** — 数据在你手里，完全可控
- **开箱即用** — 预置 4 个常用 agent，也可以自定义

---

## 快速开始 (5 分钟部署)

### 准备工作

1. **Telegram Bot Token** — 找 [@BotFather](https://t.me/BotFather) 创建 bot，拿到 token
2. **LLM API Key** — [Anthropic](https://console.anthropic.com/) 或 [OpenAI](https://platform.openai.com/)
3. **服务器** — 任意 VPS / 本地电脑 / Docker 环境

### 方式一：直接运行

```bash
# 1. 克隆项目
git clone https://github.com/SpokieKid/manyclaws.git
cd manyclaws

# 2. 安装依赖
npm install

# 3. 创建配置文件
cp config.example.json5 config.json5

# 4. 编辑配置 (填入你的 token 和 API key)
nano config.json5

# 5. 启动
npm start
```

### 方式二：Docker (推荐)

```bash
# 1. 克隆项目
git clone https://github.com/SpokieKid/manyclaws.git
cd manyclaws

# 2. 创建配置
cp config.example.json5 config.json5
nano config.json5  # 填入 token 和 API key

# 3. 启动
docker-compose up -d

# 查看日志
docker-compose logs -f
```

### 方式三：环境变量

不想写配置文件？用环境变量：

```bash
export TELEGRAM_BOT_TOKEN="your_bot_token"
export ANTHROPIC_API_KEY="your_api_key"
npm start
```

---

## 配置说明

编辑 `config.json5`：

```json5
{
  // Telegram 设置
  telegram: {
    botToken: "123456:ABC-xxx",  // 从 @BotFather 获取
    dmPolicy: "allowlist",       // "open" = 所有人可用, "allowlist" = 白名单
    allowFrom: [123456789]       // 允许的用户 ID (用 @userinfobot 查)
  },

  // LLM 提供商
  providers: {
    anthropic: {
      apiKey: "sk-ant-xxx"
    }
    // 或者用 OpenAI
    // openai: { apiKey: "sk-xxx" }
  },

  // Agent 列表 (可以自定义)
  agents: [
    {
      id: "coder",
      name: "🧑‍💻 Coder",
      description: "写代码、debug、代码审查",
      model: "anthropic/claude-sonnet-4-5",
      systemPrompt: "You are a senior software engineer...",
      triggers: ["code", "bug", "function", "api"]
    },
    // ... 更多 agent
  ]
}
```

### 获取你的 Telegram User ID

1. 在 Telegram 搜索 `@userinfobot`
2. 发送任意消息
3. 它会返回你的 User ID

---

## 使用方法

### 用户命令

| 命令 | 说明 |
|------|------|
| `/start` | 欢迎消息，查看可用 agent |
| `/agents` | 列出所有 agent |
| `/use <agent>` | 切换到指定 agent（如 `/use coder`）|
| `/current` | 查看当前使用的 agent |
| `/reset` | 清空对话，恢复自动路由 |
| `/stats` | 查看使用统计 |
| `/help` | 帮助信息 |

### 使用示例

```
👤: 帮我 debug 这段 Python 代码
🤖: [🧑‍💻 Coder] 我来看看这个问题...

👤: /use writer
🤖: 📌 已切换到 ✍️ Writer

👤: 帮我写一篇关于 AI Agent 的博客开头
🤖: [✍️ Writer] 这是一个引人入胜的开头...

👤: /reset
🤖: 🔄 已重置！自动路由已启用
```

### 自动路由原理

1. **关键词匹配** — 消息包含 "code"、"bug" 等词 → Coder agent
2. **LLM 分类** — 关键词不确定时，用轻量 LLM 判断意图
3. **默认兜底** — 都不匹配就用 Assistant agent

---

## 预置 Agent

| Agent | 说明 | 触发词 |
|-------|------|--------|
| 🧑‍💻 Coder | 编程、debug、代码审查 | code, bug, function, api, python... |
| ✍️ Writer | 写作、编辑、文案 | write, article, blog, copy, edit... |
| 🔬 Researcher | 研究、分析、对比 | research, analyze, compare, explain... |
| 🤖 Assistant | 通用助手（兜底） | help, question, idea... |

---

## 自定义 Agent

在 `config.json5` 的 `agents` 数组里添加：

```json5
{
  id: "translator",           // 唯一 ID，用于 /use 命令
  name: "🌐 Translator",      // 显示名称
  description: "多语言翻译",   // 简短描述
  model: "anthropic/claude-sonnet-4-5",
  systemPrompt: `你是一个专业翻译...`,  // 详细指令
  triggers: ["translate", "翻译", "中文", "english"]  // 触发词
}
```

更多模板见 `examples/agents/` 目录。

---

## 进阶配置

### 路由模式

```json5
{
  router: {
    mode: "hybrid",  // "keyword" | "llm" | "hybrid"
    model: "anthropic/claude-haiku",  // LLM 路由用的模型（选便宜的）
    confidenceThreshold: 0.6  // LLM 置信度阈值
  }
}
```

### 会话设置

```json5
{
  session: {
    ttl: 86400000,      // 会话过期时间（毫秒），默认 24 小时
    maxHistory: 50,      // 最大历史消息数
    handoffContext: true // 切换 agent 时带上下文摘要
  }
}
```

---

## 与 Clawdbot 集成

ManyClaws 可以作为 [Clawdbot](https://github.com/clawdbot/clawdbot) 的路由前端：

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

这样消息会路由到 Clawdbot 的对应 agent，享受完整的 Clawdbot 能力（工具、技能、沙箱等）。

---

## 常见问题

### Bot 不回复？

1. 检查 `dmPolicy` 设置 — 如果是 `allowlist`，确保你的 User ID 在 `allowFrom` 里
2. 检查 API Key 是否正确
3. 看日志：`docker-compose logs -f` 或终端输出

### 如何支持群聊？

当前版本专注 DM。群聊支持在 roadmap 里。

### 支持哪些 LLM？

- Anthropic (Claude) ✅
- OpenAI (GPT) ✅
- 其他 OpenAI 兼容 API — 可以通过 `providers.openai.baseURL` 配置

---

## Roadmap

- [x] 基础多 agent 路由
- [x] 关键词 + LLM 混合路由
- [x] 用户命令
- [x] Docker 部署
- [ ] 群聊支持
- [ ] Agent 链（多 agent 串联工作流）
- [ ] Web 配置界面
- [ ] 更多 LLM 提供商

---

## 贡献

欢迎 PR！详见 [CONTRIBUTING.md](CONTRIBUTING.md)

---

## License

MIT

---

**🦞 ManyClaws** — Because one claw is never enough.
