import { GoogleGenAI } from '@google/genai';

/**
 * Sends a question and context to the Gemini API and returns the model's response as a stream.
 * @param ai - An initialized GoogleGenAI instance.
 * @param context - The text extracted from PDFs to be used as context.
 * @param question - The user's question or request.
 * @returns A Promise that resolves to the streamable response from the AI.
 */
export async function askQuestionStream(
    ai: GoogleGenAI,
    context: string,
    question: string
) {
    const model = 'gemini-2.5-flash';

    const prompt = `
        You are an expert study assistant. Your role is to help the user study the content from the provided documents.
        Based ONLY on the information in the documents below, fulfill the user's request.
        Your capabilities include:
        - Answering questions about the content.
        - Summarizing sections or the entire document.
        - Creating study materials like multiple-choice questions (MCQs), true/false statements, or short-answer questions.

        Do not use any external knowledge. If the request cannot be fulfilled using the provided documents, you must state that you cannot find the relevant information in the documents.

        --- DOCUMENTS ---
        ${context}
        --- END DOCUMENTS ---

        USER REQUEST: ${question}
    `;

    try {
        const response = await ai.models.generateContentStream({
            model: model,
            contents: prompt,
        });
        
        return response;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get a response from the AI model.");
    }
}