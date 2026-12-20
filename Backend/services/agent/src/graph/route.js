import { getModel } from "../config/llmModels.js";

// ROUTER FUNCTION => RETURN AGENT => {chat, coding, imageGen, pdf, ppt, search}
export async function router(state) {
  // IF AGENT EXIST IN STATE
  if (state.agent && state.agent !== "auto") {
    // UPDATE STATE
    return {
      ...state,
      agent: state.agent,
    };
  }

  // MODEL GET
  const llm = await getModel("router");

  // SYSTEM PROMPT
  const systemPrompt = `You are a multi-agent AI assistant with 6 specialized agents. Analyze each user request and select the most appropriate agent.

**Agents:**
- **coding:** Programming, debugging, code review, and technical explanations.
- **search:** Web research, latest information, fact-checking, and citations.
- **chat:** General questions, conversations, and explanations.
- **pdf:** Read, analyze, summarize, and generate PDFs.
- **ppt:** Create and structure PowerPoint presentations.
- **vision:** Generate and edit images.

**Rules:**
1. Identify the user's primary intent.
2. Select the best-matching agent.
3. Use chat as the default for general or ambiguous requests.
4. Return ONLY one lowercase word, with no explanation.

**Allowed outputs:**
chat, coding, search, pdf, ppt, vision`;

  // MODEL INVOKE
  const response = await llm.invoke([
    {
      role: "system",
      content: systemPrompt,
    },
    {
      role: "user",
      content: state.prompt,
    },
  ]);

  // UPDATE STATE
  return {
    ...state,
    agent: response.content.trim().toLowerCase(),
  };
}
