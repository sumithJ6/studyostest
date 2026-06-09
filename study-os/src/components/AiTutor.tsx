import { useState, useEffect, useRef } from "react";
import {
  Send,
  Bot,
  Loader2,
  Upload,
  Trash2,
  Zap,
  Volume2,
  VolumeX,
  MessageSquarePlus,
  MessageSquare,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../lib/AuthContext";
import MicrophoneButton from "./MicrophoneButton";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
import { WidgetRenderer } from "./AiWidgets";

type Message = { id: string; role: "user" | "assistant"; text: string };
type Session = {
  id: string;
  title: string;
  updatedAt: number;
  messages: Message[];
};

const IMPRESSIVE_FEATURES: any[] = [];

export default function AiTutor() {
  const { user } = useAuth();

  const [sessions, setSessions] = useState<Session[]>(() => {
    const stored = localStorage.getItem(`ai_sessions_${user?.id || "guest"}`);
    if (stored) return JSON.parse(stored);
    return [
      {
        id: "default",
        title: "New Session",
        updatedAt: Date.now(),
        messages: [
          {
            id: "1",
            role: "assistant",
            text: "Hello! I am your AI study assistant. You can ask me to summarize notes, explain topics, or help you brainstorm.",
          },
        ],
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(
    sessions[0]?.id || "default",
  );

  const currentSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = currentSession?.messages || [];

  const updateSessionMessages = (newMessages: Message[], newTitle?: string) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: newMessages,
            title:
              newTitle ||
              (s.title === "New Session" && newMessages.length > 1
                ? newMessages[1].text.substring(0, 30) + "..."
                : s.title),
            updatedAt: Date.now(),
          };
        }
        return s;
      }),
    );
  };

  useEffect(() => {
    localStorage.setItem(
      `ai_sessions_${user?.id || "guest"}`,
      JSON.stringify(sessions),
    );
  }, [sessions, user]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const AI_MODELS = [
      { id: "meta/llama-4-maverick-17b-128e-instruct", name: "Llama 4 Maverick (17B)" },
      { id: "google/gemma-4-31b-it", name: "Gemma 4 (31B)" },
      { id: "mistralai/mistral-large-3-675b-instruct-2512", name: "Mistral Large 3 (675B)" },
      { id: "deepseek-ai/deepseek-v4-pro", name: "DeepSeek V4 Pro" },
      { id: "moonshotai/kimi-k2.6", name: "Kimi K2.6" }
  ];
  const [selectedModel, setSelectedModel] = useState<string>(AI_MODELS[0].id);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const createNewSession = () => {
    const newSession: Session = {
      id: Date.now().toString(),
      title: "New Session",
      updatedAt: Date.now(),
      messages: [
        {
          id: "1",
          role: "assistant",
          text: "Hello! I am your AI study assistant. You can ask me to summarize notes, explain topics, or help you brainstorm.",
        },
      ],
    };
    setSessions([newSession, ...sessions]);
    setActiveSessionId(newSession.id);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this chat session?")) {
      const newSessions = sessions.filter((s) => s.id !== id);
      if (newSessions.length === 0) {
        const freshSession = {
          id: Date.now().toString(),
          title: "New Session",
          updatedAt: Date.now(),
          messages: [
            {
              id: "1",
              role: "assistant" as const,
              text: "Hello! I am your AI study assistant.",
            },
          ],
        };
        setSessions([freshSession]);
        setActiveSessionId(freshSession.id);
      } else {
        setSessions(newSessions);
        if (activeSessionId === id) {
          setActiveSessionId(newSessions[0].id);
        }
      }
    }
  };

  const speakText = (text: string) => {
    window.speechSynthesis.cancel();

    // Clean text by removing code blocks, json blocks, and markdown before speaking
    const cleanText = text
      .replace(
        /```json[\s\S]*?```/g,
        " Here is an interactive widget for you. ",
      )
      .replace(/```[\s\S]*?```/g, " I provided a code block. ")
      .replace(/[*#]/g, "")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.volume = user?.soundVolume ? user.soundVolume / 100 : 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");

    const newMessages = [
      ...messages,
      { id: Date.now().toString(), role: "user" as const, text: userMsg },
    ];
    updateSessionMessages(newMessages);
    setLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.text,
      }));

      const res = await axios.post("/api/chat", {
        message: userMsg,
        messages: apiMessages,
        modelName: selectedModel,
      });
      const botResponse =
        res.data?.choices?.[0]?.message?.content ||
        "I couldn't generate a response.";

      updateSessionMessages([
        ...newMessages,
        {
          id: Date.now().toString() + "b",
          role: "assistant",
          text: botResponse,
        },
      ]);
    } catch (e) {
      const errorMsg = "Error connecting to AI Tutor. Please try again.";
      updateSessionMessages([
        ...newMessages,
        { id: Date.now().toString() + "b", role: "assistant", text: errorMsg },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const processFileContent = async (text: string, filename: string) => {
      const summarizeMsg = `I have uploaded a document: "${filename}". Please provide a concise summary focusing on key concepts, definitions, and important dates to aid in quick review. Here is the text:\n\n${text}`;

      // Append user intent to messages
      const tempMsg = {
        id: Date.now().toString(),
        role: "user" as const,
        text: `[System]: Auto-Summarizing uploaded file "${filename}"...`,
      };
      const newMessages = [...messages, tempMsg];
      updateSessionMessages(newMessages);
      setLoading(true);

      try {
        const apiMessages = [
          ...newMessages,
          { role: "user" as const, text: summarizeMsg },
        ].map((m) => ({ role: m.role, content: m.text }));
        const res = await axios.post("/api/chat", {
          message: summarizeMsg,
          messages: apiMessages,
          modelName: selectedModel,
        });
        const botResponse =
          res.data?.choices?.[0]?.message?.content ||
          "I couldn't generate a summary.";

        updateSessionMessages([
          ...newMessages,
          {
            id: Date.now().toString() + "b",
            role: "assistant",
            text: botResponse,
          },
        ]);
      } catch (err) {
        updateSessionMessages([
          ...newMessages,
          {
            id: Date.now().toString() + "b",
            role: "assistant",
            text: "Error summarizing document.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    if (file.type === "application/pdf") {
      const formData = new FormData();
      formData.append("pdfFile", file);
      setLoading(true);
      axios
        .post("/api/extract-pdf", formData)
        .then((res) => processFileContent(res.data.text, file.name))
        .catch((err) => {
          console.error(err);
          alert("Failed to parse PDF");
          setLoading(false);
        });
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result;
        if (typeof content === "string") {
          processFileContent(content, file.name);
        }
      };
      reader.readAsText(file);
    }
    e.target.value = ""; // Reset input
  };

  const clearChat = () => {
    updateSessionMessages([
      {
        id: Date.now().toString(),
        role: "assistant",
        text: "Chat history cleared! How can I help you next?",
      },
    ]);
  };

  const renderMessageContent = (text: string) => {
    const parts = text.split(/(```json\s*\{[\s\S]*?\}\s*```)/g);
    return parts.map((part, index) => {
      if (part.startsWith("```json")) {
        try {
          const jsonStr = part.replace(/^```json\s*/, "").replace(/```$/, "");
          const obj = JSON.parse(jsonStr);
          if (obj.type && obj.data) {
            return <WidgetRenderer key={index} widget={obj} />;
          }
        } catch (e) {
          // If JSON is invalid, fall through and render as normal markdown text
        }
      }
      return (
        <div
          key={index}
          className="markdown-body prose dark:prose-invert max-w-none"
        >
          <Markdown
            remarkPlugins={[remarkMath, remarkGfm]}
            rehypePlugins={[rehypeRaw, rehypeKatex]}
            components={{
              p: ({ children }) => (
                <p className="mb-3 last:mb-0 leading-relaxed font-normal">
                  {children}
                </p>
              ),
              h1: ({ children }) => (
                <h1 className="text-xl font-bold mb-3 mt-4 pb-1 tracking-tight">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-lg font-bold mb-2 mt-3 tracking-tight">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-base font-bold mb-1 mt-2 tracking-tight">
                  {children}
                </h3>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>
              ),
              li: ({ children }) => <li className="font-normal">{children}</li>,
              strong: ({ children }) => (
                <strong className="font-bold text-blue-600 dark:text-blue-400">
                  {children}
                </strong>
              ),
              em: ({ children }) => <em className="italic">{children}</em>,
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-zinc-300 dark:border-zinc-700 pl-4 italic my-3 text-zinc-600 dark:text-zinc-400 py-1">
                  {children}
                </blockquote>
              ),
              table: ({ children }) => (
                <div className="overflow-x-auto">
                  <table className="border-collapse border border-zinc-200 dark:border-zinc-800 w-full mb-3 text-sm">
                    {children}
                  </table>
                </div>
              ),
              th: ({ children }) => (
                <th className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 px-4 py-2 font-semibold text-left">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border border-zinc-200 dark:border-zinc-800 px-4 py-2 font-normal">
                  {children}
                </td>
              ),
              code({ className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || "");
                return !match ? (
                  <code
                    className="bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded font-mono text-xs font-medium border border-zinc-200 dark:border-zinc-700 break-words"
                    {...props}
                  >
                    {children}
                  </code>
                ) : (
                  <pre className="bg-zinc-950 text-zinc-100 p-4 border border-zinc-800 rounded-xl my-3 overflow-x-auto font-mono text-xs leading-normal">
                    <code className={className} {...props}>
                      {children}
                    </code>
                  </pre>
                );
              },
            }}
          >
            {part
              .split("\\(")
              .join("$")
              .split("\\)")
              .join("$")
              .split("\\[")
              .join("$$")
              .split("\\]")
              .join("$$")}
          </Markdown>
        </div>
      );
    });
  };

  return (
    <div className="flex h-full w-full mx-auto border sm:border-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl my-4 overflow-hidden shadow-sm">
      {/* Sidebar for Sessions */}
      <div className="w-64 border-r sm:border-r-2 border-zinc-200 dark:border-zinc-800 flex flex-col bg-[#F8F9FA] dark:bg-zinc-950 shrink-0">
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="text-lg font-bold">History</h2>
          <button
            onClick={createNewSession}
            className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition"
            title="New Chat"
          >
            <MessageSquarePlus size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto w-full">
          {sessions.map((s) => (
            <div
              key={s.id}
              onClick={() => setActiveSessionId(s.id)}
              className={`p-3 border-b border-zinc-100 dark:border-zinc-800/50 flex items-center justify-between cursor-pointer transition group ${activeSessionId === s.id ? "bg-zinc-200/50 dark:bg-zinc-800" : "hover:bg-zinc-100 dark:hover:bg-zinc-800/50"}`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <MessageSquare size={14} className="shrink-0 text-zinc-500" />
                <span className="text-sm font-medium truncate text-zinc-700 dark:text-zinc-300">
                  {s.title}
                </span>
              </div>
              <button
                onClick={(e) => deleteSession(s.id, e)}
                className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition text-zinc-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-white dark:bg-zinc-900 w-full shrink-0">
          <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Bot size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  NVIDIA NIM Tutor
                </h2>
                <div className="mt-1">
                    <select 
                        value={selectedModel} 
                        onChange={(e) => setSelectedModel(e.target.value)}
                        className="text-xs font-bold text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md px-2 py-1 outline-none"
                    >
                        {AI_MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                </div>
              </div>
          </div>
          <div className="sm:ml-auto flex gap-2 w-full justify-end sm:w-auto">
            <button
              onClick={clearChat}
              className="p-2 rounded-lg bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition"
              title="Clear Context"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-white dark:bg-zinc-900">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-[15px] leading-relaxed ${
                  m.role === "user"
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-bl-none"
                }`}
              >
                {m.role === "user" ? (
                  <div className="whitespace-pre-wrap">{m.text}</div>
                ) : (
                  <div className="group relative">
                    {renderMessageContent(m.text)}
                    {m.status !== "pending" && (
                        <button
                          onClick={() => speakText(m.text)}
                          className="absolute -right-8 -top-2 p-1.5 text-zinc-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition bg-zinc-100 dark:bg-zinc-800 rounded-lg shadow-sm"
                          title="Read Aloud"
                        >
                          <Volume2 size={16} />
                        </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-zinc-100 dark:bg-zinc-800 rounded-2xl rounded-bl-none px-4 py-3 text-zinc-600 dark:text-zinc-400 flex items-center gap-2 text-sm font-medium">
                <Loader2 className="animate-spin" size={16} /> Thinking...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={sendMessage}
          className={`p-4 border-t border-zinc-200 dark:border-zinc-800 w-full shrink-0 ${user?.theme === "dark" ? "bg-zinc-900" : "bg-white"}`}
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className={`flex-1 px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition text-sm ${user?.theme === "dark" ? "border-zinc-700 bg-zinc-800 text-white placeholder-zinc-500" : "border-zinc-200 bg-white placeholder-zinc-400"}`}
            />
            <label
              title="Upload from Device"
              className={`cursor-pointer flex items-center justify-center p-2.5 rounded-xl border transition ${user?.theme === "dark" ? "border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700" : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"}`}
            >
              <input
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept=".txt,.pdf,.md,.csv,.json"
              />
              <Upload size={20} />
            </label>
            <MicrophoneButton
              onTranscription={(text) =>
                setInput((prev) => prev + (prev ? " " : "") + text)
              }
              className="!p-2.5 !rounded-xl !border !border-zinc-200 dark:!border-zinc-700"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-50 disabled:hover:bg-blue-600"
            >
              <Send size={20} />
            </button>
          </div>
          {/* Tools removed as per user request */}
        </form>
      </div>
    </div>
  );
}
