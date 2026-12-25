import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
// AsyncLight loads each language only when needed, so the bundle stays small
import { PrismAsyncLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

/* ---------- helpers ---------- */

const REMARK_PLUGINS = [remarkGfm];

const CODE_STYLE = {
  margin: 0,
  padding: "18px",
  background: "#0d1117",
  fontSize: "13px",
  lineHeight: "1.7",
  overflowX: "auto",
};

// Pull plain text out of nested React children
const getText = (node) => {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getText).join("");
  if (React.isValidElement(node)) return getText(node.props.children);
  return "";
};

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for insecure contexts and older browsers
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      el.remove();
    }
  }
};

/* ---------- code block ---------- */

const CodeBlock = memo(function CodeBlock({ code, language }) {
  const [status, setStatus] = useState("idle"); // idle | copied | failed
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = useCallback(async () => {
    const ok = await copyToClipboard(code);
    setStatus(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  }, [code]);

  const label =
    status === "copied" ? "Copied!" : status === "failed" ? "Copy failed" : "Copy code";
  const color =
    status === "copied" ? "text-emerald-400" : status === "failed" ? "text-red-400" : "text-slate-300";

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-slate-700 bg-[#0d1117]">
      <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/70 px-4 py-2">
        <span className="text-xs font-medium text-slate-400">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className={`rounded-md border-none bg-transparent cursor-pointer px-3 py-1 text-xs transition hover:bg-slate-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${color}`}
        >
          {label}
        </button>
      </div>

      <SyntaxHighlighter language={language} style={oneDark} PreTag="div" customStyle={CODE_STYLE}>
        {code}
      </SyntaxHighlighter>
    </div>
  );
});

/* ---------- markdown component map (module level = stable reference) ---------- */

const markdownComponents = {
  h1: ({ children }) => (
    <h1 className="mb-5 mt-3 border-b border-slate-700/60 pb-3 text-2xl font-bold tracking-tight text-white">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-3 mt-7 text-xl font-bold tracking-tight text-white">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-6 text-lg font-semibold text-indigo-200">{children}</h3>
  ),
  h4: ({ children }) => <h4 className="mb-2 mt-4 font-semibold text-white">{children}</h4>,

  p: ({ children }) => <p className="mb-4 leading-7 text-slate-300">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  em: ({ children }) => <em className="text-indigo-200">{children}</em>,
  del: ({ children }) => <del className="text-slate-500">{children}</del>,
  hr: () => <hr className="my-6 border-slate-700/60" />,

  // Links open in a new tab, safely
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-indigo-400 underline decoration-indigo-400/40 underline-offset-2 transition hover:text-indigo-300 hover:decoration-indigo-300"
    >
      {children}
    </a>
  ),

  // Nested lists get smaller spacing
  ul: ({ children, className }) => (
    <ul
      className={`mb-4 space-y-2 [li_&]:mt-2 [li_&]:mb-0 ${
        className?.includes("contains-task-list")
          ? "list-none pl-0"
          : "ml-6 list-disc marker:text-indigo-400"
      }`}
    >
      {children}
    </ul>
  ),
  // "start" keeps numbering correct when a list begins at 3, 4, etc.
  ol: ({ children, start }) => (
    <ol
      start={start}
      className="mb-4 ml-6 list-decimal space-y-2 [li_&]:mt-2 [li_&]:mb-0 marker:font-semibold marker:text-indigo-400"
    >
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1 leading-7 text-slate-300">{children}</li>,
  input: ({ type, checked }) =>
    type === "checkbox" ? (
      <input
        type="checkbox"
        checked={!!checked}
        readOnly
        disabled
        className="mr-2 translate-y-[1px] accent-indigo-500"
      />
    ) : null,

  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-4 border-indigo-500/60 bg-slate-800/30 py-1 pl-4 text-slate-400">
      {children}
    </blockquote>
  ),

  // "style" carries the column alignment from markdown (:---:)
  table: ({ children }) => (
    <div className="my-5 overflow-x-auto rounded-xl border border-slate-700">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-slate-800/70">{children}</thead>,
  th: ({ children, style }) => (
    <th style={style} className="border-b border-slate-700 px-4 py-2 font-semibold text-white">
      {children}
    </th>
  ),
  td: ({ children, style }) => (
    <td style={style} className="border-t border-slate-700/60 px-4 py-2 text-slate-300">
      {children}
    </td>
  ),

  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt || ""}
      loading="lazy"
      className="my-4 max-w-full rounded-xl border border-slate-700"
    />
  ),

  // Inline code only. Code blocks are handled by `pre`.
  code: ({ children }) => (
    <code className="rounded-md border border-indigo-500/20 bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[13px] text-indigo-300">
      {children}
    </code>
  ),

  pre: ({ children }) => {
    const child = React.Children.toArray(children)[0];

    if (React.isValidElement(child)) {
      const match = /language-([\w+#-]+)/.exec(child.props.className || "");
      const language = match ? match[1] : "text";
      const code = getText(child.props.children).replace(/\n$/, "");
      return <CodeBlock code={code} language={language} />;
    }

    return <pre className="my-4 overflow-x-auto">{children}</pre>;
  },
};

/* ---------- main component ---------- */

const AiMessageFormat = ({ content = "", images = [], isUser = false }) => {
  return (
    <div className="w-full min-w-0 max-w-none break-words text-[15px] leading-7">
      {isUser ? (
        // User text is shown exactly as typed, including line breaks
        <div className="whitespace-pre-wrap text-white">{content}</div>
      ) : (
        // No extra space above the first block or below the last one
        <div className="text-slate-300 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
          <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={markdownComponents}>
            {content}
          </ReactMarkdown>
        </div>
      )}

      {images?.length > 0 && (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {images.map((img, i) => {
            const src = typeof img === "string" ? img : img?.url;
            const alt = typeof img === "string" ? "" : img?.alt || "";
            if (!src) return null;

            return (
              // Click an image to open it full size
              <a key={`${src}-${i}`} href={src} target="_blank" rel="noopener noreferrer">
                <img
                  src={src}
                  alt={alt || "Attached image"}
                  loading="lazy"
                  className="w-full rounded-xl border border-slate-700 object-cover transition hover:opacity-90"
                />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default memo(AiMessageFormat);