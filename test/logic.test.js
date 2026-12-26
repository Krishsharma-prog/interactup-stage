import test from "node:test";
import assert from "node:assert/strict";
import { analyse, threshold, advice } from "../js/analysis.js";
import { CIRCLES, QUESTIONS, match, proposal, TOPICS } from "../js/data.js";

const sec = (s, v) => Array(Math.round(s * 20)).fill(v);

test("silence is reported as silence", () => {
  const r = analyse(sec(30, 0.001), 0.02);
  assert.equal(r.spoke, 0); assert.match(advice(r), /barely heard/);
});
test("finds a pause, its place and its length", () => {
  const r = analyse([...sec(10, 0.1), ...sec(2, 0), ...sec(18, 0.1)], 0.02);
  assert.equal(r.pauses.length, 1);
  assert.ok(Math.abs(r.longest - 2) < 1e-9); assert.ok(Math.abs(r.pauses[0].at - 10) < 1e-9);
  assert.ok(Math.abs(r.share - 28 / 30) < 1e-9);
});
test("syllable gaps are not pauses", () => {
  const r = analyse(Array.from({ length: 600 }, (_, i) => (i % 8 < 2 ? 0 : 0.1)), 0.02);
  assert.equal(r.pauses.length, 0); assert.ok(r.share > 0.98);
});
test("silence before and after speech is not a pause", () => {
  const r = analyse([...sec(5, 0), ...sec(20, 0.1), ...sec(5, 0)], 0.02);
  assert.equal(r.pauses.length, 0); assert.ok(Math.abs(r.startDelay - 5) < 1e-9);
  assert.match(advice(r), /seconds to begin/);
});
test("finishing early is pointed out", () => {
  const r = analyse([...sec(20, 0.1), ...sec(10, 0)], 0.02);
  assert.ok(Math.abs(r.tail - 10) < 1e-9); assert.match(advice(r), /10 seconds to spare/);
});
test("even volume scores steadier than uneven volume", () => {
  const even = analyse(sec(20, 0.1), 0.02).steadiness;
  const uneven = analyse([...sec(5, 0.04), ...sec(5, 0.3), ...sec(5, 0.04), ...sec(5, 0.3)], 0.02).steadiness;
  assert.ok(even > 0.99); assert.ok(uneven < 0.5);
});
test("noise gate follows the room but stays in range", () => {
  assert.equal(threshold([]), 0.014); assert.equal(threshold(sec(2, 0.5)), 0.06); assert.equal(threshold(sec(2, 0)), 0.01);
});
test("every answer combination gives three distinct circles that suit the person or goal", () => {
  const [a, b, c] = QUESTIONS.map((q) => Object.keys(q.a));
  for (const f of a) for (const w of b) for (const h of c) {
    const m = match({ for: f, want: w, how: h });
    assert.equal(new Set(m.map((x) => x.name)).size, 3);
    assert.ok(m[0].want.includes(w), `${f}/${w}/${h} -> ${m[0].name}`);
    assert.ok(!m[0].paid);
  }
});
test("thirteen circles, as on the current site", () => assert.equal(CIRCLES.length, 13));
test("proposal keeps names and shows gaps", () => {
  const t = proposal("company", { org: "Acme", person: "", picks: ["Stock audit"], cities: ["Pune", "Mumbai"] });
  assert.match(t, /Acme/); assert.match(t, /Pune and Mumbai/); assert.match(t, /\[your name and role\]/);
});
test("topics are unique", () => { for (const l of Object.values(TOPICS)) assert.equal(new Set(l).size, l.length); });
