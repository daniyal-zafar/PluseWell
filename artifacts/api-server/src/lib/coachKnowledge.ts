import { readFile } from "node:fs/promises";
import path from "node:path";

export interface KnowledgeRecord {
  id: string;
  section_path: string;
  content: string;
  keywords?: string[];
}

export interface CoachCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  keywords: string[];
}

export interface CoachFaq {
  id: string;
  categoryId: string;
  question: string;
  answer: string;
}

export const coachDisclaimer =
  "PulseWell Health Coach provides general educational and wellness information only. It does not diagnose conditions, prescribe or adjust medication, or replace a licensed medical professional. For urgent symptoms, seek emergency care immediately.";

export const coachCategories: CoachCategory[] = [
  {
    id: "blood-pressure",
    title: "Blood Pressure",
    description: "Understand systolic, diastolic, pulse, AHA categories, and measurement habits.",
    icon: "activity",
    keywords: ["blood pressure", "bp", "systolic", "diastolic", "pulse", "hypertension", "mmhg"],
  },
  {
    id: "medications",
    title: "Medications",
    description: "Learn how to organize adherence and discuss medication questions with your clinician.",
    icon: "package",
    keywords: ["medication", "medicine", "dose", "adherence", "prescription", "drug", "pill"],
  },
  {
    id: "diet-nutrition",
    title: "Diet & Nutrition",
    description: "Explore practical, general nutrition habits that support heart health.",
    icon: "coffee",
    keywords: ["diet", "nutrition", "sodium", "salt", "food", "weight", "potassium", "dash"],
  },
  {
    id: "exercise-lifestyle",
    title: "Exercise & Lifestyle",
    description: "Build sustainable routines around movement, sleep, stress, and daily context.",
    icon: "sun",
    keywords: ["exercise", "activity", "sleep", "stress", "lifestyle", "smoking", "alcohol", "yoga"],
  },
  {
    id: "heart-health",
    title: "Heart Health",
    description: "Connect your readings to plain-language cardiovascular wellness education.",
    icon: "heart",
    keywords: ["heart", "cardiovascular", "risk", "cholesterol", "diabetes", "stroke", "cardiac"],
  },
  {
    id: "reports-care",
    title: "Reports & Care",
    description: "Prepare questions, review trends, and make your clinician visit more productive.",
    icon: "file-text",
    keywords: ["report", "doctor", "clinician", "care", "trend", "appointment", "pdf", "export"],
  },
  {
    id: "safety",
    title: "Safety & FAQs",
    description: "Find quick answers and know when a situation needs urgent professional help.",
    icon: "shield",
    keywords: ["urgent", "emergency", "crisis", "symptom", "faq", "safety", "help"],
  },
  {
    id: "general-tips",
    title: "General Health Tips",
    description: "Daily habits, hydration, consistency tips, and wellness routines.",
    icon: "star",
    keywords: ["tips", "habits", "daily", "wellness", "routine", "hydration", "water", "general"],
  },
];

