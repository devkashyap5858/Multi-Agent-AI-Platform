import React from "react";
import { useSelector } from "react-redux";
import MessageBubble from "./MessageBubble.jsx";

const MessageList = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages } = useSelector((state) => state.messages);

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {messages?.length === 0 || !selectedConversation ? (
        <div className="h-full flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[20px] font-semibold text-slate-200 tracking-tight">
              CodexAI
            </h1>
            <p className="text-[15px] font-semibold text-slate-400 tracking-tight">
              How can I help you ?
            </p>
            <p className="text-[13px] font-semibold text-slate-600 max-w[260px] leading-relaxed ">
              Ask me anything - code, ideas, explanations, or just quick
              question.
            </p>
          </div>
          <div>
            {[
              "What is React Router DOM",
              "Explain Redis",
              "Build a dashboard",
            ].map((elem, i) => (
              <button
                className="text-[12px] text-slate-400 bg-white/[0.04] border-white/[0.07] px-3 py-1.5 rounded-lg hover:bg-white/[0.08] hover:text-slate-200 transition-colors duration-150 m-1.5 cursor-pointer"
                key={i}
              >
                {elem}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          {messages.map((mes, i) => {
            return (
              <div key={i}>
                <MessageBubble
                  role={mes?.role}
                  content={mes?.content}
                  images={mes?.images || []}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MessageList;
