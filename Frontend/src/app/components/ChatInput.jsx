import {
  Code2,
  FileText,
  Globe,
  ImageIcon,
  LoaderCircle,
  MessageSquare,
  Mic,
  Paperclip,
  Presentation,
  Send,
  Zap,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useAgent } from "../../features/agent/hooks/useAgent";

// Defined outside the component so the list isn't rebuilt on every keystroke
const AGENTS = [
  { id: "auto", icon: Zap, label: "Auto" },
  { id: "chat", icon: MessageSquare, label: "Chat" },
  { id: "coding", icon: Code2, label: "Coding" },
  { id: "search", icon: Globe, label: "Search" },
  { id: "pdf", icon: FileText, label: "PDF" },
  { id: "ppt", icon: Presentation, label: "PPT" },
  { id: "image", icon: ImageIcon, label: "Image" },
];

const TOOL_BUTTON =
  "flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.06] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer";

const MAX_HEIGHT = 200; // textarea grows up to this height (px), then scrolls

export const Chatinput = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { handleSendMessage } = useAgent();
  const [value, setValue] = useState("");
  const [selectedAgent, setSelectedAgent] = useState("auto");
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef(null);

  const canSend = value.trim().length > 0 && !isSending;

  // Grow or shrink the textarea to fit the text
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [value]);

  const handleSend = async () => {
    if (!canSend) return;

    const message = value.trim();
    setValue("");
    setIsSending(true);

    try {
      await handleSendMessage(message, selectedConversation, selectedAgent);
    } catch (error) {
      console.error("Send failed:", error);
      // Give the text back, unless the user has already typed something new
      setValue((current) => current || message);
    } finally {
      setIsSending(false);
    }
  };

  // Enter sends, Shift + Enter adds a new line
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]">
      <div className="flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] focus-within:border-indigo-500/40 rounded-2xl px-4 pt-3.5 pb-3 transition-colors">
        {/* Agent picker: one scrollable row on phones, wraps on larger screens */}
        <div className="flex w-full gap-2 overflow-x-auto sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {AGENTS.map(({ id, icon: Icon, label }) => {
            const isActive = selectedAgent === id;

            return (
              <button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedAgent(id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border cursor-pointer transition-all duration-200 ${
                  isActive
                    ? "bg-linear-to-b from-indigo-500 to-violet-700 hover:opacity-90 text-white"
                    : "bg-transparent text-gray-400 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          aria-label="Message"
          rows={2}
          className="w-full bg-transparent border-none outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        />

        <div className="flex items-center justify-between">
          {/* Attach and mic have no action yet */}
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Attach file" title="Attach file" className={TOOL_BUTTON}>
              <Paperclip size={16} />
            </button>
            <button type="button" aria-label="Voice input" title="Voice input" className={TOOL_BUTTON}>
              <Mic size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            aria-label="Send message"
            title="Send (Enter)"
            className="flex items-center justify-center w-8 h-8 rounded-lg border-none transition-all duration-150 bg-linear-to-b from-indigo-500 to-violet-700 hover:opacity-90 text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-800"
          >
            {isSending ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
};
