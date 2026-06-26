# AI Knowledge Assistant

A personal knowledge base with a Claude-powered AI chat that has full context of your notes. Write notes, tag them with AI, search across them with TF-IDF ranking, and ask the AI questions that synthesize everything you've written.

![React](https://img.shields.io/badge/React-18-blue?logo=react)
![Claude](https://img.shields.io/badge/Claude-claude--sonnet--4--6-purple)

---

## Features

- **AI chat with note context** — every conversation includes your full knowledge base as context, so Claude can answer questions, find connections, and synthesize ideas across all your notes
- **Streaming responses** — token-by-token streaming via the Anthropic API so answers appear instantly
- **Note editor** — clean distraction-free editor with word count and Cmd+S to save
- **AI auto-tagging** — one click generates 3–5 relevant tags for any note using Claude
- **TF-IDF search** — keyword search ranked by term frequency × inverse document frequency, with title and tag bonuses
- **Save AI responses as notes** — any chat response can be saved directly to your knowledge base
- **localStorage persistence** — all notes stored locally in the browser, nothing sent to a server
- **No backend required** — pure frontend, calls the Anthropic API directly

---

## Getting Started

### 1. Get an Anthropic API key

Sign up at [console.anthropic.com](https://console.anthropic.com) and create an API key.

### 2. Run the app

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:3000`, paste your API key when prompted, and start writing.

---

## How it works

### Chat with context
Every message sent to Claude includes a formatted dump of all your notes as a system prompt. This means you can ask things like "what are the connections between my notes on X and Y?" and get a genuinely informed answer.

### TF-IDF search
```
score = Σ tf(term, note) × idf(term, corpus)

tf  = term count in note / total terms in note
idf = log(total notes / notes containing term)
```
Rare terms that appear in a specific note score higher than common words that appear everywhere.

### AI tagging
Sends the first 1,000 characters of a note to Claude with a prompt to return only comma-separated tags — fast and cheap (uses `max_tokens: 512`).

---

## Project structure

```
frontend/
└── src/
    ├── App.js          # Root layout, note grid, API key modal
    ├── Chat.js         # Streaming chat UI
    ├── Sidebar.js      # Navigation and note list
    ├── NoteEditor.js   # Note creation and editing
    ├── claude.js       # Anthropic API: streaming + one-shot
    ├── storage.js      # localStorage wrapper
    └── search.js       # TF-IDF search engine
```

---

## GitHub description

```
Personal AI knowledge assistant — write notes, search them with TF-IDF ranking,
and chat with Claude using your entire knowledge base as context. AI auto-tagging,
streaming responses, save chat replies as notes. Pure React frontend, no backend,
localStorage persistence.
```

---

## License

MIT
