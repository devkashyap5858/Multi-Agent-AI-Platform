import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  RotateCw,
  X,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import Editor from "@monaco-editor/react";

// Limits for the resizable desktop panel (in px)
const MIN_WIDTH = 360;
const MAX_WIDTH = 900;

// Maps a file extension to a Monaco editor language
const LANGUAGES = {
  html: "html",
  css: "css",
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  json: "json",
  py: "python",
  java: "java",
  cpp: "cpp",
  c: "c",
  md: "markdown",
};

// Picks the editor language from the file name
const detectLanguage = (name = "") =>
  LANGUAGES[name.split(".").pop().toLowerCase()] || "plaintext";

// Shared styles for all header icon buttons
const ICON_BUTTON =
  "flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500";

// Reusable icon button with a tooltip and accessible label
function IconButton({ label, onClick, children }) {
  return (
    <button type="button" title={label} aria-label={label} onClick={onClick} className={ICON_BUTTON}>
      {children}
    </button>
  );
}

// Some responses arrive escaped twice (literal \n and \" in the text)
function unescapeContent(content = "") {
  if (content.includes("\n") || !content.includes("\\n")) return content;
  try {
    return JSON.parse(`"${content}"`);
  } catch {
    return content;
  }
}

// Combines the HTML, CSS and JS files into one document for the iframe
function buildPreview(files) {
  const get = (name) => files.find((f) => f.name === name)?.content || "";

  // Remove links to local files, since their content is added inline below
  const html = get("index.html")
    .replace(/<link[^>]*href=["'](\.\/)?style\.css["'][^>]*>/gi, "")
    .replace(/<script[^>]*src=["'](\.\/)?script\.js["'][^>]*>\s*<\/script>/gi, "");

  const style = `<style>${get("style.css")}</style>`;
  const script = `<script>${get("script.js").replace(/<\/script/gi, "<\\/script")}</script>`;

  // index.html is already a full document
  if (/<html[\s>]/i.test(html)) {
    let doc = /<\/head>/i.test(html)
      ? html.replace(/<\/head>/i, () => `${style}</head>`)
      : style + html;
    return /<\/body>/i.test(doc)
      ? doc.replace(/<\/body>/i, () => `${script}</body>`)
      : doc + script;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${style}
</head>
<body>
${html}
${script}
</body>
</html>`;
}

// Side panel that shows the generated code and its live preview
function Artifact() {
  const { artifacts } = useSelector((state) => state.messages);
  // UI state
  const [collapsed, setCollapsed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, setTab] = useState("code");
  const [activeFile, setActiveFile] = useState(0);
  const [copied, setCopied] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [width, setWidth] = useState(440);
  const [resizing, setResizing] = useState(false);

  // Current artifact, its files and the selected file
  const artifact = artifacts?.[0];
  const files = (artifact?.files || []).map((f) => ({
    ...f,
    content: unescapeContent(f.content),
  }));
  const fileIndex = activeFile < files.length ? activeFile : 0;
  const file = files[fileIndex];
  const canPreview = files.some((f) => f.name === "index.html");
  const currentTab = canPreview ? tab : "code";

  // Start from the first file when a different artifact arrives
  useEffect(() => {
    setActiveFile(0);
    setCopied(false);
  }, [artifact?.title]);

  useEffect(() => {
    // Reset the copy tick after 2 seconds
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    // Close full screen or the mobile drawer with Escape
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setFullscreen(false);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Render nothing until an artifact exists (must stay below all hooks)
  if (!artifact) return null;

  // Copy the selected file to the clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file?.content || "");
      setCopied(true);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  // Download the selected file
  const handleDownload = () => {
    if (!file) return;
    const url = URL.createObjectURL(new Blob([file.content || ""], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Resize the panel while its left edge is dragged
  const handleResize = (e) => {
    if (!resizing) return;
    const next = window.innerWidth - e.clientX;
    setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, next)));
  };

  // A plain function, not a nested component, so the editor is not remounted on every render
  const renderPanel = (isMobile) => (
    <div className="flex flex-col h-full w-full bg-[#0d0f14]">
      {/* Header: close button, title and actions */}
      <div className="h-14 px-3 border-b border-white/[0.06] flex items-center gap-2 shrink-0">
        <IconButton
          label="Close panel"
          onClick={() => {
            if (isMobile) return setMobileOpen(false);
            setFullscreen(false);
            setCollapsed(true);
          }}
        >
          {isMobile ? <X size={15} /> : <PanelRightClose size={16} />}
        </IconButton>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/10 border border-indigo-500/20 shrink-0">
            <Code2 className="text-indigo-400" size={12} />
          </div>
          <div className="text-[13px] font-medium text-slate-200 truncate">{artifact.title}</div>
        </div>

        {canPreview && (
          <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg shrink-0">
            {[
              ["code", "Code", Code2],
              ["preview", "Preview", Eye],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                title={label}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border-none cursor-pointer transition-colors duration-150 ${
                  currentTab === id
                    ? "bg-indigo-500 text-white"
                    : "bg-transparent text-slate-500 hover:text-slate-200"
                }`}
              >
                <Icon size={11} />
                <span className={isMobile ? "sr-only" : ""}>{label}</span>
              </button>
            ))}
          </div>
        )}

        {currentTab === "preview" ? (
          <IconButton label="Reload preview" onClick={() => setPreviewKey((k) => k + 1)}>
            <RotateCw size={14} />
          </IconButton>
        ) : (
          <>
            <IconButton label={copied ? "Copied" : "Copy code"} onClick={handleCopy}>
              {copied ? <Check size={14} className="text-indigo-400" /> : <Copy size={14} />}
            </IconButton>
            <IconButton label="Download file" onClick={handleDownload}>
              <Download size={14} />
            </IconButton>
          </>
        )}

        {!isMobile && (
          <IconButton
            label={fullscreen ? "Exit full screen" : "Full screen"}
            onClick={() => setFullscreen((v) => !v)}
          >
            {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </IconButton>
        )}
      </div>

      {/* File tabs */}
      {currentTab === "code" && (
        <div className="flex border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
          {files.map((f, index) => (
            <button
              key={f.name}
              type="button"
              onClick={() => {
                setActiveFile(index);
                setCopied(false);
              }}
              className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-0 border-r border-solid border-white/[0.05] relative cursor-pointer bg-transparent ${
                fileIndex === index ? "text-indigo-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {f.name}
              {fileIndex === index && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-500 rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Live preview or read-only code editor */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {currentTab === "preview" ? (
          <iframe
            key={previewKey}
            title="preview"
            srcDoc={buildPreview(files)}
            sandbox="allow-scripts"
            className={`w-full h-full bg-white border-none ${resizing ? "pointer-events-none" : ""}`}
          />
        ) : (
          <Editor
            theme="vs-dark"
            path={file?.name}
            language={detectLanguage(file?.name)}
            value={file?.content || ""}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              fontSize: 13,
              wordWrap: "on",
              automaticLayout: true,
              scrollBeyondLastLine: false,
              padding: { top: 16 },
              lineNumbers: "on",
              renderLineHighlight: "none",
            }}
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile: floating button that opens the panel */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-24 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] font-medium shadow-lg shadow-indigo-500/20 border-none cursor-pointer transition-colors duration-150"
      >
        <Code2 size={13} />
        View Code
      </button>

      {/* Mobile: slide-in drawer with backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              key="drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="lg:hidden fixed inset-y-0 right-0 z-50 w-[92vw] max-w-[480px] border-l border-white/[0.06] overflow-hidden"
            >
              {renderPanel(true)}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop: collapsible, resizable side panel */}
      <motion.div
        initial={false}
        animate={{ width: fullscreen ? "100vw" : collapsed ? 48 : width }}
        transition={{ duration: resizing ? 0 : 0.25, ease: "easeInOut" }}
        className={`hidden lg:flex h-full border-l border-white/[0.06] bg-[#0d0f14] overflow-hidden shrink-0 ${
          fullscreen ? "fixed inset-0 z-50" : "relative"
        }`}
      >
        {collapsed ? (
          <div className="flex w-full flex-col items-center py-4 gap-3">
            <IconButton label="Open panel" onClick={() => setCollapsed(false)}>
              <PanelRightOpen size={16} />
            </IconButton>
            <div
              className="text-[10px] font-medium text-slate-600 tracking-widest uppercase whitespace-nowrap"
              style={{ writingMode: "vertical-lr", transform: "rotate(180deg)" }}
            >
              {artifact.title}
            </div>
          </div>
        ) : (
          <>
            {!fullscreen && (
              <div
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setResizing(true);
                }}
                onPointerMove={handleResize}
                onLostPointerCapture={() => setResizing(false)}
                className="absolute left-0 top-0 bottom-0 w-1.5 z-10 cursor-col-resize hover:bg-indigo-500/50 transition-colors"
              />
            )}
            {renderPanel(false)}
          </>
        )}
      </motion.div>
    </>
  );
}

export default Artifact;