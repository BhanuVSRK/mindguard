import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

export async function getMentalHealthResponse(prompt: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction:
        "You are a compassionate mental health assistant. Provide supportive, non-judgmental advice. If the user expresses severe distress or self-harm, strongly encourage them to contact emergency services or a crisis hotline immediately. Keep responses concise and empathetic.",
    },
  });
  return response.text;
}

export async function findNearbyHospitals(lat: number, lng: number) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Find 5 nearby hospitals or mental health clinics.",
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: { latitude: lat, longitude: lng },
        },
      },
    },
  });

  const chunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks;

  if (chunks) {
    return chunks
      .filter((c: any) => c.maps)
      .map((c: any) => ({
        name: c.maps.title,
        address: c.maps.uri,
      }));
  }
  return [];
}

export async function guessMood(input: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this thought: "${input}", guess the user's current mood in one or two words and provide a very brief comforting sentence.`,
    config: {
      systemInstruction:
        "You are a mind-reading assistant that specializes in emotional intelligence. Be intuitive and empathetic.",
    },
  });
  return response.text;
}

export async function detectDoctorType(problem: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this medical problem description: "${problem}", determine which type of specialist doctor should be consulted. Return ONLY the specialist type.`,
  });
  return response.text.trim();
}

export async function analyzeFoodImage(base64Image: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          text: "Analyze this food image. Detect food items, estimate total calories, and provide a brief dietary suggestion.",
        },
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image,
          },
        },
      ],
    },
  });
  return response.text;
}

export async function getPsychQuestions() {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents:
      "Generate 3 psychological assessment questions with 4 options each. Return JSON format.",
    config: {
      responseMimeType: "application/json",
    },
  });
  return JSON.parse(response.text);
}

export async function analyzeMoodAndSuggestAction(answers: string[]) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze these answers: "${answers.join(
      ", "
    )}". Determine mood and suggest action.`,
    config: {
      responseMimeType: "application/json",
    },
  });
  return JSON.parse(response.text);
}

export async function analyzeSeverityAndSuggestCare(problem: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this medical problem: "${problem}". Determine severity and doctor type.`,
    config: {
      responseMimeType: "application/json",
    },
  });
  return JSON.parse(response.text);
}