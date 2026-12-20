import api from "../../../../utils/axios.js";

export async function createConversation() {
  try {
    const res = await api.post("api/chat/create-conversation");
    return res.data;
  } catch (error) {
    throw error;
  }
}

export async function getConversation() {
  try {
    const res = await api.get("/api/chat/get-conversation");
    return res.data;
  } catch (error) {
    throw error;
  }
}

export async function getMessages(conversationId) {
  try {
    const res = await api.get(`/api/chat/get-messages/${conversationId}`);
    return res.data;
  } catch (error) {
    throw error;
  }
}

export async function updateConversationTitle(conversationId, title) {
  try {
    const res = await api.put("/api/chat/update-conversation-title", {
      conversationId: conversationId,
      title: title,
    });
    return res.data;
  } catch (error) {
    throw error;
  }
}