export const coachFaqs: CoachFaq[] = [
  // Blood Pressure
  {
    id: "bp-numbers",
    categoryId: "blood-pressure",
    question: "What do the two blood pressure numbers mean?",
    answer:
      "Systolic (top number) measures pressure when your heart beats. Diastolic (bottom number) measures pressure between beats. A typical healthy reading is below 120/80 mmHg. Pulse (heart rate) is recorded separately at the same time.",
  },
  {
    id: "bp-categories",
    categoryId: "blood-pressure",
    question: "How does PulseWell classify my reading?",
    answer:
      "PulseWell uses AHA-style bands: Normal (<120/<80), Elevated (120–129/<80), Stage 1 (130–139/80–89), Stage 2 (≥140/≥90), and Crisis (≥180 systolic or ≥120 diastolic). A crisis-range reading with symptoms needs urgent attention.",
  },
  {
    id: "bp-consistent",
    categoryId: "blood-pressure",
    question: "How can I get more consistent readings?",
    answer:
      "Rest quietly for 5 minutes, use the same arm and body position each time, keep the cuff at heart level, avoid caffeine and exercise beforehand, and log context like medication timing and mood. Follow your clinician's specific guidance.",
  },
  {
    id: "bp-best-time",
    categoryId: "blood-pressure",
    question: "When is the best time to measure blood pressure?",
    answer:
      "Most guidelines recommend measuring in the morning before medications and meals, and again in the evening. Avoid measuring after exercise, stress, caffeine, or smoking. Consistent timing helps track real trends.",
  },
  // Medications
  {
    id: "med-adherence",
    categoryId: "medications",
    question: "Why does medication adherence matter for blood pressure?",
    answer:
      "Missing doses can cause BP to rise unexpectedly. Logging adherence alongside your readings helps you and your clinician see if timing or missed doses affect your numbers. Never stop or change a medication without medical guidance.",
  },
  {
    id: "med-safety",
    categoryId: "medications",
    question: "Can the Coach tell me to change my medication?",
    answer:
      "No. The Coach can explain general information about drug classes and help you prepare questions, but only your prescribing clinician can start, stop, or adjust any medication dose.",
  },
  {
    id: "med-log",
    categoryId: "medications",
    question: "How do I track medications in PulseWell?",
    answer:
      "Go to Care → Medications to add a medication with its name, dose, and schedule. Mark each dose taken daily. PulseWell links adherence data with your BP readings so you can see patterns over time.",
  },
  // Diet & Nutrition
  {
    id: "sodium",
    categoryId: "diet-nutrition",
    question: "How does sodium affect blood pressure?",
    answer:
      "For many people, high sodium intake causes the body to retain water, which raises blood pressure. Reducing sodium—especially from processed foods—is a commonly recommended lifestyle step. Ask your clinician or dietitian for personal guidance.",
  },
  {
    id: "dash-diet",
    categoryId: "diet-nutrition",
    question: "What is the DASH diet?",
    answer:
      "DASH (Dietary Approaches to Stop Hypertension) emphasizes fruits, vegetables, whole grains, lean proteins, and low-fat dairy while limiting sodium, red meat, and added sugars. It is one of the most studied dietary approaches for supporting healthy blood pressure.",
  },
  {
    id: "potassium",
    categoryId: "diet-nutrition",
    question: "Does potassium help with blood pressure?",
    answer:
      "Adequate potassium intake—from foods like bananas, sweet potatoes, and beans—can help counteract the effects of sodium. However, people with kidney disease or on certain medications should check with their clinician before changing potassium intake significantly.",
  },
  // Exercise & Lifestyle
  {
    id: "exercise-bp",
    categoryId: "exercise-lifestyle",
    question: "How does exercise affect blood pressure?",
    answer:
      "Regular moderate aerobic exercise (e.g. brisk walking, cycling) is associated with lower blood pressure over time. Start gradually, consult your clinician before beginning a new exercise program, especially if your BP is currently elevated.",
  },
  {
    id: "stress-bp",
    categoryId: "exercise-lifestyle",
    question: "Can stress raise my blood pressure?",
    answer:
      "Stress can temporarily raise blood pressure. Chronic stress may contribute to sustained elevation. Relaxation techniques like deep breathing, meditation, and adequate sleep can help manage stress-related spikes.",
  },
  {
    id: "lifestyle-context",
    categoryId: "exercise-lifestyle",
    question: "What lifestyle factors can I track?",
    answer:
      "PulseWell connects readings with context including activity level, sleep quality, mood, stress, diet notes, and medication timing. These patterns can help you and your clinician identify triggers and improvements.",
  },
  // Heart Health
  {
    id: "heart-risk",
    categoryId: "heart-health",
    question: "Is high blood pressure dangerous?",
    answer:
      "Consistently elevated BP is a major risk factor for heart attack, stroke, kidney disease, and vision problems. Most people with hypertension have no symptoms, which is why regular monitoring and clinical follow-up matter.",
  },
  {
    id: "white-coat",
    categoryId: "heart-health",
    question: "What is white-coat hypertension?",
    answer:
      "White-coat hypertension means BP is elevated in a clinical setting but normal at home. Home monitoring with a validated cuff can help distinguish this from sustained hypertension. Discuss results with your clinician.",
  },
  // Reports & Care
  {
    id: "doctor-visit",
    categoryId: "reports-care",
    question: "What should I bring to a blood pressure appointment?",
    answer:
      "Bring a log of recent readings with dates and times, your medication and adherence notes, any symptoms or concerns you noticed, and your home monitor if your clinician wants to compare it with the office reading.",
  },
  {
    id: "report-generate",
    categoryId: "reports-care",
    question: "Can PulseWell create a doctor report?",
    answer:
      "Yes. PulseWell can generate a clinician-friendly summary of your readings, trends, and medication notes. Go to Care → Reports to build one before your next appointment.",
  },
  // Safety
  {
    id: "urgent-reading",
    categoryId: "safety",
    question: "When should I seek urgent medical help?",
    answer:
      "Call emergency services immediately if you have chest pain, severe shortness of breath, confusion, fainting, new weakness or numbness, or trouble speaking. A crisis-range reading with any of these symptoms is a medical emergency.",
  },
  {
    id: "crisis-range",
    categoryId: "safety",
    question: "My reading is above 180. What should I do?",
    answer:
      "If you have symptoms (chest pain, headache, vision changes, shortness of breath, confusion), seek emergency care immediately. If you feel well, retake the reading after resting a few minutes. If it remains very high, contact your clinician or go to urgent care. Do not ignore it.",
  },
  // General Tips
  {
    id: "morning-routine",
    categoryId: "general-tips",
    question: "What does a healthy morning BP routine look like?",
    answer:
      "Wake up, use the bathroom, then sit quietly for 5 minutes before measuring. Record the reading in PulseWell with your medication status, mood, and sleep quality. Taking your measurement at the same time each day builds a reliable baseline.",
  },
  {
    id: "hydration",
    categoryId: "general-tips",
    question: "Does drinking enough water help blood pressure?",
    answer:
      "Dehydration can temporarily raise blood pressure by causing blood vessels to constrict. Staying well-hydrated supports overall cardiovascular function. General guidance is 6–8 cups of water daily, adjusted for climate and activity.",
  },
];

