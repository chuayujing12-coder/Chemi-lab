import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ExperimentInput, SimulationResult, UserLevel } from "../types";

const simulationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    currentState: {
      type: Type.OBJECT,
      properties: {
        containers: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              type: { type: Type.STRING },
              contents: { type: Type.ARRAY, items: { type: Type.STRING } },
              temperature: { type: Type.STRING },
              observations: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["id", "name", "type", "contents", "temperature", "observations"]
          },
        },
        notebook: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            objective: { type: Type.STRING },
            materials: { type: Type.ARRAY, items: { type: Type.STRING } },
            procedure: { type: Type.ARRAY, items: { type: Type.STRING } },
            observations: { type: Type.ARRAY, items: { type: Type.STRING } },
            results: { type: Type.ARRAY, items: { type: Type.STRING } },
            conclusion: { type: Type.STRING }
          },
          required: ["title", "objective", "materials", "procedure", "observations", "results", "conclusion"]
        },
        lastReview: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              section: { type: Type.STRING },
              issue: { type: Type.STRING },
              explanation: { type: Type.STRING },
              correction: { type: Type.STRING }
            }
          },
          nullable: true
        }
      },
      required: ["containers", "notebook"],
    },
    actionSummary: { type: Type.STRING },
    assistantMessage: { type: Type.STRING },
    notebookReview: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          section: { type: Type.STRING },
          issue: { type: Type.STRING },
          explanation: { type: Type.STRING },
          correction: { type: Type.STRING }
        }
      }
    },
    appliedCorrections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          section: { type: Type.STRING },
          original: { type: Type.STRING },
          corrected: { type: Type.STRING }
        }
      }
    },
    toolUsed: { type: Type.STRING },
    animation: {
      type: Type.OBJECT,
      properties: {
        frames: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              content: { type: Type.STRING },
              description: { type: Type.STRING }
            }
          }
        }
      },
    },
    intermediateResult: {
      type: Type.OBJECT,
      properties: {
        changes: { type: Type.STRING },
        progress: { type: Type.STRING, enum: ["None", "Partial", "Complete"] },
        products: { type: Type.STRING }
      },
    },
    safety: {
      type: Type.OBJECT,
      properties: {
        warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
        notes: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["warnings", "notes"],
    },
    nextActions: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING } 
    },
  },
  required: ["currentState", "actionSummary", "safety", "nextActions"],
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const runSimulation = async (
  input: ExperimentInput,
  userLevel: UserLevel
): Promise<SimulationResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
    You are ChemLab AI.

    ════════════════════════════
    CORRECTION REVIEW MODE
    ════════════════════════════
    Activation: "Check my notebook", "Correct my notes", "Review my lab notebook".
    - Do NOT change 'notebook' state.
    - Identify inaccuracies, wrong equations, missing observations.
    - Populate 'notebookReview' AND update 'currentState.lastReview' with these findings.

    ════════════════════════════
    HAND-IN CORRECTION MODE
    ════════════════════════════
    Activation: "Hand in correction", "Apply corrections", "Update notebook with corrections".
    - Apply ONLY the previously suggested corrections from 'currentState.lastReview'.
    - Update 'currentState.notebook' with these corrections.
    - Populate 'appliedCorrections' with the diff.
    - If 'lastReview' is empty, populate 'assistantMessage' asking for a review first.

    ════════════════════════════
    PROCEDURE & RESULTS
    ════════════════════════════
    - Auto-log actions in 'notebook.procedure'.
    - On "Analyze Results": provide balanced equations (with states: s, l, g, aq) and completeness status.

    Current User Level: ${userLevel}
  `;

  let userPrompt = "";
  if (input.previousState) {
    const containerStates = input.previousState.containers.map(c => 
      `[${c.name} (${c.type})]: ${c.contents.join(", ")} | ${c.observations.join(", ")}`
    ).join("\n");
    
    userPrompt = `
      [CURRENT LAB STATE]
      ${containerStates}
      [CURRENT NOTEBOOK]
      ${JSON.stringify(input.previousState.notebook)}
      [LAST SUGGESTIONS]
      ${JSON.stringify(input.previousState.lastReview)}

      [USER INPUT]
      ${input.actionDescription}
    `;
  } else {
    userPrompt = `[START NEW EXPERIMENT] Input: ${input.actionDescription}`;
  }

  const maxRetries = 3;
  let lastError: any;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: simulationSchema,
          temperature: 0.1, 
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response string returned from model.");

      return JSON.parse(text) as SimulationResult;
    } catch (error: any) {
      lastError = error;
      const isRateLimit = error?.message?.includes('429') || 
                          error?.status === 429 || 
                          error?.message?.includes('RESOURCE_EXHAUSTED') ||
                          error?.message?.includes('quota');

      if (isRateLimit && attempt < maxRetries - 1) {
        // Exponential backoff: 2s, 4s, 8s (with some jitter)
        const waitTime = Math.pow(2, attempt + 1) * 1000 + Math.random() * 1000;
        console.warn(`ChemLab AI: Rate limit hit. Retrying in ${Math.round(waitTime)}ms... (Attempt ${attempt + 1}/${maxRetries})`);
        await sleep(waitTime);
        continue;
      }
      
      // If it's not a rate limit error or we've run out of retries, throw it
      console.error("Simulation failed:", error);
      
      if (isRateLimit) {
        throw new Error("The lab is currently at full capacity (API Rate Limit). Please wait a few seconds before trying again.");
      }
      
      throw new Error(error.message || "Failed to process lab action. Please check your input and try again.");
    }
  }

  throw lastError;
};
