import { Annotation } from "@langchain/langgraph";

// CREATE CUSTOM STATE
export const agentState = Annotation.Root({
  // FOR USER PROMPT
  prompt: Annotation(),
  // FOR AI RESPONSE
  aiResponse: Annotation(),
  // FOR AGENT
  agent: Annotation(),
  // FOR CONVERSATION ID
  conversationID: Annotation(),
  // FOR SEARCH RESULT
  searchResult: Annotation(),
  // FOR IMAGE
  images: Annotation(),
  // FOR ARTIFACTS
  artiFacts: Annotation()
});
