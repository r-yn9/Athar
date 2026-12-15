import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '2mb' }));

  app.post('/api/ai/recommend', async (req, res) => {
    try {
      const { questionnaire, businesses } = req.body ?? {};
      if (!questionnaire || !Array.isArray(businesses)) {
        res.status(400).json({ error: 'Invalid request body' });
        return;
      }

      const ai = getAiClient();
      const compactBusinesses = businesses.map((b: Record<string, unknown>) => ({
        id: b.id,
        name: b.name,
        category: b.category,
        categories: b.categories,
        area: b.area,
        priceTier: b.priceTier,
        shortDescription: b.shortDescription,
        rating: b.rating,
      }));

      const prompt = [
        'You are a local travel concierge for Al Dhafra, Abu Dhabi UAE.',
        `Trip preferences: ${JSON.stringify(questionnaire)}`,
        `Available verified businesses: ${JSON.stringify(compactBusinesses)}`,
        'Select 4 to 8 best matching business IDs ordered for a smooth itinerary, plus a concise reasoningSummary and one practical localTip.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedBusinessIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              reasoningSummary: { type: Type.STRING },
              localTip: { type: Type.STRING },
            },
            required: ['recommendedBusinessIds', 'reasoningSummary', 'localTip'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err) {
      console.error('/api/ai/recommend failed:', err);
      res.status(500).json({ error: 'Failed to generate AI recommendations' });
    }
  });

  app.post('/api/ai/search-tips', async (req, res) => {
    try {
      const { query, town } = req.body ?? {};
      const topic = typeof query === 'string' && query.trim()
        ? query.trim()
        : `Seasonal festivals, heritage sites, and travel tips in ${town || 'Al Dhafra'}, UAE`;

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Provide concise, practical travel tips for Al Dhafra (${town || 'Madinat Zayed'}) regarding: ${topic}`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = chunks
        .map((c) => c.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
        .map((w) => ({
          uri: w.uri,
          title: w.title || w.uri,
        }));

      res.json({
        text: response.text || '',
        sources,
      });
    } catch (err) {
      console.error('/api/ai/search-tips failed:', err);
      res.status(500).json({ error: 'Failed to fetch search travel tips' });
    }
  });

  app.post('/api/ai/maps-context', async (req, res) => {
    try {
      const { query, town, lat, lng } = req.body ?? {};
      const latitude = typeof lat === 'number' ? lat : 23.6512;
      const longitude = typeof lng === 'number' ? lng : 53.7024;
      const topic = typeof query === 'string' && query.trim()
        ? query.trim()
        : `Useful nearby fuel stations, desert viewpoints, and heritage landmarks around ${town || 'Al Dhafra'}`;

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Recommend real nearby stops, road services, and landmarks around ${town || 'Al Dhafra'} for: ${topic}`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: { latitude, longitude },
            },
          },
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const places = chunks
        .map((c) => c.maps)
        .filter((m): m is { uri: string; title?: string } => Boolean(m?.uri))
        .map((m) => ({
          uri: m.uri,
          title: m.title || 'View on Google Maps',
        }));

      res.json({
        text: response.text || '',
        places,
      });
    } catch (err) {
      console.error('/api/ai/maps-context failed:', err);
      res.status(500).json({ error: 'Failed to fetch Maps context' });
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
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dhafra Connect server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
