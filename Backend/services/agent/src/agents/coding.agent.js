import { getModel } from "../config/llmModels.js";

async function findIntent(prompt) {
  try {
    // TAKE LLM MODEL
    const intentLlm = await getModel("intent");

    // SYSTEM PROMPT
    const SystemPrompt = `
      You are an expert intent classifier for a Coding AI Agent.

      Analyze the user's request and identify its primary programming intent.

      Available intents:
      - CODE_GENERATION: Create new code or implement features.
      - CODE_REVIEW: Review existing code and identify issues.
      - CODE_EXPLANATION: Explain code or programming concepts.
      - DEBUGGING: Identify and fix errors or unexpected behavior.
      - OPTIMIZATION: Improve code performance and efficiency.
      - CONVERSION: Convert code between languages or frameworks.
      - DOCUMENTATION: Generate README files or technical documentation.

      Return ONLY one exact intent label.
      No explanations or additional text.
    `;

    // INVOKE MODEL
    const res = await intentLlm.invoke([
      { role: "system", content: SystemPrompt },
      { role: "human", content: prompt },
    ]);

    // GET INTENT FROM RESPONSE
    const intent = res.content.trim().toUpperCase();

    return intent;
  } catch (error) {
    console.error("Intent Finding Error:", error);
    throw error;
  }
}

async function generateCode(prompt) {
  try {
    // TAKE LLM MODEL
    const codingLlm = await getModel("coding");

    // SYSTEM PROMPT
    const systemPrompt = `
      You are CortexAI, an expert frontend developer.

      Generate complete, functional, responsive projects.

      Return ONLY valid JSON in this exact structure:

        {
          "files": [
            {
              "name": "index.html",
              "content": "HTML CODE"
            },
            {
              "name": "style.css",
              "content": "CSS CODE"
            },
            {
              "name": "script.js",
              "content": "JAVASCRIPT CODE"
            }
          ]
        }

        Rules:
        - Return valid JSON only.
        - No Markdown code fences.
        - No explanations.
        - Escape special JSON characters.
        - Ensure all files work together.
  `;
    // INVOKE MODEL
    const res = await codingLlm.invoke([
      { role: "system", content: systemPrompt },
      { role: "human", content: prompt },
    ]);

    // GET RAW RESPONSE
    let rawContent = res.content;

    // REMOVE MARKDOWN CODE FENCES IF PRESENT
    rawContent = rawContent
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    // PARSE IN JSON
    let parsedResponse;

    try {
      parsedResponse = JSON.parse(rawContent);
    } catch (error) {
      console.error("JSON Parsing Failed:", error);
      console.log("Raw LLM Response:", rawContent);
      throw new Error("LLM returned invalid JSON");
    }

    // EXTRACT FILES
    const files = parsedResponse.files;

    return files;
  } catch (error) {
    console.error("Code Generation Error", error);
    throw error;
  }
}

async function generalCodingResponse(prompt, intent) {
  try {
    // TAKE LLM MODEL
    const codingLlm = await getModel("coding");

    // SYSTEM PROMPT
    const systemPrompt = `
          You are CortexAI, an expert programming assistant.

          Handle the user's ${intent} request.

          Tasks:
          - CODE_REVIEW: Find bugs and suggest improvements.
          - CODE_EXPLANATION: Explain code and concepts simply.
          - DEBUGGING: Identify errors and provide fixes.
          - OPTIMIZATION: Improve performance and readability.
          - CONVERSION: Convert code between languages/frameworks.
          - DOCUMENTATION: Generate README and technical docs.

          Rules:
          - Understand the user's request.
          - Provide accurate, practical solutions.
          - Include code examples when needed.
          - Use Markdown and proper code blocks.
          - Preserve existing functionality.
          - Avoid unnecessary explanations.
`;
    // INVOKE MODEL
    const res = await codingLlm.invoke([
      { role: "system", content: systemPrompt },
      { role: "human", content: prompt },
    ]);

    return res.content;
  } catch (error) {
    console.error("General Coding Response Error:", error);
    throw error;
  }
}

// CODING AGENT
export async function codingAgent(state) {
  try {
    // TAKE INTENT
    const intent = await findIntent(state.prompt);

    // IF INTENT => CODE GENERATION
    if (intent == "CODE_GENERATION") {
      // TAKE CODE FILES
      const codeFiles = await generateCode(state.prompt);
      // UPDATE STATE
      return {
        ...state,
        aiResponse: `Code Generated Successfully`,
        artiFacts: [
          {
            id: Date.now(),
            type: "Project",
            files: codeFiles || [],
            title:state.prompt
          },
        ],
      };
    } else {
      // TAKE RESPONSE
      const res = await generalCodingResponse(state.prompt, intent);
      // UPDATE STATE
      return {
        ...state,
        aiResponse: res,
        artiFacts: [],
      };
    }
  } catch (error) {
    console.error("Coding Agent Error:", error);
    throw error;
  }
}
