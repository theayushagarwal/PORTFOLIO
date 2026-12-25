import { PLATFORM_PROFILES, PORTFOLIO_ORIGIN, PROFILE, PROJECTS, STACK, getProjectSlug } from "@/lib/site-data";
import { PROJECT_DETAILS } from "@/lib/project-details";
import { FAQS } from "@/lib/faq";
import { CLIENT_WORK } from "@/lib/client-work";

/**
 * llms-full.txt: the whole portfolio as one plain Markdown file for AI tools, built from the same
 * data as the pages so it never drifts from them. llms.txt stays the short summary.
 */
export function buildLlmsFull(): string {
  const out: string[] = [];
  const add = (...lines: string[]) => out.push(...lines);

  add(
    `# ${PROFILE.name} | ${PROFILE.role}`,
    "",
    `> ${PROFILE.status}. Full text of the portfolio at ${PORTFOLIO_ORIGIN}. A short summary is at ${PORTFOLIO_ORIGIN}/llms.txt.`,
    "",
    ...PROFILE.bio.flatMap((p) => [p, ""]),
    "## Contact and profiles",
    `- Website: ${PORTFOLIO_ORIGIN}/`,
    `- Email: ${PROFILE.email}`,
    ...PLATFORM_PROFILES.map((p) => `- ${p.label}: ${p.href}`),
    "",
    "## Stack",
  );
  for (const g of STACK) add(`### ${g.group}`, g.desc, `Tools: ${g.items.join(", ")}`, "");

  add("## Projects", "");
  for (const p of PROJECTS) {
    const slug = getProjectSlug(p.name);
    const d = PROJECT_DETAILS[p.name];
    add(
      `### ${p.name}: ${p.tagline}`,
      "",
      `- Case study: ${PORTFOLIO_ORIGIN}/projects/${slug}`,
      ...(p.href ? [`- Live: ${p.href}`] : []),
      ...(p.repoUrl ? [`- Source: ${p.repoUrl}`] : []),
      `- Role: ${p.role}, ${p.year}`,
      `- Stack: ${p.stack.join(", ")}`,
      `- Key numbers: ${p.metrics.map((m) => `${m.k} ${m.v}`).join("; ")}`,
      "",
      p.summary,
      "",
    );
    if (!d) continue;
    add("#### Problem", d.whyBuilt.problem, "", "#### What I built", d.whyBuilt.solution, "");
    if (d.whyBuilt.solutionSteps?.length) {
      d.whyBuilt.solutionSteps.forEach((s, i) => add(`${i + 1}. ${s.step}${s.detail ? `: ${s.detail}` : ""}`));
      add("");
    }
    add("#### Result", d.whyBuilt.result);
    for (const s of d.whyBuilt.resultStats ?? []) add(`- ${s.label}: ${s.value}`);
    for (const s of d.reliability ?? []) add(`- ${s.label}: ${s.value} (${s.detail})`);
    add("", "#### Architecture, layer by layer");
    d.architecture.forEach((a, i) => add(`${i + 1}. ${a.label}: ${a.desc}`));
    if (d.features.length) add("", "#### Features", ...d.features.map((f) => `- ${f}`));
    if (d.challenges.length) {
      add("", "#### Hard problems");
      for (const c of d.challenges) {
        add(`- ${c.title}. Problem: ${c.problem} Why it was hard: ${c.difficulty} Fix: ${c.solution} Learned: ${c.learned}`);
      }
    }
    if (d.decisions.length) add("", "#### Decisions", ...d.decisions.map((x) => `- ${x.title} (${x.tech}): ${x.explanation}`));
    if (d.journey.length) add("", "#### Timeline", ...d.journey.map((j) => `- ${j.day}: ${j.milestone}. ${j.details}`));
    if (d.lessons.length) add("", "#### Lessons", ...d.lessons.map((l) => `- ${l}`));
    add("");
  }

  add("## Client work", "", `Freelance page: ${PORTFOLIO_ORIGIN}/freelance`, "");
  for (const c of CLIENT_WORK) {
    add(
      `### ${c.name} (${c.client})`,
      "",
      c.summary,
      "",
      `- Live: ${c.href}`,
      ...c.did.map((d) => `- ${d}`),
      `- Key numbers: ${c.facts.map((f) => `${f.k} ${f.v}`).join("; ")}. ${c.factsNote}`,
      `- Built with: ${c.stack.join(", ")}`,
      ...(c.review ? [`- Client review, ${c.review.by}: "${c.review.text}"`] : []),
      "",
    );
  }

  add("## Frequently asked questions", "");
  for (const f of FAQS) add(`### ${f.question}`, f.answer, "");
  return out.join("\n");
}
