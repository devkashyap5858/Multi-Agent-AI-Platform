import React, { memo, useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import AiMessageFormate from "./AiMessageFormate";

const MessageBubble = ({ role, content, images }) => {
  const isUser = role === "user";
  const [copied, setCopied] = useState(false);

  // Reset the copy tick after 2 seconds
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content || "");
      setCopied(true);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    // User messages sit on the right, AI messages on the left
    <div className={`group flex w-full py-3 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex min-w-0 max-w-[90%] sm:max-w-[75%] flex-col gap-1 ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`min-w-0 max-w-full px-4 py-3 text-[15px] leading-7 break-words rounded-2xl ${
            isUser
              ? "bg-linear-to-br from-indigo-500 to-violet-700 text-white rounded-tr-sm"
              : "bg-white/[0.04] border border-white/[0.07] text-slate-200 rounded-tl-sm"
          }`}
        >
          <AiMessageFormate content={content} images={images} isUser={isUser} />
        </div>

        {/* Copy button: always visible on phones, shown on hover on larger screens */}
        {content && (
          <button
            type="button"
            onClick={handleCopy}
            title={copied ? "Copied" : "Copy message"}
            aria-label={copied ? "Copied" : "Copy message"}
            className="flex items-center justify-center w-7 h-7 rounded-lg border-none bg-transparent cursor-pointer text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
          >
            {copied ? <Check size={14} className="text-indigo-400" /> : <Copy size={14} />}
          </button>
        )}
      </div>
    </div>
  );
};

// memo stops old messages re-rendering when their props have not changed
export default memo(MessageBubble);