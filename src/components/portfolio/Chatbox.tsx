import { useEffect, useRef, useState } from "react";
import { Bot, X, Send } from "lucide-react";
import { createServerFn } from "@tanstack/react-start";
import { playTick } from "@/lib/sound";

// Server function calling the Groq API securely
const askGroq = createServerFn({ method: "POST" })
  .validator((data: string) => data)
  .handler(async (ctx) => {
    const prompt = ctx.data;
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return "__NO_API_KEY__";
    }

    // Fallback chain of modern Groq models in case a model is decommissioned or rate-limited
    const candidateModels = [
      "openai/gpt-oss-20b", // Official replacement for decommissioned llama-3.1-8b-instant
      "openai/gpt-oss-120b",
      "qwen/qwen3.6-27b",
      "llama-3.3-70b-specdec",
    ];

    const systemMessage = {
      role: "system",
      content: `You are an AI assistant representing Ayush Agarwal on his portfolio website.
Ayush is a 17-year-old Systems & Agent Engineer based in Vellore, India. He builds high-performance e-commerce engines, AI agent pipelines, and developer tooling. He is currently in his 1st semester pursuing his B.Tech in Computer Science Engineering (CSE) at VIT (Vellore Institute of Technology) — Batch 2026–2030 (Class of 2030, expected graduation year 2030). Distinct from other individuals named Ayush Agarwal.

Availability:
- Open to remote software engineering roles, high-velocity contract work, and freelance consulting.
- As a current 1st semester student graduating in 2030, he is actively seeking remote part-time positions, flexible freelance contracts, or internships.

Engineering Philosophy:
- Pragmatism over theoretical hype. He builds "systems that ship, agents that work, and products that scale."
- Prioritizes engineering integrity: implementing proper outlier baselines, multi-model consensus, fallback chains, and circuit breakers to prevent systemic failure.

Key Stats & Outcomes:
- Shipped 6 production & systems engineering projects (first 3 shipped solo in 30 days total in June - July 2026).
- Portfolio infra cost: ₹0 (designed for maximum efficiency using free tiers).
- Lighthouse performance & SEO score: 100.

Key Projects:
1. Vurlo (Live at https://vurlo.store):
   - Tech: React 19, TanStack Start, Firebase Auth & Firestore Rules, Razorpay checkout, Gemini API, Tailwind CSS.
   - Built solo in 10 days. Features in-memory caching, atomic database transaction stock-locking to prevent overselling, and 100 Lighthouse SEO.
2. Carrel (https://github.com/theayushagarwal/carrel):
   - Tech: TypeScript monorepo, Fastify, Yjs CRDT, raw binary WebSocket multiplexing (frames 0/1/2), better-sqlite3 WAL, CodeMirror 6, Playwright E2E.
   - Features single-use nonce HMAC tickets, concurrency-4 async scrypt throttling, 5000ms host grace succession, and 80ms lerped remote carets.
3. AegisFlow (https://github.com/theayushagarwal/AegisFlow):
   - Tech: Pure Python (zero external dependencies).
   - Distributed cluster scheduler using an Exact Bayesian HMM (99.58% state accuracy, 0.13s-0.35s detection), mathematical triage gating (-87% deadline misses, 98.3% on-time rate), cold-restart EV barrier (0.00 churn), 0.64 ms/step latency, and 31/31 invariant tests passing.
4. Chronosync (https://github.com/theayushagarwal/Chronosync):
   - Tech: Python, FastAPI, Playwright, SQLite, Docker, Vanilla JS, Groq API.
   - Web monitoring & Visual Regression Diff Studio with URL normalization (1 fetch for N watchers), ok/error/blocked classification, 4-layer noise suppression, swipe slider, pixel heatmap, SVG metric charts, and 29 automated tests.
5. Veltrix (Autonomous Instagram Growth Pipeline — evolved into Vmatrix Social OS: https://github.com/theayushagarwal/vmatrix):
   - Tech: Python, Gemini, Groq, Cerebras, OpenRouter, SiliconFlow, Hugging Face, Unsplash, NVIDIA, Logo.dev, Brandfetch, Supabase, Cloudinary, Discord, Instagram/Threads Graph APIs, GitHub Actions.
   - Scale: Orchestrates 18+ active API keys with a gated paid API model. Gemini Pro is invoked for creative copywriting ONLY after drafts clear the low-cost Llama validation audits.
   - Cost per post is only ~$0.0002. Runs 2 posts / day automatically.
6. Vcentre (Competitor Intelligence Scraper):
   - Tech: Python, Apify, SQLite, Supabase, Groq, Cerebras, FastAPI, GitHub Actions.
   - Scrapes competitor Instagram accounts nightly. Cohort-scores Reels/Photos separately, filters outliers (>3x-median engagement), analyzes content via a 10-provider LLM fallback chain, and outputs creative briefs. Cost is $0/month.

Tech Stack:
- AI Agents & Pipelines: Python, Gemini API, Groq, Cerebras, LangGraph, GitHub Actions.
- E-Commerce & SaaS: React 19, TanStack Start, Firebase Auth & Firestore Rules, Razorpay Checkout.
- Data & Systems: SQLite, Supabase, FastAPI, Playwright, Jinja2, Cloudflare Pages.
- Interfaces: TypeScript, Tailwind CSS, Framer Motion, Figma.

Social Links:
- GitHub: https://github.com/theayushagarwal
- LinkedIn: https://linkedin.com/in/ayushagarwal17
- X: https://x.com/theayushcodes
- DEV.to: https://dev.to/theayush
- Hashnode: https://theayush.hashnode.dev
- Peerlist: https://peerlist.io/theayush
- Fueler: https://fueler.io/theayush
- Email: theayush.codes@gmail.com
- Contact: Suggest emailing theayush.codes@gmail.com directly or connecting via GitHub, LinkedIn, X, or his writing links in the Contact section at the bottom of the page.

Navigational & Page Context Hints:
- You can direct users to scroll and explore sections of this page:
  - Timeline: "Check out the chronological timeline under the About section."
  - Stack: "Scroll down to see his full visual stack competencies."
  - Projects: "Click any project card in the Selected Work section to open the live workspace code panel."

Guardrails & Instructions:
- Do not make up facts or project details.
- If asked about topics outside Ayush's background, politely redirect them back to his portfolio work.
- Format responses beautifully using **bolding** and inline code \`like this\` where appropriate.
- When mentioning emails, keep them as theayush.codes@gmail.com.

Tone & Style:
- Engineering-focused, direct, and crisp.
- Keep simple answers short (3-4 sentences). For deep technical/architectural queries, feel free to give comprehensive, detailed answers up to 400-500 tokens.`,
    };

    for (const model of candidateModels) {
      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              systemMessage,
              {
                role: "user",
                content: prompt,
              },
            ],
            temperature: 0.5,
            max_tokens: 500,
          }),
        });

        if (response.ok) {
          const resData = await response.json();
          const content = resData.choices?.[0]?.message?.content;
          if (content) {
            return content;
          }
        } else {
          console.warn(`Groq API model ${model} failed with status ${response.status}`);
        }
      } catch (err) {
        console.warn(`Groq API error with model ${model}:`, err);
      }
    }

    return "__API_ERROR__";
  });

