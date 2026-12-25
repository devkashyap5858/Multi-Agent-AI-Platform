import React, { useEffect } from "react";
import { MessagesSquare } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useChat } from "../../features/chat/hooks/useChat.js";
import { setMessages } from "../redux/messages.slice.js";

const ChatNavBar = () => {
  const dispatch = useDispatch();
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages } = useSelector((state) => state.messages);
  const { handleGetMessages } = useChat();

  // Load messages whenever a different conversation is selected
  useEffect(() => {
    if (!selectedConversation) return;

    // Clear the previous chat so its messages don't show under the new title
    dispatch(setMessages([]));

    // A new chat has nothing to fetch yet
    if (selectedConversation.title !== "New Chat") {
      handleGetMessages(selectedConversation._id);
    }
  }, [selectedConversation?._id]);

  if (!selectedConversation) return null;

  const title = selectedConversation.title || "New Chat";
  const count = messages?.length ?? 0;

  return (
    <header className="h-14 shrink-0 flex items-center gap-2.5 px-5 border-b border-white/[0.06] bg-[#0d0f14]">
      <div className="flex items-center justify-center w-7 h-7 shrink-0 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
        <MessagesSquare size={13} className="text-indigo-400" />
      </div>

      {/* Long titles are cut with "..." and shown in full on hover */}
      <h1
        title={title}
        className="m-0 min-w-0 truncate text-[14px] font-semibold text-slate-200 tracking-tight"
      >
        {title}
      </h1>

      {/* Message count, hidden for an empty chat */}
      {count > 0 && (
        <span className="shrink-0 whitespace-nowrap text-[10px] font-medium text-slate-500 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full">
          {count} {count === 1 ? "message" : "messages"}
        </span>
      )}
    </header>
  );
};

export default ChatNavBar;