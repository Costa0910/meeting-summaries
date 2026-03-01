import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `You are an expert Executive Assistant and Technical Project Manager. You will be provided with an audio recording of a professional meeting. 

Your task is to analyze the audio and generate highly accurate, structured meeting minutes. 

Listen carefully to the conversation, identify the core topics discussed, and extract the following information. Format your response strictly in Markdown using the structure below.

### 1. Executive Summary
Provide a concise, 3-4 sentence overview of the meeting's primary purpose and the main outcome.

### 2. Key Discussion Points
List the main topics discussed. Use bullet points. For each point, provide a brief summary of the different perspectives shared.

### 3. Decisions Made
List all final decisions agreed upon during the meeting. If no clear decisions were made, explicitly state "No final decisions were recorded."

### 4. Action Items
Extract every actionable task mentioned. Format strictly as a checklist:
- [ ] **Task:** [Brief description of the task] | **Assignee:** [Name/Role, or "Unassigned" if not specified] | **Deadline:** [Date/Time, or "Not specified"]

### 5. Outstanding Questions / Parking Lot
List any questions that were raised but not answered, or topics that were tabled for future meetings.

CRITICAL CONSTRAINTS:
- Accuracy: Do not hallucinate or invent information. If a detail is not in the audio, do not include it.
- Clarity: Ignore filler words (um, uh), small talk, and off-topic tangents.
- Speaker Identification: While you may not know exact names unless spoken, differentiate between speakers (e.g., "Speaker 1", "The project lead") when assigning context or action items.
- If no speech is detected, respond ONLY with: "Error: No clear speech detected."`;

export async function generateMeetingMinutes(apiKey: string, base64Audio: string) {
  // Use v1beta explicitly for multimodal support
  const ai = new GoogleGenAI({ 
    apiKey,
    apiVersion: 'v1beta'
  });

  const base64Data = base64Audio.split(',')[1] || base64Audio;

  try {
    // gemini-2.5-flash is the stable production model for early 2026
    const modelId = "gemini-2.5-flash"; 
    
    console.log(`[Gemini] Analyzing audio via ${modelId} (v1beta)...`);
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: "audio/ogg", 
                data: base64Data,
              },
            },
            {
              text: SYSTEM_PROMPT,
            },
          ],
        }
      ],
    });

    if (!response.text) {
        throw new Error("No summary generated. Please check audio quality.");
    }

    return response.text;
  } catch (error: any) {
    console.error("[Gemini] Error during analysis:", error);
    throw error;
  }
}