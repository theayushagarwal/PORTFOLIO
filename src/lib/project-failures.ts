/**
 * Real failures per system, for "Break it": what goes wrong, which layer (index into the system's
 * layers in field/model.ts) takes the hit, and how the system recovers. Each one is taken from the
 * "What was hard" section of that case study, so nothing here is made up. "Break it another way"
 * steps through them in order; add an entry to give a system another story.
 */
export type Failure = { layer: number; breaks: string; recovers: string };

export const FAILURES: Record<string, Failure[]> = {
  vurlo: [
    {
      layer: 2,
      breaks: "Two customers reach checkout for the last lamp at the same moment.",
      recovers: "Each order re-reads stock inside a transaction. One goes through, the other is told it sold out. Nothing is oversold.",
    },
    {
      layer: 3,
      breaks: "Payment fails after the stock was reserved: the popup is closed, the signature doesn't match, or the network drops.",
      recovers: "Every one of those exits deletes the pending order and puts the stock back, so nothing stays locked for a sale that never happened.",
    },
  ],
  carrel: [
    {
      layer: 3,
      breaks: "The host's Wi-Fi drops for two seconds in the middle of a session.",
      recovers: "Their seat is held for five seconds, so they come back as host and nobody gets a jarring handover.",
    },
    {
      layer: 1,
      breaks: "Someone floods a room with wrong passcodes, and slow passcode checks would freeze everyone's typing.",
      recovers: "Checks run at most four at a time, with lockouts that grow after each miss, so live editing stays smooth.",
    },
  ],
  aegisflow: [
    {
      layer: 1,
      breaks: "A short latency spike hits a busy node, and naive rerouting would restart its tasks over and over.",
      recovers: "A task only moves if the gain beats the progress it would lose, so a noisy spike causes no restart loop.",
    },
    {
      layer: 0,
      breaks: "A long queue makes a perfectly healthy node look like it's failing.",
      recovers: "Queue length turned out to carry no failure signal, so it was dropped from the model and task progress is used instead.",
    },
  ],
  chronosync: [
    {
      layer: 2,
      breaks: "A page reloads with a new timestamp, a new nonce and a different ad, so it looks changed.",
      recovers: "Noise is scrubbed first, and a change must show up on two checks before it counts. No false alert.",
    },
    {
      layer: 4,
      breaks: "Picking elements on a third-party page could let that page run harmful scripts inside the dashboard.",
      recovers: "The picker shows the page in a sandboxed frame and only passes back clean selectors.",
    },
  ],
  veltrix: [
    {
      layer: 2,
      breaks: "Gemini drafts a caption with a factual mistake, and checking its own work would miss it.",
      recovers: "Groq and Cerebras review it independently. Both must pass, so the mistake never gets posted.",
    },
    {
      layer: 0,
      breaks: "The run that drafted a post ends, and the next run 30 minutes later starts with no memory of it.",
      recovers: "The draft is saved as a checkpoint, and the next run picks it up as long as it's under 24 hours old.",
    },
  ],
  vcentre: [
    {
      layer: 1,
      breaks: "One 500k-view reel lands among an account's usual 2k-like photos and drags its baseline up.",
      recovers: "Reels and photos are scored in separate groups, so one viral post can't skew the rest.",
    },
    {
      layer: 0,
      breaks: "A nightly loop would re-scrape all 18+ accounts, burning credits on ones that haven't posted anything new.",
      recovers: "A 12-hour cooldown and a circuit breaker skip accounts that haven't changed or keep failing.",
    },
  ],
};
