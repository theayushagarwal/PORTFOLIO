import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Bot, X, Send } from "lucide-react";
import { playTick } from "@/lib/sound";
import { PROFILE } from "@/lib/site-data";

/*
 * The site's AI agent. Mounted once in the root layout, so the conversation survives moving
 * between pages; it is also kept in sessionStorage for reloads. Answers stream from /api/chat.
 */

interface Message {
  sender: "user" | "bot";
  text: string;
}

const GREETING: Message = {
  sender: "bot",
  text: "Hi. I answer questions about Ayush's projects, stack and availability. What would you like to know?",
};

const STORE = "vagent_chat_v2";
const HISTORY_TURNS = 8;

type Prompt = { label: string; query: string };

const HOME_PROMPTS: Prompt[] = [
  { label: "Which project should I look at?", query: "Which of your projects should I look at first?" },
  { label: "How Veltrix checks its posts", query: "How does Veltrix's consensus system work?" },
  { label: "Vurlo, the store", query: "Tell me about Vurlo.store" },
  { label: "Availability", query: "Are you open to freelance or full-time roles?" },
];

/* On a case study the suggestions are about that system. */
const PAGE_PROMPTS: Record<string, Prompt[]> = {
  vurlo: [
    { label: "How it stops overselling", query: "How does Vurlo stop two people buying the last item?" },
    { label: "Payment checks", query: "How does Vurlo verify Razorpay payments?" },
    { label: "Built in 10 days?", query: "How did Ayush build Vurlo in 10 days?" },
  ],
  veltrix: [
    { label: "How posts get checked", query: "How does Veltrix's consensus system work?" },
    { label: "Cost per post", query: "How does Veltrix keep the cost per post so low?" },
    { label: "What if a model fails", query: "What happens in Veltrix when an AI provider fails?" },
  ],
  vcentre: [
    { label: "How outliers are found", query: "How does Vcentre decide which competitor posts are outliers?" },
    { label: "The LLM fallback chain", query: "How does Vcentre's 10-provider fallback chain work?" },
    { label: "Why it costs $0", query: "How does Vcentre run for $0 a month?" },
  ],
  carrel: [
    { label: "How editing syncs", query: "How does Carrel keep everyone's edits in sync?" },
    { label: "Host handover", query: "What happens in Carrel when the host leaves?" },
    { label: "Security", query: "How does Carrel authenticate WebSocket connections?" },
  ],
  aegisflow: [
    { label: "What the HMM does", query: "What does the Bayesian HMM in AegisFlow do?" },
    { label: "Fewer missed deadlines", query: "How does AegisFlow cut deadline misses by 87%?" },
    { label: "How it's tested", query: "What are AegisFlow's 31 invariant tests?" },
  ],
  chronosync: [
    { label: "Ignoring noise", query: "How does Chronosync ignore changes like clocks and tokens?" },
    { label: "The diff studio", query: "What does Chronosync's Diff Studio show?" },
    { label: "One fetch for many", query: "How does Chronosync fetch a URL once for many watchers?" },
  ],
};

const pageSlug = (path: string) => /^\/projects\/([a-z]+)/.exec(path)?.[1];

