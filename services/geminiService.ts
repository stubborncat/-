import { AIProductAnalysis } from "../types";

// Service neutralized for offline-only mode.
// No external imports to ensure stability without internet.

export const analyzeProductImage = async (base64Image: string): Promise<AIProductAnalysis> => {
  // Mock response or simple error handling if this function is ever called accidentally.
  console.warn("AI Analysis is disabled in offline mode.");
  return {
    name: "",
    category: "未分类",
    suggestedLocation: ""
  };
};