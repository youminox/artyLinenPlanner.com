"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { detectAmazonRegion } from "@/lib/amazon";

const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/partylinenplanner-chat";

const STORAGE_VISITOR_KEY = "plp_chat_visitor_v1";
const STORAGE_SESSION_KEY = "plp_chat_session_v1";
const STORAGE_MESSAGES_KEY = "plp_chat_messages_v1";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

const QUICK_PROMPTS = [
  '60" round table, 30" height, floor-length drop?',
  '8ft banquet table for 36" buffet height',
  "Spun polyester vs linen blend for 150 guests",
  "Outdoor windy event tablecloth clips & weights",
];

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [visitorId, setVisitorId] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let vid = localStorage.getItem(STORAGE_VISITOR_KEY);
    if (!vid) {
      vid = `plp_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      localStorage.setItem(STORAGE_VISITOR_KEY, vid);
    }
    setVisitorId(vid);

    const savedSession = localStorage.getItem(STORAGE_SESSION_KEY);
    if (savedSession) setSessionId(savedSession);

    try {
      const savedMsgs = JSON.parse(localStorage.getItem(STORAGE_MESSAGES_KEY) || "[]");
      if (Array.isArray(savedMsgs) && savedMsgs.length > 0) {
        setMessages(savedMsgs);
      }
    } catch {
      // ignore
    }

    fetch(`${CHAT_ENDPOINT}?mode=config`)
      .then((r) => r.json())
      .then((cfg) => {
        if (typeof cfg.is_enabled === "boolean") setIsEnabled(cfg.is_enabled);
        if (cfg.welcome_message) {
          setMessages((prev) =>
            prev.length === 0
              ? [
                  {
                    id: "welcome",
                    role: "assistant",
                    content: cfg.welcome_message,
                    createdAt: new Date().toISOString(),
                  },
                ]
              : prev
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages.slice(-30)));
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          visitor_id: visitorId || "anon",
          session_id: sessionId,
          page_url: window.location.href,
          region: detectAmazonRegion(),
          message: trimmed,
        }),
      });
      const data = await res.json();
      if (data.session_id) {
        setSessionId(data.session_id);
        localStorage.setItem(STORAGE_SESSION_KEY, data.session_id);
      }
      const replyText =
        data.reply ||
        data.error ||
        'Share your table diameter or length and table height (30", 36", or 42") and I will size it for you.';
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: replyText,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: "Connection error. Please try again in a moment.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  if (!isEnabled) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="mb-3 flex h-[470px] w-[340px] flex-col overflow-hidden rounded-2xl border border-[#e7dfd3] bg-white shadow-2xl sm:w-[380px]">
          <div className="flex items-center justify-between bg-[#1f4d3a] px-4 py-3 text-white">
            <div>
              <p className="font-display text-sm font-bold">PartyLinenPlanner Advisor</p>
              <p className="text-[11px] text-white/75">Table sizing, heights &amp; budget help</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-lg px-2 py-1 text-xs text-white/80 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#fcfaf7] p-3.5 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#1f4d3a] text-white"
                      : "border border-[#e7dfd3] bg-white text-[#1a1815]"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {messages.length <= 1 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5c554c]">
                  Quick questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-[#e7dfd3] bg-white px-2.5 py-1 text-left text-xs text-[#1f4d3a] hover:border-[#b8893a]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="text-xs italic text-[#5c554c]">Calculating linen options...</div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#e7dfd3] bg-white p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about table size, drop, or fabric..."
              className="flex-1 rounded-xl border border-[#e7dfd3] px-3 py-2 text-sm text-[#1a1815] focus:border-[#1f4d3a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-xl bg-[#1f4d3a] px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-[#1f4d3a] px-4 py-3 font-display text-sm font-bold text-white shadow-xl transition hover:bg-[#153628]"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#c99a49]" />
        {isOpen ? "Close Advisor" : "Linen Sizing Chat"}
      </button>
    </div>
  );
}