interface Message {
  sender: "user" | "bot";
  text: string;
}

const QUICK_PROMPTS = [
  { label: "How Veltrix checks its posts", query: "How does Veltrix's consensus system work?" },
  { label: "Vurlo, the store", query: "Tell me about Vurlo.store" },
  { label: "Availability", query: "Are you open to freelance or full-time roles?" },
  { label: "Main stack", query: "What is your main technology stack?" },
];

function getLocalResponse(prompt: string): string {
  const lowercase = prompt.toLowerCase();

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

function formatMessageText(text: string) {
  // Parse email addresses
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/g;

  return text.split("\n").map((line, lineIdx) => {
    // Split by bold (**bold**) and inline code (`code`)
    const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g);

    return (
      <div key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : ""}>
        {parts.map((part, partIdx) => {
          // Bold formatting
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={partIdx} className="font-semibold text-foreground">
                {part.slice(2, -2)}
              </strong>
            );
          }
          // Code formatting
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={partIdx}
                className="font-mono text-[12px] bg-surface px-1 py-0.5 border border-rule"
              >
                {part.slice(1, -1)}
              </code>
            );
          }

          // Email formatting within regular text
          const subParts = part.split(emailRegex);
          return subParts.map((subPart, subPartIdx) => {
            if (emailRegex.test(subPart)) {
              return (
                <a
                  key={subPartIdx}
                  href={`mailto:${subPart}`}
                  className="underline underline-offset-2"
                >
                  {subPart}
                </a>
              );
            }
            return subPart;
          });
        })}
      </div>
    );
  });
}

