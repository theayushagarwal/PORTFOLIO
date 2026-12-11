import { createFileRoute } from "@tanstack/react-router";
import { getStatuses } from "@/lib/project-status";

/** GET /api/status: GitHub stars, last push and whether each live site answers. Public data, cached. */
export const Route = createFileRoute("/api/status")({
  server: {
    handlers: {
      GET: async () =>
        new Response(JSON.stringify(await getStatuses()), {
          headers: {
            "content-type": "application/json",
            // Browsers keep it 10 minutes; Cloudflare's edge keeps it an hour.
            "cache-control": "public, max-age=600, s-maxage=3600",
            "x-content-type-options": "nosniff",
          },
        }),
    },
  },
});
