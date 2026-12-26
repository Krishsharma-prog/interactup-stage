// The 30-second booth: microphone in, live level out, feedback at the end.
import { analyse, threshold, FRAME } from "./analysis.js";

export const LENGTH = 30;

export class Booth {
  constructor({ onState, onLevel, onDone }) { Object.assign(this, { onState, onLevel, onDone }); this.state = "idle"; this.run = 0; }
  set(s, extra) { this.state = s; this.onState(s, extra); }

  async start(useMic) {
    if (this.state !== "idle") return;
    const run = ++this.run;
    this.samples = []; this.ambient = []; this.mic = false;
    if (useMic) {
      this.set("asking");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        if (run !== this.run) { stream.getTracks().forEach((t) => t.stop()); return; }
        this.stream = stream;
        this.ctx = new AudioContext();
        await this.ctx.resume();
        this.node = this.ctx.createAnalyser();
        this.node.fftSize = 1024;
        this.ctx.createMediaStreamSource(stream).connect(this.node);
        this.buf = new Float32Array(this.node.fftSize);
        this.mic = true;
      } catch (e) {
        if (run !== this.run) return;
        this.release();
        this.set("idle", { error: e.name === "NotFoundError" ? "No microphone found. You can still practise with the timer." : "The microphone is blocked. Allow it in your browser's address bar, or practise with the timer." });
        return;
      }
    }
    this.t0 = performance.now();
    this.set("count", { left: 3 });
    let shown = 3, taken = 0;
    this.timer = setInterval(() => {
      const t = (performance.now() - this.t0) / 1000;
      const v = this.mic ? this.level() : 0;
      if (t < 3) {
        this.ambient.push(v);
        const left = 3 - Math.floor(t);
        if (left !== shown) { shown = left; this.onState("count", { left }); }
        return;
      }
      if (this.state === "count") { this.gate = threshold(this.ambient); shown = LENGTH + 1; this.set("live", { left: LENGTH }); }
      const s = t - 3;
      // Fill by elapsed time, so a slowed timer can't shorten the recording.
      while (taken < Math.min(s, LENGTH) / FRAME) { this.samples.push(v); taken++; }
      this.onLevel(this.mic ? Math.min(1, v / (this.gate * 6)) : 0.25, s);
      const left = Math.max(0, Math.ceil(LENGTH - s));
      if (left !== shown) { shown = left; this.onState("live", { left }); }
      if (s >= LENGTH) this.finish();
    }, FRAME * 1000);
  }
  level() {
    this.node.getFloatTimeDomainData(this.buf);
    let sum = 0;
    for (const x of this.buf) sum += x * x;
    return Math.sqrt(sum / this.buf.length);
  }
  finish() {
    if (this.state !== "live") return;
    const { samples, mic } = this;
    this.release();
    this.set("idle");
    this.onDone(mic ? { ...analyse(samples, this.gate), samples } : { timer: true, total: samples.length * FRAME });
  }
  cancel() { this.run++; this.release(); this.set("idle"); }
  release() {
    clearInterval(this.timer);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close();
    this.stream = this.ctx = null;
  }
}