function getLocalResponse(prompt: string): string {
  const lowercase = prompt.toLowerCase();

  if (/which (of your )?projects?|where (should i|do i) start|look at first/.test(lowercase)) {
    return [
      "Depends on what you care about most:",
      "- Backend reliability: [AegisFlow](/projects/aegisflow), a scheduler with 31 invariants and a recovery ramp.",
      "- AI agents: [Veltrix](/projects/veltrix), a multi-model pipeline where two models must agree before a post ships.",
      "- Real-time collaboration: [Carrel](/projects/carrel), a CRDT code editor with host handover.",
      "- Full-stack commerce: [Vurlo](/projects/vurlo), a live store with Razorpay and atomic stock locks.",
      "- Testing tools: [Chronosync](/projects/chronosync), a visual regression studio.",
      "Tell me which one fits and I'll go deeper.",
    ].join("\n");
  }

  if (
    lowercase.includes("veltrix") ||
    lowercase.includes("consensus") ||
    lowercase.includes("instagram")
  ) {
    return "Veltrix is an autonomous Instagram account that designs slides and publishes posts twice a day. It uses an adversarial consensus loop: Gemini drafts content, and Groq + Cerebras act as independent auditors. Headless Playwright renders carousels at full resolution.";
  }
  if (
    lowercase.includes("carrel") ||
    lowercase.includes("crdt") ||
    lowercase.includes("yjs") ||
    lowercase.includes("collaborative")
  ) {
    return "Carrel is a real-time collaborative code & notes workspace built as a TypeScript monorepo (Fastify, Yjs CRDT, CodeMirror 6, SQLite WAL). It multiplexes binary WebSocket frames (sync, awareness, control) with single-use HMAC tickets, concurrency-4 scrypt throttling, and 80ms lerped remote carets.";
  }
  if (
    lowercase.includes("aegis") ||
    lowercase.includes("scheduler") ||
    lowercase.includes("hmm") ||
    lowercase.includes("cluster")
  ) {
    return "AegisFlow is a zero-dependency Python cluster scheduler powered by an Exact Bayesian Hidden Markov Model. It infers hidden node health in 0.13–0.35 steps with 99.58% accuracy, cuts deadline misses by 87% (98.3% on-time), runs at 0.64 ms/step, and passes 31/31 system invariants.";
  }
  if (
    lowercase.includes("chrono") ||
    lowercase.includes("diff") ||
    lowercase.includes("monitor") ||
    lowercase.includes("regression")
  ) {
    return "Chronosync is an autonomous FastAPI + Playwright web monitoring and visual regression Diff Studio. It deduplicates normalized URLs across watchers, suppresses dynamic clock/CSRF noise across 4 layers with 2-check persistence, and renders swipe sliders, pixel heatmaps, and SVG price charts.";
  }
  if (
    lowercase.includes("vurlo") ||
    lowercase.includes("e-commerce") ||
    lowercase.includes("saas")
  ) {
    return "Vurlo (vurlo.store) is a full-stack e-commerce SaaS platform built solo in 10 days. It handles Razorpay checkouts, granular Firebase security rules, and atomic database transaction stock-locking to prevent overselling.";
  }
  if (
    lowercase.includes("vcentre") ||
    lowercase.includes("scraper") ||
    lowercase.includes("competitor")
  ) {
    return "Vcentre scrapes competitor Instagram accounts nightly. It isolates Reel/Photo engagement baselines, filters outliers using a 3x-median floor, analyses content via a 10-provider LLM fallback chain, and runs a closed-loop performance feedback job.";
  }
  if (
    lowercase.includes("stack") ||
    lowercase.includes("tech") ||
    lowercase.includes("languages") ||
    lowercase.includes("framework")
  ) {
    return "Ayush's main stack is TypeScript, React 19, TanStack Start, Python, Supabase, SQLite, and Playwright. For AI/Agents, he uses Gemini, Groq, Cerebras, and LangGraph.";
  }
  if (
    lowercase.includes("hire") ||
    lowercase.includes("work") ||
    lowercase.includes("contact") ||
    lowercase.includes("freelance") ||
    lowercase.includes("email")
  ) {
    return "Ayush is available for remote roles, internships, and contract work! Email him directly at theayush.codes@gmail.com or connect via GitHub and LinkedIn in the Contact section at the bottom of the page.";
  }
  if (
    lowercase.includes("age") ||
    lowercase.includes("years old") ||
    lowercase.includes("college") ||
    lowercase.includes("vit")
  ) {
    return "Ayush is 17 years old and currently in his 1st semester studying Computer Science Engineering (CSE) at VIT Vellore (Batch 2026–2030, Class of 2030, graduating in 2030).";
  }
  return "I'm Ayush's virtual agent. I can tell you about Vurlo, Carrel, AegisFlow, Chronosync, Veltrix, Vcentre, his tech stack, or his availability! Try clicking one of the quick prompt chips or ask me a specific question.";
}


