# Contributing to ManyClaws

Thanks for your interest in contributing! 🦞

## Ways to Contribute

### 1. Report Bugs
- Open an issue with a clear description
- Include steps to reproduce
- Share relevant logs (sanitize sensitive info)

### 2. Suggest Features
- Open an issue with the "feature request" label
- Describe the use case
- Include examples if possible

### 3. Submit Code

#### Setup
```bash
git clone https://github.com/SpokieKid/manyclaws.git
cd manyclaws
npm install
cp config.example.json5 config.json5
# Edit config.json5 with your tokens
npm run dev
```

#### Guidelines
- Keep PRs focused on one thing
- Add tests for new features
- Follow existing code style
- Update docs if needed

#### Pull Request Process
1. Fork the repo
2. Create a feature branch (`git checkout -b feature/cool-thing`)
3. Make your changes
4. Run tests (`npm test`)
5. Commit with a clear message
6. Push and open a PR

### 4. Add Agent Templates
Share useful agent configurations! Add them to `examples/agents/`:

```json5
{
  id: "translator",
  name: "🌐 Translator",
  description: "Translate between languages",
  model: "anthropic/claude-sonnet-4-5",
  systemPrompt: "You are a professional translator...",
  triggers: ["translate", "translation", "中文", "english", "spanish"]
}
```

### 5. Improve Documentation
- Fix typos
- Add examples
- Clarify confusing sections
- Translate to other languages

## Code of Conduct

Be kind. Be respectful. We're all here to build cool stuff.

## Questions?

Open an issue or start a discussion!
