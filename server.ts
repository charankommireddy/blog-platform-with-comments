/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
let ai: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please set it in Settings > Secrets.");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// REST API endpoint: AI Generate Outline and Suggestion
app.post("/api/ai/generate-outline", async (req, res) => {
  const { title, category, targetLength } = req.body;
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }

  try {
    const client = getGeminiClient();
    const prompt = `You are an expert content co-author. Create a blog post outline, a suggested excerpt (1-2 sentences), and some creative writing tips for a blog post titled "${title}" in the category "${category || 'General'}". Keep suggestions structured and constructive. Target length is "${targetLength || 'medium'}".`;
    
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            excerpt: {
              type: Type.STRING,
              description: "A short, engaging 1-2 sentence preview summary of the post."
            },
            outlinePoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of 4-6 major sections/headings for the blog post."
            },
            writingTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 actionable creative tips or suggestions for writing this post."
            }
          },
          required: ["excerpt", "outlinePoints", "writingTips"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("AI Generate Outline error:", error);
    res.status(500).json({ 
      error: error.message || "Failed to generate blog outline using Gemini",
      isAiConfigMissing: !process.env.GEMINI_API_KEY 
    });
  }
});

// REST API endpoint: AI Suggest Tags
app.post("/api/ai/suggest-tags", async (req, res) => {
  const { title, content } = req.body;
  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }

  try {
    const client = getGeminiClient();
    const prompt = `Based on the blog post title: "${title}" and content preview: "${content || ''}", suggest 4-5 relevant, modern tag names (one word each, lowercase, clean, e.g., 'tech', 'productivity').`;
    
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Suggested tag names."
            }
          },
          required: ["tags"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("AI Suggest Tags error:", error);
    res.status(500).json({ 
      error: error.message || "Failed to suggest tags using Gemini",
      isAiConfigMissing: !process.env.GEMINI_API_KEY
    });
  }
});

// REST API endpoint: AI Summarize and Analyze Comments
app.post("/api/ai/summarize-comments", async (req, res) => {
  const { postTitle, comments } = req.body;
  if (!comments || !Array.isArray(comments) || comments.length === 0) {
    res.status(400).json({ error: "No comments to analyze" });
    return;
  }

  try {
    const client = getGeminiClient();
    const commentsText = comments.map(c => `[${c.authorName}]: ${c.content}`).join("\n");
    const prompt = `You are a blog feedback analyzer. Analyze the following comments on the blog post titled "${postTitle}":\n\n${commentsText}\n\nProvide an overall summary of user discussion, calculate a sentiment breakdown (positive/neutral/negative percentage), and provide 2 bulleted constructive feedback recommendations for the author.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A professional 2-3 sentence overview of what the audience is saying."
            },
            sentiment: {
              type: Type.OBJECT,
              properties: {
                positive: { type: Type.INTEGER, description: "Percentage of positive feedback (0-100)" },
                neutral: { type: Type.INTEGER, description: "Percentage of neutral feedback (0-100)" },
                negative: { type: Type.INTEGER, description: "Percentage of negative feedback (0-100)" }
              },
              required: ["positive", "neutral", "negative"]
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 recommendations for the author based on comment sentiment and topics."
            }
          },
          required: ["summary", "sentiment", "recommendations"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("AI Comment Analysis error:", error);
    res.status(500).json({ 
      error: error.message || "Failed to analyze comments using Gemini",
      isAiConfigMissing: !process.env.GEMINI_API_KEY
    });
  }
});

// REST API endpoint: AI Draft improver / feedback
app.post("/api/ai/improve-draft", async (req, res) => {
  const { title, content, focus } = req.body; // focus could be 'tone', 'clarity', 'expansion', or 'shorten'
  if (!content) {
    res.status(400).json({ error: "Content draft is required" });
    return;
  }

  try {
    const client = getGeminiClient();
    const prompt = `You are a professional editor. Improve the following blog post draft entitled "${title || 'Untitled'}". The user wants to focus on improving "${focus || 'general clarity & flow'}". Offer a rewritten version and highlight 3 specific changes you made and why.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            improvedContent: {
              type: Type.STRING,
              description: "The complete rewritten version of the text, styled beautifully in markdown with headers/paragraphs."
            },
            edits: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of 3 specific edits or styling adjustments with explanation of why they improve the text."
            }
          },
          required: ["improvedContent", "edits"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("AI Draft Improve error:", error);
    res.status(500).json({ 
      error: error.message || "Failed to edit draft using Gemini",
      isAiConfigMissing: !process.env.GEMINI_API_KEY
    });
  }
});

// Serve static assets in production, otherwise Vite dev server handles it
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
