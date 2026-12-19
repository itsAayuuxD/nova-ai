# NOVA AI

An independent, full-stack AI assistant with its own identity, modern interface, and progressive streaming responses powered by **Google's Gemini API** (`@google/genai`).

## Features

- **Real Gemini Intelligence**: Powered server-side by Google's official `@google/genai` JavaScript SDK with progressive Server-Sent Events (SSE) streaming.
- **Multi-Turn Conversation Context**: Maintains full conversation history across turns and persists chats locally in your browser (`localStorage`), with sidebar history, search/switching, and clear-chat controls.
- **Multimodal Image Understanding**: Drag-and-drop, paste, or upload PNG, JPEG, WebP, or GIF images alongside your prompt for visual analysis.
- **Voice Input**: Built-in microphone dictation using the browser's Web Speech API (`SpeechRecognition`) where supported.
- **Rich Formatting & Code Blocks**: Clean Markdown rendering with syntax-highlighted code blocks, one-click **Copy code** and **Copy response** buttons, multiline input (`Enter` to send, `Shift + Enter` for a new line), and stop-generation control.
- **Light & Dark Themes**: Refined purple, blue, and pink accent palette with glassmorphic surfaces, smooth micro-animations, and responsive mobile-first layout.
- **Security-First Architecture**: API keys stay strictly on the Node.js backend, paired with `helmet` security headers, `express-rate-limit` abuse protection, and strict input/image validation.

---

## Project Structure

```text
nova-ai/
├── public/
│   ├── index.html      # Semantic UI layout, SVG branding, settings modal
│   ├── style.css       # Modern Option C light/dark themes & responsive layout
│   └── script.js       # Streaming client, Markdown/code renderer, history & voice
├── tests/
│   └── validate.mjs    # Automated validation & unit tests
├── server.js           # Express server, security middleware & @google/genai SSE API
├── package.json        # Dependencies and scripts
├── .env.example        # Environment variable template
├── .gitignore          # Excludes .env and node_modules
└── README.md           # Setup and usage documentation
```

---

## Getting a Gemini API Key (Google AI Studio)

1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and sign in with your Google account.
2. Click **Create API key** (or select an existing Google Cloud project and generate a key).
3. Copy the generated API key and keep it private—never share it publicly or place it in frontend code.

---

## Installation & Running Locally

### Prerequisites

- [Node.js](https://nodejs.org/) **v18.0.0 or higher** (includes `npm`)

### Setup Steps

1. **Extract or navigate to the project folder:**
   ```bash
   cd nova-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure your environment:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
   Open `.env` and replace `your_gemini_api_key_here` with your real Google AI Studio key:
   ```env
   GEMINI_API_KEY=AIzaSy...your_actual_key...
   GEMINI_MODEL=gemini-4-hydrogen
   PORT=3000
   ```

4. **Start NOVA AI:**
   ```bash
   npm start
   ```
   For development with automatic restarts on file changes:
   ```bash
   npm run dev
   ```

5. **Open in your browser:**
   Visit [http://localhost:3000](http://localhost:3000).

---

## Running Automated Validation Tests

Run the built-in validation suite (tests payload validation, error mapping, and project structure without making external API calls):

```bash
npm test
```

---

## Security Notes

- `GEMINI_API_KEY` is read exclusively by `server.js` via `dotenv` and is never sent to or embedded in `public/`.
- `.gitignore` excludes `.env` and `node_modules/` so secrets are never committed to version control.
- `/api/chat` enforces rate limiting (default: 30 requests per minute per IP), JSON payload limits, message length caps, and image MIME/size validation.