/* Inline markdown the agent uses: **bold**, `code`, [label](link) and email addresses. */
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|<https:\/\/[^>\s]+>|https:\/\/[^\s)<>]+[^\s)<>.,;:!?]|[a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]{2,})/g;

function renderInline(line: string) {
  return line.split(INLINE).map((part, i) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      // Only the site's own pages and https links; anything else stays plain text.
      if (/^\/projects\/[a-z]+$/.test(href)) {
        return (
          <Link key={i} to={href as never}>
            {label}
          </Link>
        );
      }
      if (/^\/#[a-z]+$/.test(href)) {
        return (
          <Link key={i} to="/" hash={href.slice(2)}>
            {label}
          </Link>
        );
      }
      if (/^https:\/\//.test(href)) {
        return (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        );
      }
      return label;
    }
    const bare = /^<?(https:\/\/[^>\s]+)>?$/.exec(part);
    if (bare) {
      const url = bare[1];
      return (
        <a key={i} href={url} target="_blank" rel="noopener noreferrer">
          {url.replace(/^https:\/\//, "").replace(/\/$/, "")}
        </a>
      );
    }
    if (part.includes("@") && /^[^\s]+@[^\s]+$/.test(part)) {
      return (
        <a key={i} href={`mailto:${part}`}>
          {part}
        </a>
      );
    }
    return part;
  });
}

function formatMessageText(text: string) {
  return text.split("\n").map((line, idx) => {
    const item = /^\s*[-*•]\s+(.*)$/.exec(line);
    if (item) {
      return (
        <p key={idx} className="chat-li">
          {renderInline(item[1])}
        </p>
      );
    }
    return (
      <p key={idx} className={line.trim() ? undefined : "chat-gap"}>
        {renderInline(line)}
      </p>
    );
  });
}

function loadChat(): { messages: Message[]; open: boolean } {
  try {
    const raw = sessionStorage.getItem(STORE);
    if (raw) {
      const data = JSON.parse(raw) as { messages?: Message[]; open?: boolean };
      if (Array.isArray(data.messages) && data.messages.length) return { messages: data.messages, open: !!data.open };
    }
  } catch {
    /* storage blocked */
  }
  return { messages: [GREETING], open: false };
}

const cacheKeyFor = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "")
    .replace(/\s+/g, " ");

function readCache(key: string) {
  try {
    return sessionStorage.getItem(`vagent_cache_${key}`);
  } catch {
    return null;
  }
}

function writeCache(key: string, value: string) {
  try {
    const keys: string[] = JSON.parse(sessionStorage.getItem("vagent_cache_keys") ?? "[]").filter((k: string) => k !== key);
    keys.push(key);
    while (keys.length > 50) sessionStorage.removeItem(`vagent_cache_${keys.shift()}`);
    sessionStorage.setItem(`vagent_cache_${key}`, value);
    sessionStorage.setItem("vagent_cache_keys", JSON.stringify(keys));
  } catch {
    /* storage full or blocked */
  }
}

