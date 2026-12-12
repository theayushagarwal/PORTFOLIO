/**
 * One real failure per system, for "Break it": what goes wrong, which layer (index into the
 * system's layers in field/model.ts) takes the hit, and how the system recovers. Each one is
 * taken from the "What was hard" section of that case study, so nothing here is made up.
 */
export type Failure = { layer: number; breaks: string; recovers: string };

export const FAILURES: Record<string, Failure> = {
  vurlo: {
    layer: 2,
    breaks: "Two customers reach checkout for the last lamp at the same moment.",
    recovers: "Each order re-reads stock inside a transaction. One goes through, the other is told it sold out. Nothing is oversold.",
  },
  carrel: {
    layer: 3,
    breaks: "The host's Wi-Fi drops for two seconds in the middle of a session.",
    recovers: "Their seat is held for five seconds, so they come back as host and nobody gets a jarring handover.",
  },
  aegisflow: {
    layer: 1,
    breaks: "A short latency spike hits a busy node, and naive rerouting would restart its tasks over and over.",
    recovers: "A task only moves if the gain beats the progress it would lose, so a noisy spike causes no restart loop.",
  },
  chronosync: {
    layer: 2,
    breaks: "A page reloads with a new timestamp, a new nonce and a different ad, so it looks changed.",
    recovers: "Noise is scrubbed first, and a change must show up on two checks before it counts. No false alert.",
  },
  veltrix: {
    layer: 2,
    breaks: "Gemini drafts a caption with a factual mistake, and checking its own work would miss it.",
    recovers: "Groq and Cerebras review it independently. Both must pass, so the mistake never gets posted.",
  },
  vcentre: {
    layer: 1,
    breaks: "One 500k-view reel lands among an account's usual 2k-like photos and drags its baseline up.",
    recovers: "Reels and photos are scored in separate groups, so one viral post can't skew the rest.",
  },
};
