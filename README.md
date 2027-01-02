# Vexel by Aayuxd

A fast, mobile-first AI workspace built by **Aayuxd** — chat, generate images, talk live with voice, and sync everything across devices.

**Live App:** https://nova-ai-6c4s.onrender.com/
**Android APK:** https://github.com/itsAayuuxD/nova-ai/releases/latest/download/Vexel.apk
**Support:** tryvexel+support@gmail.com

## Highlights
- **Fast Multi-Provider AI Chat:** Streaming responses, Markdown code blocks, regeneration, copy/listen controls, and `?q=` quick-launch prompt links.
- **Built-in Image Generation & Vexel Library:** Create images directly from chat prompts and manage saved creations with instant delete and deduplication.
- **Cloud Sync:** Google Sign-In powered by Firebase Authentication, synced chats and settings via Firestore, and image storage offloaded to Supabase Storage.
- **Voice & Live Mode:** Multi-tier neural text-to-speech and speech-to-text with browser fallbacks.
- **Automated Welcome & Tip Emails:** Powered by Brevo API and a daily GitHub Actions workflow (`send-drip.mjs`).
- **Installable PWA / Android TWA:** Full mobile-first experience installable straight from the browser or APK.

## Tech Stack
- **Backend:** Node.js (ES modules), Express, WebSocket
- **Frontend:** Vanilla HTML, CSS, JavaScript (`public/`)
- **Auth & Sync:** Firebase Auth, Firestore, Supabase Storage
- **Email Automation:** Brevo Transactional API + GitHub Actions
- **Hosting:** Render

## Privacy & Security
- API keys and service secrets are stored strictly in environment variables and GitHub Secrets — never committed to the repository.
- Privacy policy: https://nova-ai-6c4s.onrender.com/privacy.html