export function Chatbox() {
  const path = useLocation({ select: (l) => l.pathname });
  const slug = pageSlug(path);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const restored = useRef(false);
  const quietOpen = useRef(false); // reopened from storage: don't steal focus on page load
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Restore after hydration (sessionStorage does not exist on the server), then keep it saved.
  useEffect(() => {
    const saved = loadChat();
    setMessages(saved.messages);
    quietOpen.current = saved.open;
    setIsOpen(saved.open);
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current || streaming) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ messages: messages.slice(-40), open: isOpen }));
    } catch {
      /* storage blocked */
    }
  }, [messages, isOpen, streaming]);

  // Opening puts the cursor in the question box; Escape closes and hands focus back to the button.
  useEffect(() => {
    if (!isOpen) return;
    if (quietOpen.current) quietOpen.current = false;
    else inputRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // Keep the newest text in view inside the log, without scrolling the page.
  useEffect(() => {
    const log = logRef.current;
    if (isOpen && log) log.scrollTop = log.scrollHeight;
  }, [messages, isOpen, isLoading]);

  const appendBot = (text: string) => setMessages((prev) => [...prev, { sender: "bot", text }]);

  const handleSend = async (text: string) => {
    const question = text.trim().slice(0, 600);
    if (!question || isLoading) return;

    playTick(0.2);
    const history = [...messages, { sender: "user" as const, text: question }];
    setMessages(history);
    setInputValue("");
    setIsLoading(true);

    // A first question with no context can be answered from this visit's cache.
    const firstQuestion = !messages.some((m) => m.sender === "user");
    const key = cacheKeyFor(question);
    const cached = firstQuestion && !slug ? readCache(key) : null;
    if (cached) {
      await new Promise((r) => setTimeout(r, 250));
      playTick(-0.2);
      appendBot(cached);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          page: slug,
          messages: history
            .filter((m) => m !== GREETING && m.text !== GREETING.text)
            .slice(-HISTORY_TURNS)
            .map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: m.text })),
        }),
      });

      if (res.status === 429 || res.status === 400 || res.status === 413) {
        const { error } = (await res.json().catch(() => ({}))) as { error?: string };
        appendBot(error ?? "Something went wrong. Try again in a moment.");
        return;
      }
      if (!res.ok || !res.body) throw new Error(`chat ${res.status}`);

      // Stream the answer into a new message as it arrives.
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      setMessages((prev) => [...prev, { sender: "bot", text: "" }]);
      setIsLoading(false);
      setStreaming(true);
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        const shown = answer;
        setMessages((prev) => [...prev.slice(0, -1), { sender: "bot", text: shown }]);
      }
      if (!answer.trim()) throw new Error("empty answer");
      playTick(-0.2);
      if (firstQuestion && !slug) writeCache(key, answer);
    } catch (e) {
      console.warn("Chat fell back to built-in answers:", e);
      const local = getLocalResponse(question);
      setMessages((prev) => {
        const base = prev.at(-1)?.sender === "bot" && !prev.at(-1)?.text ? prev.slice(0, -1) : prev;
        return [...base, { sender: "bot", text: local }];
      });
      playTick(-0.2);
    } finally {
      setIsLoading(false);
      setStreaming(false);
    }
  };

  const prompts = (slug && PAGE_PROMPTS[slug]) || HOME_PROMPTS;
  const asked = messages.some((m) => m.sender === "user");
  const busy = isLoading || streaming;

  return (
    <div className="chat">
      {isOpen ? (
        <div className="chat-panel" role="dialog" aria-label="Ask about Ayush's work">
          <div className="chat-head">
            <span className="chat-title">Ask my AI agent</span>
            <span className="meta">Answers come from my project notes</span>
            <button type="button" className="chat-close" aria-label="Close chat" onClick={() => setIsOpen(false)}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div ref={logRef} className="chat-log" aria-live="polite" aria-busy={busy}>
            {messages.map((m, idx) => (
              <div key={idx} className={m.sender === "user" ? "chat-msg is-user" : "chat-msg"}>
                {formatMessageText(m.text)}
              </div>
            ))}
            {isLoading ? <div className="chat-msg is-wait meta">Looking that up</div> : null}
          </div>

          {!asked || slug ? (
            <div className="chat-prompts">
              {prompts.map((qp) => (
                <button key={qp.label} type="button" disabled={busy} onClick={() => handleSend(qp.query)}>
                  {qp.label}
                </button>
              ))}
            </div>
          ) : null}

          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputValue);
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              maxLength={600}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type a question"
              aria-label="Your question"
              disabled={busy}
            />
            <button type="submit" disabled={busy || !inputValue.trim()} aria-label="Send">
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
          <p className="chat-foot meta">
            Answers are AI-written and can be wrong. Still have a question?{" "}
            <a href={`mailto:${PROFILE.email}`}>Email me</a>
          </p>
        </div>
      ) : null}

      <button
        ref={toggleRef}
        type="button"
        className="chat-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close AI chat" : "Ask AI about my work"}
      >
        {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Bot className="h-5 w-5" aria-hidden="true" />}
        <span className="chat-toggle-label">{isOpen ? "Close" : "Ask AI"}</span>
      </button>
    </div>
  );
}