export const coachHashtags = [
  "#KnowYourNumbers",
  "#PulseWell",
  "#BloodPressureAwareness",
  "#HeartHealth",
  "#HealthyHabits",
  "#MedicationAdherence",
  "#WellnessJourney",
  "#TrackYourTrends",
  "#TalkToYourDoctor",
  "#CalmCare",
  "#HypertensionAwareness",
  "#DASHdiet",
  "#StressLess",
  "#MorningRoutine",
  "#HeartHealthy",
  "#PreventionFirst",
  "#CardioWellness",
  "#BloodPressureMonitoring",
  "#HealthTech",
  "#SmartHealth",
];

const fallbackRecords: KnowledgeRecord[] = coachFaqs.map((faq) => ({
  id: faq.id,
  section_path: faq.categoryId,
  content: `${faq.question}\n${faq.answer}`,
  keywords: faq.question.toLowerCase().split(/\W+/).filter(Boolean),
}));

let recordsPromise: Promise<KnowledgeRecord[]> | undefined;

async function loadRecords(): Promise<KnowledgeRecord[]> {
  const rootCandidates = [
    process.cwd(),
    path.resolve(process.cwd(), "../.."),
    path.resolve(process.cwd(), "../../.."),
  ];

  const filenames = [
    "attached_assets/Pasted--knowledge-base-name-PulseWell-BRD-Knowledge-Base-descr_1785088175845.txt",
    "attached_assets/Pasted--knowledge-base-name-PulseWell-BRD-Knowledge-Base-descr_1784932970122.txt",
  ];

  for (const root of rootCandidates) {
    for (const filename of filenames) {
      const fullPath = path.resolve(root, filename);
      try {
        const raw = await readFile(fullPath, "utf8");
        const parsed = JSON.parse(raw) as {
          knowledge_base?: { records?: KnowledgeRecord[] };
        };
        if (parsed.knowledge_base?.records?.length) {
          return parsed.knowledge_base.records;
        }
      } catch {
        // try next
      }
    }
  }
  return fallbackRecords;
}

export async function getKnowledgeRecords(): Promise<KnowledgeRecord[]> {
  recordsPromise ??= loadRecords();
  return recordsPromise;
}

function normalize(value: string): string[] {
  return value.toLowerCase().split(/[^a-z0-9]+/).filter((token) => token.length > 2);
}

export async function retrieveKnowledge(query: string, limit = 8): Promise<KnowledgeRecord[]> {
  const queryTokens = new Set(normalize(query));
  const records = await getKnowledgeRecords();

  return records
    .map((record) => {
      const haystack = `${record.section_path} ${record.content} ${(record.keywords ?? []).join(" ")}`;
      const score = normalize(haystack).reduce(
        (total, token) => total + (queryTokens.has(token) ? 1 : 0),
        0,
      );
      return { record, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ record }) => record);
}
