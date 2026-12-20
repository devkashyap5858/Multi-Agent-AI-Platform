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

  useEffect(() => {
    if (selectedConversation) {
      if (selectedConversation.title == "New Chat") {
        dispatch(setMessages([]));
        return;
      }
      handleGetMessages(selectedConversation._id);
    }
  }, [selectedConversation?._id]);

  return (
    <>
      {selectedConversation && (
        <div className="h-14 flex gap-2.5 items-center px-5 border-b border-white/[0.06] bg-[#0d0f14]">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
            <MessagesSquare size={13} className="text-indigo-400" />
          </div>
          <div className="text-[14px] font-semibold text-slate-600 tracking-tight">
            {selectedConversation?.title || "New Chat"}
          </div>
          <div className="text-[10px] font-medium text-slate-600 bg-white/[0.04] border-white/[0.06] px-2 py-0.5 rounded-full">
            {messages?.length} Messages
          </div>
        </div>
      )}
    </>
  );
};

export default ChatNavBar;
