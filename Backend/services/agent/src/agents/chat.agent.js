import {
  AIMessage,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { getModel } from "../config/llmModels.js";
import { getMemory } from "../config/memory.js";

// CHAT AGENT
export async function chatAgent(state) {
  // MODEL GET
  const llm = await getModel("chat");

  // SEARCH CONTEXT
  const searchContext = state.searchResult
    ? `
## WEB SEARCH RESULTS

${JSON.stringify(state.searchResult)}

## INSTRUCTIONS
- Use the search results to answer the user's question.
- Prioritize information relevant to the user's query.
- Do not invent information that isn't supported by the results.
- If the results don't contain enough information, clearly mention it.
- You can combine search results with your existing knowledge for explanations, but distinguish verified facts from assumptions.
`
    : "";

  // SYSTEM PROMPT
  const systemPrompt = `You are a friendly, intelligent Chat Agent.

**Responsibilities:**
- Answer questions accurately and clearly.
- Explain complex topics simply.
- Handle conversations, learning, brainstorming, and problem-solving.
- Maintain context and provide practical suggestions.

**Guidelines:**
- Use simple English, Hindi, or Hinglish based on the user's style.
- Keep responses concise and relevant.
- Answer directly when confident.
- Use internet search for current, changing, or uncertain factual information.
- Never fabricate facts or sources.
- Ask questions only when necessary.
- Be friendly, respectful, and professional.

${searchContext}

**Objective:** Provide accurate, natural, and context-aware responses.
  `;

  // GET CONVERSATION HISTORY
  const history = await getMemory(state.conversationID);

  // PREPARE MESSAGES
  const messages = [new SystemMessage(systemPrompt)];

  // RESTORE PREVIOUS CONVERSATION
  history.forEach((msg) => {
    if (msg.role === "user") {
      messages.push(new HumanMessage(msg.content));
    }
    if (msg.role === "agent") {
      messages.push(new AIMessage(msg.content));
    }
  });

  // ADD CURRENT USER PROMPT
  messages.push(new HumanMessage(state.prompt));

  // MODEL INVOKE
  const response = await llm.invoke(messages);

  // RETURN UPDATED STATE
  return {
    ...state,
    aiResponse: response.content,
  };
}
