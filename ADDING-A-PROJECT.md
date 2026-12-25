# Adding a project

Every case study (`/projects/vurlo`, `/projects/carrel`, …) is one shared page,
`src/routes/projects/$slug.tsx`. You add data, never a page file.

The project's **slug** is its name in lowercase with dashes (`My Tool` → `my-tool`). It's the
page address and the key in the data files below.

## Required (in this order)

1. **`src/lib/site-data.ts` → `PROJECTS`**: add an entry (copy an existing one). Name, tagline,
   summary, role, year, stack, metrics, links, `image`. The list order is the order on the home
   page and in the sitemap.
2. **`src/components/portfolio/field/model.ts` → `SYSTEMS`**: add an entry with `slug`, `name`,
   `kind`, `line`, `stack`, `layers` (bottom to top) and one `notes` line per layer.
   Leave out `x` and `y` (see "Featuring" below).
3. **`src/lib/project-details.ts` → `PROJECT_DETAILS`**: the case study itself, keyed by the
   project's name (copy an existing one).
4. **`src/lib/case-pages.json`**: keyed by slug. Dates (`published`, `updated`), the search
   `description`, `keywords`, share `image` and `imageAlt`, the structured-data `schema`, and
   the `rss` entry. The sitemap and RSS feed are built from this file.
5. **`src/lib/project-failures.ts`**: one or two real failures for Break it. `layer` is an index
   into the layers from step 2 (0 = bottom).
6. **Images**: put the screenshots in `public/` and add their sizes to `src/lib/images.ts`.

Then run `npm run build` (it regenerates `public/sitemap.xml` and `public/rss.xml`) and check
`/projects/<slug>` locally.

Once the deploy is live, run `npm run indexnow` to tell Bing (and through it DuckDuckGo) about the
changed pages.

## What updates by itself

The case-study page and its search tags, the /projects city, Break it, the "More projects" list
on the home page, the command menu (Ctrl+K), the chat's list of case-study links, the sitemap,
RSS, `llms-full.txt`, and the project list in the home page's structured data.

## Featuring a project in the hero

The hero's 3D field holds six systems. A project with `x` and `y` in `SYSTEMS` is featured: it
gets a block in the field and a full row in Work. To feature a new one, give it the `x`/`y` of
the system it replaces and remove them from that system, which then moves to "More projects".
`LINKS` and `DEFAULT_SELECTED` in the same file count positions in the featured list, so check
the field's links still make sense afterwards.

## Written by hand (update when it matters)

- `src/lib/chat-server.ts`: the project facts the AI chat knows ("Key Projects").
- `public/llms.txt`: the short summary for AI search tools.
- `src/components/portfolio/About.tsx`: the timeline.
- The home page description in `src/routes/__root.tsx` and `src/routes/index.tsx`, which names
  the projects. You rank on this text, so change it deliberately.
- `src/lib/faq.ts`, if the project deserves a question.

## Adding a client website

Client work is separate from the projects above. Add an entry to `src/lib/client-work.ts` and its two
screenshots (desktop 1280×800, phone 500×1000) to `public/` and `src/lib/images.ts`. The home page,
`/freelance` and `llms-full.txt` pick it up. Ask the client first. By hand: `public/llms.txt` and
"Client work" in `src/lib/chat-server.ts`.
