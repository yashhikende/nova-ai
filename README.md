# NOVA AI — starter project

NOVA is a responsive AI chat web app with an installable PWA shell. It uses HTML, CSS and vanilla JavaScript in the browser, with a Node/Express backend.

## Important safety and privacy notes

- This starter is designed as a supportive, safety-minded assistant, not an unrestricted chatbot.
- It is not a therapist, doctor, lawyer, or emergency service.
- Do not invite classmates to use a public deployment until you have tested it, written a privacy notice, and arranged appropriate adult review and supervision.
- This starter stores chat history in the browser's local storage on that device. There is no account system or cloud database yet. Anyone using the same device/browser profile may be able to see that history. Clear it from browser site data to remove it.
- Messages typed into the chat are sent to the AI provider through your server to generate replies. Do not enter passwords, addresses, school IDs, or other sensitive information.
- If the app is used by minors, get a parent/guardian and school/adult reviewer involved before launch. Check provider age, privacy, and usage requirements.

## 1. Install

Install Node.js (LTS), then open this folder in a terminal:

```bash
npm install
```

## 2. Configure the API

Copy `.env.example` to `.env` and add your API key:

```env
OPENAI_API_KEY=your_secret_key
OPENAI_MODEL=gpt-6.2-astra
PORT=3000
```

Use a model available to your API account if the example model is not enabled for you. Keep `.env` private. Never paste your key into `public/app.js`, HTML, or GitHub.

## 3. Run locally

```bash
npm run dev
```

Open http://localhost:3000

## 4. Push to GitHub

Create an empty GitHub repository, then run:

```bash
git init
git add .
git commit -m "Build NOVA AI starter"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Check `.gitignore` before pushing. It excludes `.env` and `node_modules`.

## 5. Deploy

Deploy the Node app to a host that supports Express (for example, Render or Railway). Add `OPENAI_API_KEY`, `OPENAI_MODEL`, and `PORT` as server environment variables in the host dashboard. Do not use GitHub Pages for this full app because GitHub Pages cannot run the private Node backend.

After deployment, serve it over HTTPS. The PWA install prompt and service worker require a secure context (localhost is also allowed for development).

## Current starter limitations

- Chat history is local to one browser/device, not synced between devices.
- No login, cloud database, billing, admin dashboard, analytics, or production abuse monitoring.
- The service worker caches the app shell, not AI responses; chat requires an internet connection.
- The backend has basic request validation and rate limiting. Before a public launch, add stronger abuse monitoring, provider moderation where appropriate, privacy controls, secure authentication if needed, and independent security testing.
