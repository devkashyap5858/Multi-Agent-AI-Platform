import api from "../../../../utils/axios.js";

export async function sendMessage(prompt, conversationID, agent) {
  try {
    const res = await api.post("/api/agent/chat", {
      prompt,
      conversationID,
      agent,
    });
    return res.data;
  } catch (error) {
    throw error;
  }
}
