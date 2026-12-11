import { createFileRoute } from "@tanstack/react-router";
import { buildLlmsFull } from "@/lib/llms-full";

let body: string | null = null;

/** GET /llms-full.txt: the full portfolio as Markdown for AI tools. */
export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: async () =>
        new Response((body ??= buildLlmsFull()), {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600, s-maxage=86400",
            "x-content-type-options": "nosniff",
          },
        }),
    },
  },
});
