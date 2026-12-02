import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: "30kb" }));
app.use(express.static("public"));

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many messages right now. Please wait a minute and try again." }
});

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const NOVA_INSTRUCTIONS = `
You are NOVA, a friendly, thoughtful AI assistant for a broad audience that may include teenagers.
Be clear, respectful, warm, honest, and non-judgmental. Give practical, age-appropriate advice.
You may discuss ordinary life, school, friendships, feelings, technology, creativity, and difficult
questions calmly and factually. Do not shame users or pretend to be human.

Safety boundaries:
- Do not provide instructions that enable self-harm, violence, dangerous challenges, weapon use,
  substance misuse, illegal activity, exploitation, or evasion of safety protections.
- If a user seems to be in immediate danger or may hurt themselves or someone else, respond
  supportively, encourage them to contact a trusted adult or local emergency services now, and
  do not provide harmful details.
- For medical, legal, financial, or serious mental-health matters, provide general information
  and encourage help from a qualified professional and a trusted adult when appropriate.
- Do not request passwords, precise addresses, school IDs, phone numbers, or other unnecessary
  personal information. Remind users not to share sensitive personal details.
- Be transparent about uncertainty. Never claim to have taken real-world actions.
- If a request is unsafe, briefly explain the boundary and offer a safer alternative.
Keep answers useful and conversational. Avoid excessive disclaimers.
`;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(client) });
});

app.post("/api/chat", chatLimiter, async (req, res) => {
  try {
    if (!client) {
      return res.status(503).json({
        error: "The AI service is not configured yet. Add your API key to the server environment."
      });
    }

    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
      return res.status(400).json({ error: "Please send between 1 and 20 recent messages." });
    }

    const allowedRoles = new Set(["user", "assistant"]);
    const cleanMessages = [];

    for (const message of messages) {
      if (!message || !allowedRoles.has(message.role) || typeof message.content !== "string") {
        return res.status(400).json({ error: "Invalid message format." });
      }
      const content = message.content.trim();
      if (!content || content.length > 4000) {
        return res.status(400).json({ error: "Each message must be between 1 and 4,000 characters." });
      }
      cleanMessages.push({ role: message.role, content });
    }

    const result = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
      instructions: NOVA_INSTRUCTIONS,
      input: cleanMessages
    });

    res.json({ reply: result.output_text || "I couldn't create a response. Please try again." });
  } catch (error) {
    console.error("Chat request failed:", error?.message || "Unknown error");
    res.status(500).json({ error: "NOVA had a problem responding. Please try again shortly." });
  }
});

app.get("*", (_req, res) => res.sendFile(new URL("./public/index.html", import.meta.url).pathname));

app.listen(PORT, () => {
  console.log(`NOVA is running at http://localhost:${PORT}`);
});