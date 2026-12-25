import { useDispatch } from "react-redux";
import { sendMessage } from "../services/agent.api";
import {
  addArtifacts,
  addMessages,
} from "../../../app/redux/messages.slice.js";
import { useChat } from "../../chat/hooks/useChat.js";
import { setConversationTitle } from "../../../app/redux/conversation.slice.js";

export function useAgent() {
  const dispatch = useDispatch();
  const { handleCreateConversation, handleUpdateConversationTitle } = useChat();

  async function handleSendMessage(prompt, selectedConversation, agent) {
    try {
      let conversation = selectedConversation;

      if (!conversation) {
        // Create a new conversation
        const res = await handleCreateConversation();
        conversation = res?.conversation;
      }

      // Set the conversation title using the first user prompt
      if (conversation.title === "New Chat") {
        await handleUpdateConversationTitle({
          conversationId: conversation._id,
          title: prompt.trim(),
        });

        // Sync the updated conversation title with Redux
        dispatch(
          setConversationTitle({
            conversationId: conversation._id,
            title: prompt.slice(0, 40),
          }),
        );
      }

      // Add the user's message to the Redux store
      dispatch(
        addMessages({
          role: "user",
          content: prompt,
          conversationID: conversation?._id,
        }),
      );

      // Send the prompt to the selected AI agent
      const data = await sendMessage(prompt, conversation?._id, agent);

      // Store the AI agent's response and generated images in Redux
      dispatch(
        addMessages({
          role: "agent",
          content: data.aiResponse,
          images: data.images,
          conversationID: conversation?._id,
        }),
      );

      dispatch(addArtifacts(data.artifacts || []));

      console.log(data);

      return data;
    } catch (error) {
      throw error;
    }
  }

  return { handleSendMessage };
}
