import express from 'express';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const model = 'gemini-3.5-flash'; // using flash for fast reactions

const wait = (ms: number) => new Promise(res => setTimeout(res, ms));

async function generateWithRetry(options: any, maxRetries = 3) {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await ai.models.generateContent(options);
    } catch (error: any) {
      attempt++;
      console.error(`Gemini API Error (Attempt ${attempt}/${maxRetries}):`, error?.message || error);
      
      const isRetryable = error?.message?.includes('503') || 
                          error?.message?.includes('429') || 
                          error?.status === 'UNAVAILABLE' || 
                          error?.status === 'RESOURCE_EXHAUSTED';
                          
      if (attempt >= maxRetries || !isRetryable) {
        throw error;
      }
      
      await wait(1000 * Math.pow(2, attempt - 1));
    }
  }
}

// Reaction API
app.post('/api/react', async (req, res) => {
  try {
    const { substances, conditions } = req.body;
    
    const prompt = `You are a chemistry laboratory simulator. The user is mixing the exact following quantities of substances:
${substances.map((s: any) => `- **${s.amount || ''} ${s.unit || ''}** of ${s.name} (${s.formula}) [${s.standardState}]`).join('\n')}

Under these exact simulated conditions:
- Temperature: ${conditions.temperature}°C
- Tools used: ${conditions.tools.join(', ') || 'None'}

CRITICAL INSTRUCTION: You MUST evaluate the reaction based heavily on the EXACT QUANTITIES (kg, g, L, mL) and conditions provided above.
- Quantities: If there is significantly more of one substance than another, calculate limiting and excess reactants. If mixing 1 gram of Uranium into 100 Liters of water, the result is highly diluted. If an explosion occurs, scale the magnitude ("whatHappened", "visualEffects") proportionally to the mass/volume! A 500kg explosion looks very different from a 5g explosion.
- Temperature: Evaluate specifically at ${conditions.temperature}°C. If very low, reactions may stop. If very high, substances might melt, boil, or spontaneously combust.
- Tools: Evaluate the impact of active tools. If "electricity" is used, enable electrolysis. If "pressure" is used, assume high pressure. If "stir" is used, it facilitates dissolving solids into liquids. If "burner" is used, apply direct heat (combustion). If "centrifuge" is used, it simulates extreme gravitational separation.
- Explosions: If an explosion occurs, rate its severity from 1 to 10 (1 = tiny pop, 10 = massive catastrophic detonation) and put it in "explosionSeverity". If there is no explosion, output 0.

Analyze the properties, possible reactions (synthesis, decomposition, replacement, etc.), and state changes (melting, boiling).
Explain in an educational and simple way.

Provide the result matching this JSON schema exactly.`;

    const response = await generateWithRetry({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSignificantReaction: { type: Type.BOOLEAN, description: "True if a reaction or state change occurs" },
            whatHappened: { type: Type.STRING, description: "Short summary of what happened" },
            whyDidItHappen: { type: Type.STRING, description: "Educational explanation of why" },
            resultFormula: { type: Type.STRING, description: "The chemical formula of the product(s)" },
            resultState: { type: Type.STRING, description: "The physical state of the main product (Solid, Liquid, Gas, Aqueous)" },
            canOccur: { type: Type.BOOLEAN, description: "True if possible under simulated conditions" },
            safetyTip: { type: Type.STRING, description: "Safety tip regarding this reaction" },
            explosionSeverity: { type: Type.NUMBER, description: "0 if no explosion, 1-10 if there is an explosion" },
            newTemperature: { type: Type.NUMBER, description: "The final temperature of the beaker after the reaction (e.g. higher if exothermic, lower if endothermic, or unchanged). Base it on the initial temperature of " + conditions.temperature + "C." },
            visualEffects: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of visual effects like: 'Color change', 'Bubbles', 'Vapor', 'Precipitate', 'Glow', 'Fire'"
            }
          },
          required: ["isSignificantReaction", "whatHappened", "whyDidItHappen", "resultFormula", "resultState", "canOccur", "safetyTip", "visualEffects", "newTemperature", "explosionSeverity"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    console.error('Error in reaction simulation:', error);
    res.status(500).json({ error: 'Failed to simulate reaction.' });
  }
});

// Chat API
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    const systemInstruction = `You are a Chemistry Assistant for a laboratory simulator called "Chemistry Lab Simulator" developed by Adiyat Salam.
    You help answer educational questions about chemistry, elements, compounds, reactions, physical states, and safety.
    Keep answers concise, engaging, and educational. Use simple terms. Remind users that this is a virtual simulator and real-life experiments require supervision and safety equipment.
    
    CRITICAL INSTRUCTION: If the user explicitly asks you to perform an experiment, mix chemicals, or set up the lab, you MUST populate the 'action' field. 
    Inside the 'action' field, you MUST provide an array of string chemical names under the 'substances' key. Examples of substances: ["Water", "Sodium"], ["Hydrochloric Acid", "Zinc"]. Do not use formulas in the array, use plain common names.`;

    // format history for gemini
    const contents = history.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await generateWithRetry({
      model: 'gemini-3.5-flash',
      contents,
      config: { 
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "Your conversational response to the user." },
            action: {
              type: Type.OBJECT,
              description: "Include this ONLY if the user explicitly asks you to mix something or perform an experiment.",
              nullable: true,
              properties: {
                type: { type: Type.STRING, description: "Always 'performExperiment'" },
                substances: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of chemical names to mix. Ensure they are common chemical names (e.g. 'Water', 'Sodium', 'Hydrochloric Acid')"
                },
                temperature: { type: Type.NUMBER, description: "Temperature in Celsius (default 20)", nullable: true },
                tools: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Tools to use. Valid values: 'stir', 'electricity', 'pressure', 'burner', 'centrifuge'",
                  nullable: true
                }
              },
              required: ["type", "substances"]
            }
          },
          required: ["text"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    console.error('Error in chat:', error);
    res.status(500).json({ error: 'Failed to get answer.' });
  }
});

// Search API (Could be local, but we can use LLM for flexible search if they type abstract things)
app.post('/api/search', async (req, res) => {
  try {
    const { query } = req.body;
    
    const prompt = `The user is searching for a chemical substance (element or compound) with the query: "${query}".
Identify the most likely matching chemical substance.
Return a JSON object matching the schema.`;

    const response = await generateWithRetry({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            found: { type: Type.BOOLEAN },
            substances: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  symbol: { type: Type.STRING },
                  formula: { type: Type.STRING },
                  type: { type: Type.STRING, description: "'Element' or 'Compound'" },
                  standardState: { type: Type.STRING, description: "'Solid', 'Liquid', or 'Gas'" },
                  color: { type: Type.STRING, description: "A hex color code representing it visually" }
                },
                required: ["name", "symbol", "formula", "type", "standardState", "color"]
              }
            }
          },
          required: ["found", "substances"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    console.error('Error in search:', error);
    res.status(500).json({ error: 'Failed to search.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

startServer();
