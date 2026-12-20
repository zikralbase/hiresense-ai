import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../api";
import { useAuth } from "../AuthContext";

interface Message {
  id: number;
  role: string;
  content: string;
  created_at: string;
}

interface Interview {
  id: number;
  candidate_id: number;
  job_id: number;
  status: string;
  final_report: string | null;
  created_at: string;
  messages: Message[];
}

export default function InterviewChat() {
  const { id } = useParams();
  const { token } = useAuth();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const loadInterview = async () => {
    if (!token || !id) return;
    try {
      const res = await fetch(`${API_BASE_URL}/interviews/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Interview not found");
      const data = await res.json();
      setInterview(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterview();
  }, [token, id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [interview?.messages?.length, sending]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || sending || !token || !id) return;

    const content = input.trim();
    setInput("");
    setSending(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE_URL}/interviews/${id}/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Failed to send message");
      }

      const data = await res.json();

      // If the response includes the full transcript, use it.
      // If not, reload from the server so we always show the true state.
      if (data && data.messages) {
        setInterview(data);
      } else {
        await loadInterview();
      }
    } catch (err: any) {
      setError(err.message);
      await loadInterview();
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center transition-colors">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="card p-8 text-center max-w-md">
          <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Error</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">{error}</p>
          <Link to="/dashboard" className="btn-primary text-sm">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!interview) return null;

  const isCompleted = interview.status === "completed";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 transition-colors">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Link
            to="/dashboard"
            className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            ← Back to Dashboard
          </Link>
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              isCompleted
                ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                : "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60"
            }`}
          >
            {isCompleted ? "Completed" : "In Progress"}
          </span>
        </div>

        <div className="card overflow-hidden flex flex-col h-[75vh]">
          {/* Header */}
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
              AI
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 dark:text-white">
                AI Screening Interview
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Job #{interview.job_id} · Interview #{interview.id}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 dark:bg-slate-950/40">
            {interview.messages.map((m) => {
              const isAi = m.role === "assistant";
              return (
                <div
                  key={m.id}
                  className={`flex ${isAi ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      isAi
                        ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-sm"
                        : "bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-md"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input or Report */}
          {isCompleted ? (
            <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-emerald-50/50 dark:bg-emerald-950/20">
              <p className="font-bold text-emerald-800 dark:text-emerald-300 mb-2">
                ✅ Interview Completed — AI Evaluation Report
              </p>
              <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-sans max-h-56 overflow-y-auto">
                {interview.final_report}
              </pre>
            </div>
          ) : (
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              {error && (
                <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 px-3 py-2 rounded-lg mb-3 text-xs font-medium">
                  {error}
                </div>
              )}
              <div className="flex gap-2 items-end">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your answer… (Enter to send, Shift+Enter for new line)"
                  disabled={sending}
                  rows={1}
                  className="flex-1 resize-none px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition text-sm leading-relaxed"
                />
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending || !input.trim()}
                  className="btn-primary text-sm disabled:opacity-50 shrink-0"
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">
                Press Enter to send · Shift + Enter for a new line
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}