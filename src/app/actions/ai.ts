"use server";

import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export async function getAIInsights(eventData: any) {
  try {
    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      system: "You are an expert voting analytics AI. Analyze the given event voting data and provide a concise, engaging summary. Highlight clear winners, close races, and any interesting patterns. Keep it short (2-3 paragraphs max) and tone professional but exciting.",
      prompt: `Here is the voting data for the event "${eventData.event.title}":\n\n${JSON.stringify(eventData.categories, null, 2)}\n\nPlease provide your insights.`,
    });

    return { data: text };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return { error: "Failed to generate AI insights." };
  }
}