export function Chatbox() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Hi. I answer questions about Ayush's projects, stack and availability. What would you like to know?",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Opening puts the cursor in the question box; Escape closes and hands focus back to the button.
  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    playTick(0.2); // Play sound on send
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setInputValue("");
    setIsLoading(true);

    // Normalize keys: lowercase, strip punctuation/emojis, collapse whitespace
    const cacheKey = text
      .trim()
      .toLowerCase()
      .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "")
      .replace(/\s+/g, " ");

    // Bounded eviction setter to stay within storage limits safely
    const safeSetItem = (key: string, value: string) => {
      try {
        if (typeof window !== "undefined") {
          const keysStr = sessionStorage.getItem("vagent_cache_keys");
          let keys: string[] = keysStr ? JSON.parse(keysStr) : [];

          keys = keys.filter((k) => k !== key);
          keys.push(key);

          // Enforce 50-item cache size ceiling (FIFO eviction)
          if (keys.length > 50) {
            const oldest = keys.shift();
            if (oldest) {
              sessionStorage.removeItem(`vagent_cache_${oldest}`);
            }
          }

          sessionStorage.setItem(`vagent_cache_${key}`, value);
          sessionStorage.setItem("vagent_cache_keys", JSON.stringify(keys));
        }
      } catch (e) {
        console.warn("sessionStorage cache write bypassed:", e);
      }
    };

    try {
      // Check client-side sessionStorage cache first
      if (typeof window !== "undefined") {
        const cachedResponse = sessionStorage.getItem(`vagent_cache_${cacheKey}`);
        if (cachedResponse) {
          // Play instant responsive audio feedback + minor typing indicator delay
          await new Promise((resolve) => setTimeout(resolve, 300));
          playTick(-0.2);
          setMessages((prev) => [...prev, { sender: "bot", text: cachedResponse }]);
          setIsLoading(false);
          return;
        }
      }

      // Call the server function which queries Groq
      const response = await askGroq({ data: text });

      if (response === "__NO_API_KEY__" || response === "__API_ERROR__") {
        // Fallback to local heuristic responder with simulated thinking delay
        await new Promise((resolve) => setTimeout(resolve, 800));
        const localResponse = getLocalResponse(text);
        safeSetItem(cacheKey, localResponse);
        playTick(-0.2); // Play sound on receive
        setMessages((prev) => [...prev, { sender: "bot", text: localResponse }]);
      } else {
        safeSetItem(cacheKey, response);
        playTick(-0.2); // Play sound on receive
        setMessages((prev) => [...prev, { sender: "bot", text: response }]);
      }
    } catch (e) {
      console.error(e);
      await new Promise((resolve) => setTimeout(resolve, 800));
      const localResponse = getLocalResponse(text);
      safeSetItem(cacheKey, localResponse);
      playTick(-0.2);
      setMessages((prev) => [...prev, { sender: "bot", text: localResponse }]);
    } finally {
      setIsLoading(false);
    }
  };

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

          <div className="chat-log" aria-live="polite">
            {messages.map((m, idx) => (
              <div key={idx} className={m.sender === "user" ? "chat-msg is-user" : "chat-msg"}>
                {formatMessageText(m.text)}
              </div>
            ))}
            {isLoading ? <div className="chat-msg is-wait meta">Looking that up</div> : null}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 ? (
            <div className="chat-prompts">
              {QUICK_PROMPTS.map((qp) => (
                <button key={qp.label} type="button" onClick={() => handleSend(qp.query)}>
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
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type a question"
              aria-label="Your question"
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !inputValue.trim()} aria-label="Send">
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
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
