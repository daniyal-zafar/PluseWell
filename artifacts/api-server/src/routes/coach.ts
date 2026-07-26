import { Router, type IRouter } from "express";
import {
  coachCategories,
  coachDisclaimer,
  coachFaqs,
  coachHashtags,
  retrieveKnowledge,
} from "../lib/coachKnowledge";

const router: IRouter = Router();
const MAX_MESSAGE_LENGTH = 2000;
const MAX_CONTEXT_LENGTH = 7000;
const model = process.env["GROQ_MODEL"] ?? "llama-3.3-70b-versatile";

const urgentPatterns = [
  /\bchest pain\b/i,
  /\bsevere shortness of breath\b/i,
  /\b(can'?t|cannot|difficulty)\s+(breathe|breathing)\b/i,
  /\bconfusion\b/i,
  /\bfaint(ing)?\b/i,
  /\b(severe|worst)\s+headache\b/i,
  /\b(new\s+)?(weakness|numbness)\b/i,
  /\btrouble\s+speaking\b/i,
  /\bslurred\s+speech\b/i,
  /\bcall\s+(an?\s+)?ambulance\b/i,
];

const urgentReply =
  "Please stop and seek urgent medical help now. If you have chest pain, severe trouble breathing, confusion, fainting, new weakness or numbness, trouble speaking, or another severe symptom, call your local emergency services. Do not wait for an AI response. This assistant cannot assess emergencies.";

function isUrgent(message: string): boolean {
  return urgentPatterns.some((pattern) => pattern.test(message));
}

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function formatContext(
  localContext: { readings?: unknown[]; medications?: unknown[] } | undefined,
): string {
  if (!localContext) return "No personal health context was provided.";
  const readings = Array.isArray(localContext.readings)
    ? localContext.readings.slice(0, 30)
    : [];
  const medications = Array.isArray(localContext.medications)
    ? localContext.medications.slice(0, 30)
    : [];
  return JSON.stringify({ readings, medications }).slice(0, MAX_CONTEXT_LENGTH);
}

router.get("/coach/content", (_req, res) => {
  res.json({
    categories: coachCategories,
    faqs: coachFaqs,
    hashtags: coachHashtags,
    disclaimer: coachDisclaimer,
  });
});

router.post("/coach/chat", async (req, res) => {
  const message = cleanText(req.body?.message, MAX_MESSAGE_LENGTH);
  const localContext = req.body?.localContext as
    | { readings?: unknown[]; medications?: unknown[] }
    | undefined;

  if (!message) {
    res.status(400).json({ message: "A message is required." });
    return;
  }

  if (isUrgent(message)) {
    res.json({
      reply: urgentReply,
      sources: [],
      disclaimer: coachDisclaimer,
      escalated: true,
    });
    return;
  }

  const apiKey = process.env["GROQ_API_KEY"];
  if (!apiKey) {
    res.status(503).json({ message: "The Health Coach is temporarily unavailable." });
    return;
  }

  const retrieved = await retrieveKnowledge(message);
  const sourceText = retrieved
    .map((record) => `[${record.section_path}]\n${record.content}`)
    .join("\n\n")
    .slice(0, 18000);

  const systemPrompt = [
    "You are PulseWell Health Coach.",
    "You provide concise, calm, educational health guidance.",
    "You are not a doctor. Never diagnose, prescribe, start, stop, or adjust medication.",
    "Do not present predictions or categories as a diagnosis. Encourage clinician follow-up for persistent concerns.",
    "If the user describes urgent symptoms, tell them to call local emergency services rather than continuing analysis.",
    "Use the provided PulseWell BRD content as the product-grounded source of truth.",
    "Use personal context only to summarize patterns and suggest questions or general habits; do not infer a diagnosis.",
    "Always end with a short reminder that this is educational information and not a substitute for professional medical care.",
    `BRD knowledge:\n${sourceText || "Use the general safety rules and explain that no matching BRD section was found."}`,
    `User's local context:\n${formatContext(localContext)}`,
  ].join("\n\n");

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 500,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
      }),
    });

    if (!response.ok) {
      res.status(502).json({ message: "The Health Coach could not respond right now." });
      return;
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      res.status(502).json({ message: "The Health Coach returned an empty response." });
      return;
    }

    res.json({
      reply,
      sources: retrieved.map((record) => record.section_path),
      disclaimer: coachDisclaimer,
      escalated: false,
    });
  } catch {
    res.status(502).json({ message: "The Health Coach could not connect right now." });
  }
});

export default router;