// Pure functions: turn microphone loudness samples into feedback. No audio is stored.
export const FRAME = 0.05; // seconds between samples

export function threshold(ambient) {
  if (!ambient.length) return 0.014;
  const s = [...ambient].sort((a, b) => a - b);
  const typical = s[Math.floor(s.length * 0.6)];
  return Math.min(0.06, Math.max(0.01, typical * 2.4));
}

export function analyse(samples, gate, frame = FRAME) {
  const total = samples.length * frame;
  // Bridge gaps shorter than 0.25 s: they are gaps between syllables, not pauses.
  const on = samples.map((v) => v > gate);
  const bridge = Math.round(0.25 / frame);
  for (let i = 0; i < on.length; ) {
    if (on[i]) { i++; continue; }
    let j = i;
    while (j < on.length && !on[j]) j++;
    if (i > 0 && j < on.length && j - i < bridge) on.fill(true, i, j);
    i = j;
  }
  const first = on.indexOf(true);
  if (first < 0) return { total, spoke: 0, share: 0, startDelay: total, pauses: [], longest: 0, steadiness: 0, tail: total, on };
  const last = on.lastIndexOf(true);
  const pauses = [];
  for (let i = first; i <= last; ) {
    if (on[i]) { i++; continue; }
    let j = i;
    while (!on[j]) j++;
    const len = (j - i) * frame;
    if (len >= 0.6) pauses.push({ at: i * frame, len });
    i = j;
  }
  const loud = samples.filter((_, i) => on[i]);
  // Compare one-second averages, so normal syllable rhythm doesn't count as unsteady.
  const size = Math.round(1 / frame), chunks = [];
  for (let i = 0; i < loud.length; i += size) {
    const c = loud.slice(i, i + size);
    if (c.length >= size / 2) chunks.push(c.reduce((a, b) => a + b, 0) / c.length);
  }
  const mean = chunks.reduce((a, b) => a + b, 0) / (chunks.length || 1);
  const sd = Math.sqrt(chunks.reduce((a, b) => a + (b - mean) ** 2, 0) / (chunks.length || 1));
  const steadiness = chunks.length > 1 ? Math.max(0, Math.min(1, 1 - sd / mean)) : 0;
  const spoke = loud.length * frame;
  return {
    total, spoke, share: total ? spoke / total : 0, startDelay: first * frame,
    pauses, tail: total - (last + 1) * frame, longest: pauses.reduce((m, p) => Math.max(m, p.len), 0), steadiness, on,
  };
}

export function advice(r) {
  if (r.spoke < 2) return "We barely heard you. Move closer to the mic, or say the topic aloud as your first sentence.";
  if (r.startDelay > 4) return `You took ${r.startDelay.toFixed(1)} seconds to begin. Next time, open by repeating the topic; it buys you thinking time.`;
  if (r.longest > 3) return `Your longest silence was ${r.longest.toFixed(1)} seconds. When you get stuck, say "for example" and describe one real moment.`;
  if (r.tail > 4) return `You finished with ${Math.round(r.tail)} seconds to spare. Add one example or a closing line to use the full time.`;
  if (r.share < 0.55) return "You left a lot of silence. Aim for three points: what you think, why, and one example.";
  if (r.pauses.length === 0 && r.total >= 20) return "You never paused. Stop for one second after your main point so it can land.";
  if (r.steadiness < 0.55) return "Your volume rose and fell a lot. Pick one person at the back of the hall and speak to them throughout.";
  return "Your voice stayed steady and your pauses stayed short. Try a harder topic, or take this one to a weekend debate.";
}
