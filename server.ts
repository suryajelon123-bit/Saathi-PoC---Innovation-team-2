import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function wrapPcmAsWav(pcmBuffer: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  // Check if already a RIFF WAV file
  if (pcmBuffer.length >= 4 && pcmBuffer.subarray(0, 4).toString('ascii') === 'RIFF') {
    return pcmBuffer;
  }
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ask-saathi', async (req, res) => {
    try {
      const { question, themeTitle, weekAction, lang } = req.body ?? {};
      if (!question || typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Question is required' });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({ error: 'Gemini API key unavailable' });
        return;
      }

      const languageLabel =
        lang === 'en'
          ? 'simple, warm Indian English'
          : 'very simple everyday spoken Hindi (Bolchal Hindi, avoid difficult Sanskritized or bureaucratic words; use familiar school words like बच्चा, कॉपी, ब्लैकबोर्ड, माता-पिता, खेल)';
      const systemInstruction =
        'You are Saathi, a helpful friend to Indian school teachers and headmasters (HMs). Answer in simple Hindi (or English if toggled) in under 60 words, practical and low-cost ideas only. If unsure, say so.';

      const prompt = [
        `Language requested: ${languageLabel}.`,
        themeTitle ? `Current classroom theme: ${String(themeTitle).slice(0, 140)}.` : '',
        weekAction ? `Current week step: ${String(weekAction).slice(0, 200)}.` : '',
        `Teacher's question: ${question.trim().slice(0, 400)}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answer = response.text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'Empty model response' });
        return;
      }

      res.json({ answer });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate answer';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const { text, lang } = req.body ?? {};
      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Text is required' });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({ error: 'Gemini API key unavailable' });
        return;
      }

      const cleanText = text.trim().slice(0, 500);
      const accentInstruction =
        lang === 'en'
          ? 'Say in a warm, clear Indian-accented English voice at a gentle pace:'
          : 'Say in a warm, clear Indian-accented Hindi voice at a gentle pace:';

      let audioBase64: string | undefined;
      let modelUsed = 'gemini-2.5-flash-preview-tts';

      // Primary: user-specified gemini-2.5-flash-preview-tts
      try {
        const resp25 = await ai.models.generateContent({
          model: 'gemini-2.5-flash-preview-tts',
          contents: [
            {
              role: 'user',
              parts: [{ text: `${accentInstruction} ${cleanText}` }],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        });
        audioBase64 = resp25.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      } catch {
        // Fallback to gemini-3.8-flash-lite-tts if preview model is unavailable
        modelUsed = 'gemini-3.8-flash-lite-tts';
        const resp38 = await ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: cleanText,
                  speechMetadata: {
                    style:
                      lang === 'en'
                        ? 'Warm, clear Indian-accented English voice for teachers'
                        : 'Warm, clear Indian-accented Hindi voice for teachers',
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        });
        audioBase64 = resp38.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      }

      if (!audioBase64) {
        res.status(502).json({ error: 'No audio returned from TTS' });
        return;
      }

      const rawBuffer = Buffer.from(audioBase64, 'base64');
      const wavBuffer = wrapPcmAsWav(rawBuffer, 24000, 1, 16);

      res.json({
        audioBase64: wavBuffer.toString('base64'),
        mimeType: 'audio/wav',
        modelUsed,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Saathi server listening on http://localhost:${PORT}`);
  });
}

startServer();
