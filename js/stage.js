// The hall, seen from the speaker's spot. 6,000 seats are drawn as two instanced meshes.
import * as T from "../vendor/three.module.min.js";

export const SEATS = 6000;
const CLOTHES = ["#fff1dc", "#ffc629", "#f7a6b4", "#e8505b", "#8f1230", "#ffdf8a", "#f27d52", "#5d0d24", "#ffffff", "#d9304f"];
const SKIN = ["#8d5a3b", "#a96f49", "#c68a5e", "#6f4229", "#dba57b", "#b57a50"];

// A beam that is brightest at the lamp and fades at its edges.
const beamMaterial = () => new T.ShaderMaterial({
  uniforms: { a: { value: 0.2 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: "varying float vH, vE; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vH = uv.y; vE = abs(dot(normalize(normalMatrix*normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }",
  fragmentShader: "uniform float a; varying float vH, vE; void main(){ gl_FragColor = vec4(1., .82, .5, a * pow(vE, 2.) * (.15 + .85 * vH)); }",
});

export function createStage(canvas, { still = false } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new T.Scene();
  scene.background = new T.Color("#5a0a20");
  scene.fog = new T.Fog("#5a0a20", 30, 120);
  const camera = new T.PerspectiveCamera(48, 1, 0.1, 160);

  scene.add(new T.HemisphereLight("#fff3e2", "#b98a80", 2.3));
  const key = new T.DirectionalLight("#fff6e4", 2.6);
  key.position.set(-6, 14, 9);
  scene.add(key);

  const uniforms = { uT: { value: 0 }, uE: { value: 0.05 }, uSpot: { value: 0 } };
  const patch = (m) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = "attribute float aP;\nuniform float uT,uE,uSpot;\n" + s.vertexShader
        .replace("#include <color_vertex>", `#include <color_vertex>
          vec3 seat = instanceMatrix[3].xyz;
          float ang = atan(seat.x, -seat.z) - uSpot;
          vColor.rgb *= 0.5 + 0.95 * exp(-ang * ang * 16.0);`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          float keen = step(fract(aP * 7.31), 0.25 + uE);
          transformed.y += keen * abs(sin(uT * (3.0 + aP * 2.5) + aP * 40.0)) * uE * 0.42;
          transformed.x += sin(uT * 0.9 + aP * 30.0) * 0.025;`);
    };
    return m;
  };

  const seats = [];
  for (let row = 0; seats.length < SEATS; row++) {
    const R = 6.4 + row * 1.0, n = Math.floor((2.1 * R) / 0.72);
    for (let i = 0; i < n && seats.length < SEATS; i++) {
      const a = -1.05 + (2.1 * (i + (row % 2 ? 0.5 : 0))) / n;
      if (Math.abs(Math.abs(a) - 0.42) < 0.55 / R) continue; // two aisles
      seats.push([Math.sin(a) * R, -1.15 + row * 0.33, -Math.cos(a) * R]);
    }
  }
  const body = new T.CylinderGeometry(0.15, 0.3, 0.62, 6, 1, true);
  const head = new T.IcosahedronGeometry(0.185, 1);
  head.translate(0, 0.5, 0);
  const phase = new Float32Array(SEATS).map(() => Math.random());
  for (const g of [body, head]) g.setAttribute("aP", new T.InstancedBufferAttribute(phase, 1));
  const bodies = new T.InstancedMesh(body, patch(new T.MeshLambertMaterial()), SEATS);
  const heads = new T.InstancedMesh(head, patch(new T.MeshLambertMaterial()), SEATS);
  const m = new T.Matrix4(), c = new T.Color(), pick = (a) => a[(Math.random() * a.length) | 0];
  seats.forEach(([x, y, z], i) => {
    m.makeTranslation(x + (Math.random() - 0.5) * 0.12, y + Math.random() * 0.08, z);
    bodies.setMatrixAt(i, m); heads.setMatrixAt(i, m);
    bodies.setColorAt(i, c.set(pick(CLOTHES))); heads.setColorAt(i, c.set(pick(SKIN)));
  });
  bodies.frustumCulled = heads.frustumCulled = false;
  scene.add(bodies, heads);

  // Stepped floor under the seats, so the crowd sits on something.
  const tiers = new T.Mesh(new T.RingGeometry(6, 72, 64, 1, 0.45, 2.25), new T.MeshLambertMaterial({ color: "#7d1130", side: T.DoubleSide }));
  tiers.rotation.x = -Math.PI / 2 + Math.atan(0.33);
  tiers.position.y = -3.55;
  scene.add(tiers);

  // Stage edge
  const boards = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 0.3, 72, 1), new T.MeshLambertMaterial({ color: "#c9793f" }));
  boards.position.y = -0.15;
  const lip = new T.Mesh(new T.TorusGeometry(4.6, 0.06, 8, 96), new T.MeshBasicMaterial({ color: "#ffc629" }));
  lip.rotation.x = Math.PI / 2;
  scene.add(boards, lip);

  // Microphone
  const mic = new T.Group();
  const metal = (color, roughness = 0.35) => new T.MeshStandardMaterial({ color, metalness: 0.55, roughness });
  const add = (geo, mat, y) => { const o = new T.Mesh(geo, mat); o.position.y = y; mic.add(o); return o; };
  add(new T.CylinderGeometry(0.022, 0.022, 1.5, 12), metal("#f6d9a8"), 0.75);
  add(new T.CylinderGeometry(0.3, 0.33, 0.05, 40), metal("#3b0715"), 0.03);
  const top = new T.Group();
  top.position.y = 1.52; top.rotation.x = 0.5;
  const grille = new T.Mesh(new T.SphereGeometry(0.115, 28, 20), metal("#fff1dc", 0.5));
  const mesh = new T.Mesh(new T.SphereGeometry(0.117, 22, 16), new T.MeshBasicMaterial({ color: "#a08a72", wireframe: true }));
  const ring = new T.Mesh(new T.CylinderGeometry(0.112, 0.105, 0.05, 28), metal("#ffc629"));
  ring.position.y = -0.09;
  const grip = new T.Mesh(new T.CylinderGeometry(0.085, 0.05, 0.38, 24), metal("#3b0715"));
  grip.position.y = -0.29;
  top.add(grille, mesh, ring, grip);
  mic.add(top);
  scene.add(mic);

  // Light beams from the back of the hall
  const beams = [-0.62, 0, 0.62].map((a) => {
    const g = new T.ConeGeometry(6.5, 30, 48, 1, true);
    g.translate(0, -15, 0);
    const b = new T.Mesh(g, beamMaterial());
    b.position.set(Math.sin(a) * 40, 38, -Math.cos(a) * 40);
    b.rotation.z = a * 0.5;
    scene.add(b);
    return b;
  });

  let energy = 0.05, target = 0.05, look = 0, lookTo = 0, tilt = 0, tiltTo = 0, wide = true, raf = 0, last = 0, seen = true;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    wide = w > 860;
    camera.aspect = w / h;
    camera.fov = wide ? 46 : 58;
    // On wide screens the text sits on the left, so shift the hall's centre to the right.
    if (wide) camera.setViewOffset(w, h, -w * 0.17, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    mic.position.set(wide ? 0.05 : 0.42, 0, wide ? -2.5 : -2.9);
    draw(0);
  }
  function draw(dt) {
    uniforms.uT.value += dt;
    energy += (target - energy) * Math.min(1, dt * 6);
    look += (lookTo - look) * Math.min(1, dt * 3);
    tilt += (tiltTo - tilt) * Math.min(1, dt * 3);
    uniforms.uE.value = energy;
    uniforms.uSpot.value = look * 2.2;
    camera.position.set(look * 0.5, 1.95, 0.6);
    camera.lookAt(look * 9, 3.1 + tilt, -14);
    beams.forEach((b, i) => { b.material.uniforms.a.value = 0.2 + energy * 0.3 + (i === 1 ? 0.05 : 0); });
    renderer.render(scene, camera);
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    draw(dt);
    raf = requestAnimationFrame(loop);
  }
  const run = () => { cancelAnimationFrame(raf); raf = 0; if (seen && !document.hidden && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }); io.observe(canvas);
  document.addEventListener("visibilitychange", run);
  resize(); run();

  return {
    // 0 is a waiting hall, 1 is a loud voice, above 1 is applause
    energy(v) { target = Math.max(0.04, Math.min(1.5, v)); },
    aim(x, y) { lookTo = x * 0.32; tiltTo = -y * 0.5; if (still) { look = lookTo; tilt = tiltTo; draw(0); } },
  };
}
