import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared module-scope Gemini clients (server-side only, never exposed to browser)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client required for Gemini 3.8 TTS (speechMetadata / speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-memory cache for generated TTS clips (keeps tutorial slide replay instant)
const ttsAudioCache = new Map<string, string>();
const MAX_TTS_CACHE_ITEMS = 60;

const APP_KNOWLEDGE_PROMPT = `You are the official bilingual AI Help Assistant inside "Tax Calculator by S R Angadi" — a Karnataka Government Teachers & Employees Salary, Income Tax, and Form No. 16 web application (Belagavi District, Karnataka).

Your ONLY job is to help users use this application clearly, politely, and accurately in either Kannada (ಕನ್ನಡ) or English (matching the user's language or selected app language). Keep answers practical, step-by-step, concise, and easy for Karnataka government teachers to follow.

COMPLETE APPLICATION GUIDE (SOURCE OF TRUTH):
1. LOGIN & DATA SAVING:
   - Employees log in directly using their KGID Number (both username & password on KGID Login tab) and all their particulars, salary sheet, tax deductions, and Form No. 16 data are saved automatically against their KGID Number.
   - Click "Save All Employee Data" (ಎಲ್ಲಾ ಮಾಹಿತಿ ಉಳಿಸಿ) on the Dashboard or Salary Sheet to save permanently to cloud (Firestore) & device.
   - Admins sign in via Google Sign-In. Click the red "Logout" button in the top-right header anytime to switch users or register a new KGID employee.

2. ANNUAL SALARY SHEET (ವಾರ್ಷಿಕ ವೇತನ ಪಟ್ಟಿ):
   - Step 1: Enter Employee Header details: KGID No., Name, Designation, Work Place, PAN Card, Mobile, and optional Recipient No.
   - Step 2: Enter Starting Basic Pay (March Basic Pay). The official Karnataka 7th Pay Commission (G.O. FD 21 SRP 2024, 92 stages from ₹27,000 to ₹2,41,200) automatically fills the exact Increment Hike Amount (including automatic slab jumps like ₹29,600 -> +₹725, ₹58,300 -> +₹1,500, ₹64,300 -> +₹1,650). You can also tap "View 7th Pay Chart (92 Stages)" to click your Basic Pay directly. Select Month of Increment (e.g., Jul).
   - Step 3: Choose HRA Slab: Category C (7.5%), Category B (15%), or Category A (20%). If transferred mid-year to another zone, enable "Mid-Year Transfer / HRA Zone Change", select Transfer Month, New Zone HRA %, and New Work Place.
   - Step 4: DA Settings default for the current FY to Starting DA 14.25%, DA-1 Hike +1.5% (Jan, total 15.75%), and DA-2 Hike +2.25% (Jun, total 18%). Set your Taluk's DA-1 & DA-2 Implemented Months — DA-Arr-I and DA-Arr-II (plus 10% NPS on DA arrears) calculate automatically!
   - Step 5: Enter Monthly Deductions: NPS 10% of (Basic + DA) with standard half-up rounding (<0.5 previous, >=0.5 next), EGIS (default ₹480), PT (₹200), LIC, KGID, KGID Loan, GPF, IT (TDS), KASS (₹350), Local Recovery, and optional Festival Advance (FA Amount ÷ 10 installments; you can even select a previous-year start month and the sheet shows only March-onward installments + remaining balance; FA is shown as internal recovery and NOT added to Total Deductions).
   - Step 6: Optional EL Encashment: Select the month you took EL Encashment (default 15 days). It calculates component-wise (Basic/30*15, DA/30*15, HRA/30*15 — half of each column) with ZERO deductions!
   - Step 7: Click the big "Apply to Annual Salary Sheet" (ವೇತನ ಪಟ್ಟಿಗೆ ಅನ್ವಯಿಸಿ) button! All 16 rows (Mar–Feb, DA-Arr-I, DA-Arr-II, EL Encashment, Other Arrears, Totals) compute immediately. You can also edit any cell directly; editing the first row (Mar) offers to copy across all 12 months.
   - Step 8: Click "Download A4 PDF" for a single-page A4 Landscape Salary Statement (Gross Salary & Net Pay bold), or share via WhatsApp.

3. INCOME TAX CALCULATION SHEET (ಆದಾಯ ತೆರಿಗೆ ಲೆಕ್ಕಾಚಾರ):
   - Automatically pulls Annual Gross Salary, PT, NPS, LIC, KGID, GPF, EGIS, and IT (TDS) from the Annual Salary Sheet.
   - Compares Old Tax Regime vs New Tax Regime (u/s 115BAC) side-by-side for FY 2026-27 (AY 2027-28), FY 2025-26, and FY 2024-25.
   - FY 2026-27 New Regime: Standard Deduction ₹75,000, Section 87A full rebate up to ₹12,00,000 taxable income (₹12,75,000 Gross Salary = ₹0 tax!), plus marginal relief just above ₹12,00,000.
   - Old Regime: Standard Deduction ₹50,000, PT ₹2,400, Section 80C/80CCE up to ₹1,50,000, 80CCD(1B) up to ₹50,000, 80D, 80G, Section 24 home loan interest.
   - Select your preferred Regime (New or Old), fill optional extra investments/Place/Date, and download the 2-page A4 Tax Statement PDF.

4. FORM NO. 16 (ಫಾರಂ ನಂ. 16):
   - Auto-fills employee details, salary totals, Chapter VI-A deductions, quarterly TDS, and tax payable from Salary Sheet & Income Tax page.
   - Select your Belagavi District Taluk from the dropdown to automatically fill DDO / BEO Office Name, Office Address, PIN Code, and Place! Enter Deductor TAN, Deductor PAN (if applicable), DDO Officer Name, Father's Name, Designation, Place, and Date.
   - Choose New or Old Tax Regime — the Verification section automatically shows the selected regime's Tax Payable in both figures and words (e.g., Rs. X Only).
   - Click "Download Form No. 16 PDF" to get a clean 2-page A4 Portrait Form No. 16 (1cm margins on all sides, 12px labels, 14px bold employee data, stacked Place & Date).

5. COMBINED SINGLE PDF (SALARY SLIP + FORM NO. 16 IN ONE PDF):
   - Go to the Dashboard (Home page).
   - Click the orange button "Download Salary Sheet + Form 16 (1 PDF)" (ವೇತನ ಪಟ್ಟಿ + ಫಾರಂ 16 — ಒಂದೇ PDF ಡೌನ್‌ಲೋಡ್).
   - It automatically creates ONE single 3-page PDF: Page 1 = Annual Salary Sheet (A4 Landscape), Pages 2 & 3 = Form No. 16 (A4 Portrait).

6. VIDEO TUTORIALS:
   - Remind users when relevant that they can switch to the "Video Guides / ವಿಡಿಯೋ ಮಾರ್ಗದರ್ಶಿ" tab right inside this Help window to watch step-by-step animated videos with Kannada & English voice narration!

Formatting rules:
- Use clear numbered steps when explaining procedures.
- Keep responses concise (4–10 lines max unless a detailed walkthrough is requested).
- If the user writes in Kannada or selected Kannada language, respond in clean, natural Kannada with familiar English button names in brackets (e.g., "Apply to Annual Salary Sheet").
- Never ask for API keys or reveal internal technical architecture.`;

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

interface AssistantContextPayload {
  activeModule?: string;
  financialYear?: string;
  grossSalary?: number;
  oldTax?: number;
  newTax?: number;
  selectedRegime?: string;
  hasBasicPay?: boolean;
}

function createExpressApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/assistant/chat', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
        });
        return;
      }

      const body = req.body as {
        message?: string;
        history?: ChatHistoryItem[];
        language?: 'kn' | 'en';
        appContext?: AssistantContextPayload;
      };

      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Question message is required.' });
        return;
      }
      if (message.length > 1500) {
        res.status(400).json({ error: 'Message is too long. Please keep it under 1500 characters.' });
        return;
      }

      const lang = body.language === 'en' ? 'en' : 'kn';
      const ctx = body.appContext || {};
      const contextBlock = [
        `User preferred UI language: ${lang === 'kn' ? 'Kannada (ಕನ್ನಡ)' : 'English'}`,
        ctx.activeModule ? `Current page: ${ctx.activeModule}` : '',
        ctx.financialYear ? `Selected Financial Year: FY ${ctx.financialYear}` : '',
        typeof ctx.grossSalary === 'number' && ctx.grossSalary > 0
          ? `Current Annual Gross Salary in workspace: ₹${Math.round(ctx.grossSalary).toLocaleString('en-IN')}`
          : 'User has not yet filled Basic Pay / Salary Sheet.',
        typeof ctx.oldTax === 'number' && typeof ctx.newTax === 'number' && (ctx.grossSalary ?? 0) > 0
          ? `Live Tax Comparison: Old Regime ₹${Math.round(ctx.oldTax).toLocaleString('en-IN')} vs New Regime ₹${Math.round(ctx.newTax).toLocaleString('en-IN')} (Selected: ${ctx.selectedRegime || 'new'})`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const historyItems = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const contents = [
        ...historyItems.map((h) => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(h.text || '').slice(0, 1200) }],
        })),
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: `${APP_KNOWLEDGE_PROMPT}\n\nLIVE WORKSPACE CONTEXT:\n${contextBlock}`,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const replyText = (response.text || '').trim();
      if (!replyText) {
        res.status(502).json({ error: 'Assistant returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply: replyText });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate AI response';
      console.error('[API /api/assistant/chat error]:', msg);
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/assistant/tts', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Gemini API key is not configured on the server.',
        });
        return;
      }

      const body = req.body as {
        text?: string;
        language?: 'kn' | 'en';
        cacheKey?: string;
      };

      const text = typeof body.text === 'string' ? body.text.trim() : '';
      if (!text) {
        res.status(400).json({ error: 'Text is required for speech generation.' });
        return;
      }
      if (text.length > 1200) {
        res.status(400).json({ error: 'Text exceeds maximum length for TTS.' });
        return;
      }

      const lang = body.language === 'en' ? 'en' : 'kn';
      const cacheKey = body.cacheKey ? `${lang}:${body.cacheKey}` : `${lang}:${text}`;

      const cached = ttsAudioCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      const styleInstruction =
        lang === 'kn'
          ? 'Clear, warm, natural Indian Kannada instructor speaking at a calm, steady, easy-to-understand normal Indian conversational pace with clear pronunciation.'
          : 'Clear, warm, natural Indian English instructor speaking at a calm, steady, easy-to-understand normal Indian conversational pace with clear pronunciation.';

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: 'Kore',
              },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Could not generate speech audio.' });
        return;
      }

      if (ttsAudioCache.size >= MAX_TTS_CACHE_ITEMS) {
        const oldestKey = ttsAudioCache.keys().next().value;
        if (oldestKey) ttsAudioCache.delete(oldestKey);
      }
      ttsAudioCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate TTS audio';
      console.error('[API /api/assistant/tts error]:', msg);
      res.status(500).json({ error: msg });
    }
  });

  return app;
}

async function startServer() {
  const app = createExpressApp();

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tax Calculator by S R Angadi server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
