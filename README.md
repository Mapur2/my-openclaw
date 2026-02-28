<!-- Automatically generated README for myclaw -->
# myclaw

`myclaw` is a lightweight Express-powered wrapper around a Groq/LLM-powered agent. It accepts inbound user prompts via a `/message` endpoint, routes them through shared session history, and learns to execute shell commands through a `GoqWrapper` that streams responses from Groq's `llama-3.3-70b-versatile` model.

## Features
- Maintains session history on disk (`/sessions`) so prompts can pick up from earlier conversations.
- Streams agent responses through the `GoqWrapper` (in `ai-module`) with a custom system prompt that drives tool usage.
- Exposes a single HTTP API that accepts free-form user messages and optionally reuses an existing session ID.
- Allows the agent to run shell commands (via `utils/systemTools.js`) and feed the output back into the conversation.

## Prerequisites
1. Node.js 20.x or later (ES modules are required).
2. A Groq API key with access to the `llama-3.3-70b-versatile` model.

## Environment
- Copy `.env.example` (or create `.env`) and set `API_KEY` to your Groq API key.
- Optionally set `PORT` to override the default `8000` used by `index.js`.

## Setup
```bash
npm install
```

## Running
```bash
node index.js
```

The server listens by default on `http://localhost:8000` and logs the startup port to the console.

## API
- **POST** `/message?id=<sessionId>`
  - Request body: `{ "message": "Your prompt here" }`
  - Response: JSON containing the agent `messages`, `sessionId`, and the assistant's most recent `answer` text.
  - If you omit `id`, a new session is created and stored as `sessions/session-<uuid>.json`.

## Sessions
- Sessions live inside the `sessions/` directory. `initSession` creates the file and seeds it with metadata, and `updateSession` rewrites it after every turn.

## Notes
- The agent is configured to call `executeCommand` (from `utils/systemTools.js`) whenever the Groq response declares a `tool_call` type. Those executions happen locally and return JSON-wrapped `stdout`/`stderr` data.
- Review `agents.js` and `ai-module/GoqWrapper.js` to adjust the system prompt, model, or streaming behavior.

## Next steps
1. Add more commands to `tools` if you want the assistant to perform additional helper operations.
2. Create a wrapper script or `npm` start script if you need more production-friendly startup behavior.
