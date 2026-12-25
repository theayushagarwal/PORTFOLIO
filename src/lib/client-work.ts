/**
 * Websites built for other people. Shown in "Client work" on the home page and on /freelance, and
 * listed in llms-full.txt. Add an entry here for each new client; both places pick it up.
 * Only add a client who has agreed to be shown.
 */
export type ClientProject = {
  slug: string;
  name: string;
  client: string;
  summary: string;
  did: string[];
  facts: { k: string; v: string }[];
  factsNote: string;
  stack: string[];
  year: string;
  href: string;
  image: string;
  imageAlt: string;
  phoneImage: string;
  phoneAlt: string;
  /** Only words the client has approved. */
  review?: { text: string; by: string };
};

export const CLIENT_WORK: ClientProject[] = [
  {
    slug: "dr-harish-agarwal",
    name: "Dr. Harish Agarwal",
    client: "Social worker, Bansur, Rajasthan",
    summary:
      "The official website of a social worker, in English and Hindi. I handled the whole project, from collecting the content to launch.",
    did: [
      "14 pages in two languages, with a switch between English and Hindi",
      "Set up so Google and AI search tools can read who he is and what he does",
      "Made faster for slow phones and weak connections",
      "Domain, hosting and security set up on Cloudflare",
    ],
    facts: [
      { k: "Pages", v: "14" },
      { k: "Languages", v: "2" },
      { k: "Hindi home page", v: "5.9 to 3.4 s" },
      { k: "Hindi gallery", v: "14.2 to 4.5 s" },
    ],
    factsNote: "Load times before and after my speed work, on a simulated slow phone.",
    stack: ["HTML", "CSS", "Python", "Cloudflare Pages", "GitHub"],
    year: "2026",
    href: "https://drharishagarwal.in",
    image: "/harish-agarwal-desktop.webp",
    imageAlt: "Dr. Harish Agarwal's website on a computer, in English, with his portrait framed by marigold flowers",
    phoneImage: "/harish-agarwal-phone.webp",
    phoneAlt: "The same website on a phone, in Hindi",
    review: {
      text: "Ayush is quick and does good work. He built my website in English and Hindi, set up the domain and handled everything himself. I didn't have to worry about any of it.",
      by: "Dr. Harish Agarwal",
    },
  },
];
