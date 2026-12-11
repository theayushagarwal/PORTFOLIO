import { createFileRoute } from "@tanstack/react-router";
import { LIMITS, clientIp, parseChatBody, rateLimit, sameOrigin, streamAnswer } from "@/lib/chat-server";

/**
 * POST /api/chat: the portfolio agent. Same-site only, rate-limited per visitor, input capped,
 * answers streamed as plain text. 503 tells the browser to use its built-in answers instead.
 */
const json = (status: number, error: string, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...extra },
  });

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      GET: async () => json(405, "Use POST.", { allow: "POST" }),
      POST: async ({ request }) => {
        if (!sameOrigin(request)) return json(403, "Not allowed.");
        if (!(request.headers.get("content-type") ?? "").includes("application/json")) return json(415, "Send JSON.");

        if (Number(request.headers.get("content-length") ?? 0) > LIMITS.bodyBytes) return json(413, "Message is too long.");

        const limit = rateLimit(clientIp(request));
        if (!limit.ok) {
          return json(429, "Too many questions at once. Try again in a moment.", { "retry-after": String(limit.retryAfter) });
        }

        const parsed = parseChatBody(await request.text());
        if ("error" in parsed) return json(400, parsed.error);

        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) return json(503, "Agent offline.");

        const stream = await streamAnswer(apiKey, parsed.turns, parsed.page);
        if (!stream) return json(503, "Agent offline.");

        return new Response(stream, {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "no-store",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
