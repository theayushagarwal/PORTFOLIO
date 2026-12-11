/**
 * The live systems field: plain three.js, no React renderer, no textures, no post-processing.
 * One instanced mesh for every block, one line buffer for the outlines, a few lines for routes,
 * points for packets. HTML labels on top so text stays crisp.
 *
 * The camera is orthographic and set up to match the static SVG exactly, so swapping from the
 * SVG to this canvas does not move anything.
 */
import {
  BoxGeometry,
  BufferGeometry,
  ColorManagement,
  DynamicDrawUsage,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Plane,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import {
  GAP,
  LINKS,
  MODULES,
  N,
  SELECTED_LIFT,
  SLAB,
  buildGrid,
  flows,
  frame,
  iso,
  slabGap,
  type Cell,
  type Flow,
} from "./model";

export type FieldInput = { selected: number; focused: boolean; explode: boolean; down: ReadonlySet<number> };
export type FieldEvents = {
  onModule: (i: number) => void;
  onLink: (li: number) => void;
  onGround: () => void;
  onReady: () => void;
};
export type FieldScene = {
  update: (s: FieldInput) => void;
  dispose: () => void;
  /** Screen box of a system's block, relative to the canvas (used for page transitions). */
  blockRect: (i: number) => { x: number; y: number; w: number; h: number };
};

type RGB = [number, number, number];
const ISO_POLAR = Math.acos(1 / Math.sqrt(3));
const PLAN_POLAR = 0.36;
const UNIT = 1.2247; // projected units per camera unit (see frame()).

function parseColor(c: string, bg?: RGB): RGB {
  const v = c.trim();
  if (v.startsWith("#")) {
    const h = v.length === 4 ? [...v.slice(1)].map((x) => x + x).join("") : v.slice(1, 7);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
  }
  const m = (v.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number);
  const a = m[3] ?? 1;
  const rgb: RGB = [m[0] / 255, m[1] / 255, m[2] / 255];
  return bg ? (rgb.map((x, i) => x * a + bg[i] * (1 - a)) as RGB) : rgb;
}
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function createScene(host: HTMLElement, canvas: HTMLCanvasElement, labelsEl: HTMLElement, ev: FieldEvents): FieldScene {
  // Colours are given in sRGB and written as-is, so they match the CSS exactly.
  ColorManagement.enabled = false;
  const phone = window.matchMedia("(max-width: 767px)").matches;
  let dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
  const renderer = new WebGLRenderer({ canvas, antialias: dpr < 2, alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -200, 200);
  const grid = buildGrid(N);
  const blockCells = grid.cells.filter((c) => c.link < 0);
  const SLABS = 5;
  const count = blockCells.length + SLABS;
  const modCell: Cell[] = MODULES.map((_, i) => grid.cells.find((c) => c.mod === i)!);
  const modIdx = modCell.map((c) => blockCells.indexOf(c));
  const heights = new Float32Array(blockCells.length).fill(0);
  blockCells.forEach((c, i) => (heights[i] = c.base));

  // ---- Blocks: one instanced box, three face colours per instance picked by the face normal.
  const box = new BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const cTop = new InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
  const cS1 = new InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
  const cS2 = new InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
  box.setAttribute("cTop", cTop);
  box.setAttribute("cS1", cS1);
  box.setAttribute("cS2", cS2);
  const blockMat = new ShaderMaterial({
    vertexShader: `attribute vec3 cTop; attribute vec3 cS1; attribute vec3 cS2; varying vec3 vC;
      void main() {
        vC = normal.y > 0.5 ? cTop : (normal.z > 0.5 ? cS1 : cS2);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }`,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const blocks = new InstancedMesh(box, blockMat, count);
  blocks.instanceMatrix.setUsage(DynamicDrawUsage);
  blocks.frustumCulled = false;
  blocks.boundingSphere = new Sphere(new Vector3(N / 2, 1, N / 2), N);
  scene.add(blocks);

  // ---- Outlines: the nine visible edges of every block, in one buffer.
  const EDGE_VERTS = 18;
  const linePos = new Float32BufferAttribute(new Float32Array(count * EDGE_VERTS * 3), 3).setUsage(DynamicDrawUsage);
  const lineCol = new Float32BufferAttribute(new Float32Array(count * EDGE_VERTS * 3), 3).setUsage(DynamicDrawUsage);
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute("position", linePos);
  lineGeo.setAttribute("color", lineCol);
  const outlines = new LineSegments(lineGeo, new LineBasicMaterial({ vertexColors: true }));
  outlines.frustumCulled = false;
  scene.add(outlines);

  // ---- Routes, reroutes, packets, layer leaders.
  const routeUp = new LineSegments(new BufferGeometry(), new LineDashedMaterial({ dashSize: 0.1, gapSize: 0.13 }));
  const routeDown = new LineSegments(new BufferGeometry(), new LineDashedMaterial({ dashSize: 0.06, gapSize: 0.2 }));
  const reroute = new Mesh(new BufferGeometry(), new MeshBasicMaterial());
  for (const o of [routeUp, routeDown, reroute]) {
    o.frustumCulled = false;
    scene.add(o);
  }
  const packetPos = new Float32BufferAttribute(new Float32Array(LINKS.length * 3), 3).setUsage(DynamicDrawUsage);
  const packetGeo = new BufferGeometry();
  packetGeo.setAttribute("position", packetPos);
  const packets = new Points(packetGeo, new PointsMaterial({ size: 5, sizeAttenuation: false, depthTest: false }));
  packets.renderOrder = 5;
  packets.frustumCulled = false;
  scene.add(packets);
  const leaderPos = new Float32BufferAttribute(new Float32Array(SLABS * 6), 3).setUsage(DynamicDrawUsage);
  const leaderGeo = new BufferGeometry();
  leaderGeo.setAttribute("position", leaderPos);
  const leaders = new LineSegments(leaderGeo, new LineBasicMaterial({ depthTest: false }));
  leaders.renderOrder = 4;
  leaders.frustumCulled = false;
  scene.add(leaders);

  // ---- HTML labels.
  const modLabels = MODULES.map((m) => {
    const el = document.createElement("div");
    el.className = "fl fl-mod";
    const name = document.createElement("span");
    name.textContent = m.name;
    el.appendChild(name);
    labelsEl.appendChild(el);
    return el;
  });
  const layerLabels = Array.from({ length: SLABS }, () => {
    const el = document.createElement("div");
    el.className = "fl fl-layer";
    labelsEl.appendChild(el);
    return el;
  });

  // ---- State.
  let input: FieldInput = { selected: 4, focused: false, explode: false, down: new Set() };
  let pal = readPalette();
  let W = 1;
  let H = 1;
  let s = 1; // px per projected unit at zoom 1
  const cam = { cx: 0, cy: frame().cy, z: 1 };
  let explodeT = 0;
  let dimT = 0;
  let tilt = 0;
  let hover = -1;
  let ptr: { x: number; z: number } | null = null;
  let fl: Flow[] = flows(grid, input.down);
  let clock = 0;
  let last = 0;
  let raf = 0;
  let visible = true;
  let started = 0;
  const labelHalf: number[] = [];
  const layerW: number[] = [];
  let readyFired = false;
  let colorsDirty = true;
  // A link that just broke: its two systems blink orange, then traffic reroutes.
  const FLASH_MS = 520;
  let flashMods: number[] = [];
  let flashStart = 0;
  let routeTimer = 0;
  let lowPower = false;
  let skip = false;
  const slow: number[] = [];

  function readPalette() {
    const cs = getComputedStyle(host);
    const get = (n: string) => cs.getPropertyValue(n) || "#000";
    const bg = parseColor(get("--background"));
    return {
      bg,
      ink: parseColor(get("--foreground")),
      line: parseColor(get("--field-line"), bg),
      top: parseColor(get("--field-top")),
      s1: parseColor(get("--field-side1")),
      s2: parseColor(get("--field-side2")),
      acc: parseColor(get("--signal")),
      accDark: parseColor(get("--signal-dark")),
    };
  }

  function applyStaticColors() {
    const ink = pal.ink;
    const routeCol = mix(ink, pal.bg, 0.45);
    (routeUp.material as LineDashedMaterial).color.setRGB(...routeCol);
    (routeDown.material as LineDashedMaterial).color.setRGB(...mix(ink, pal.bg, 0.75));
    (reroute.material as MeshBasicMaterial).color.setRGB(...pal.acc);
    (packets.material as PointsMaterial).color.setRGB(...pal.acc);
    (leaders.material as LineBasicMaterial).color.setRGB(...ink);
  }

  function rebuildRoutes() {
    fl = flows(grid, input.down);
    const up: number[] = [];
    const dn: number[] = [];
    grid.paths.forEach((p, li) => {
      const isDown = input.down.has(li);
      const y = isDown ? -0.25 : 0.002;
      const arr = isDown ? dn : up;
      for (let i = 1; i < p.length; i++) {
        arr.push(p[i - 1][0] + 0.5, y, p[i - 1][1] + 0.5, p[i][0] + 0.5, y, p[i][1] + 0.5);
      }
    });
    routeUp.geometry.dispose();
    routeUp.geometry = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(up, 3));
    routeUp.computeLineDistances();
    routeDown.geometry.dispose();
    routeDown.geometry = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(dn, 3));
    routeDown.computeLineDistances();
    // Reroutes: flat accent ribbons on the floor.
    const q: number[] = [];
    const w = 0.045;
    for (const f of fl) {
      if (!f.rerouted) continue;
      for (let i = 1; i < f.pts.length; i++) {
        const [ax, az] = [f.pts[i - 1][0] + 0.5, f.pts[i - 1][1] + 0.5];
        const [bx, bz] = [f.pts[i][0] + 0.5, f.pts[i][1] + 0.5];
        const horiz = az === bz;
        const [x0, x1] = [Math.min(ax, bx) - (horiz ? w : w), Math.max(ax, bx) + w];
        const [z0, z1] = [Math.min(az, bz) - w, Math.max(az, bz) + w];
        const y = 0.004;
        q.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0);
      }
    }
    reroute.geometry.dispose();
    reroute.geometry = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(q, 3));
  }

  function resize() {
    W = Math.max(1, host.clientWidth);
    H = Math.max(1, host.clientHeight);
    renderer.setSize(W, H, false);
    const fr = frame();
    s = Math.min(W / fr.w, H / fr.h);
    kick();
  }

  // The whole field always stays in view, so every system can be picked from any state.
  // On phones the outer corners are plain paving, so the view crops them to make the systems bigger.
  function camTarget() {
    const fr = frame();
    return { cx: 0, cy: fr.cy, z: W < 520 ? 1.22 : 1 };
  }

  const target = new Vector3();
  function placeCamera() {
    // World point on the floor whose projection is (cx, cy).
    const a = cam.cx / 0.866;
    const b = 2 * cam.cy;
    target.set((a + b) / 2, 0, (b - a) / 2);
    const polar = ISO_POLAR + (PLAN_POLAR - ISO_POLAR) * tilt;
    const d = 80;
    camera.position.set(
      target.x + (d * Math.sin(polar)) / Math.SQRT2,
      target.y + d * Math.cos(polar),
      target.z + (d * Math.sin(polar)) / Math.SQRT2,
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    const hw = W / 2 / s / UNIT;
    const hh = H / 2 / s / UNIT;
    camera.left = -hw;
    camera.right = hw;
    camera.top = hh;
    camera.bottom = -hh;
    camera.zoom = cam.z;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  // ---- Writing instances.
  const m4 = new Matrix4();
  const half = 0.5 - GAP;
  function writeBox(i: number, cx: number, cz: number, zb: number, zt: number, lineRGB: RGB) {
    const hgt = Math.max(zt - zb, 0.0001);
    m4.makeScale(half * 2, hgt, half * 2);
    m4.setPosition(cx, zb, cz);
    blocks.setMatrixAt(i, m4);
    const xa = cx - half;
    const xb = cx + half;
    const za = cz - half;
    const zc = cz + half;
    const t = zt;
    const b = zb;
    const v = [
      xa, t, za, xb, t, za,
      xb, t, za, xb, t, zc,
      xb, t, zc, xa, t, zc,
      xa, t, zc, xa, t, za,
      xa, t, zc, xa, b, zc,
      xb, t, zc, xb, b, zc,
      xb, t, za, xb, b, za,
      xa, b, zc, xb, b, zc,
      xb, b, zc, xb, b, za,
    ];
    const arr = linePos.array as Float32Array;
    const col = lineCol.array as Float32Array;
    const o = i * EDGE_VERTS * 3;
    for (let k = 0; k < v.length; k++) arr[o + k] = v[k];
    for (let k = 0; k < EDGE_VERTS; k++) {
      col[o + k * 3] = lineRGB[0];
      col[o + k * 3 + 1] = lineRGB[1];
      col[o + k * 3 + 2] = lineRGB[2];
    }
  }
  function hideBox(i: number) {
    m4.makeScale(0, 0, 0);
    blocks.setMatrixAt(i, m4);
    (linePos.array as Float32Array).fill(0, i * EDGE_VERTS * 3, (i + 1) * EDGE_VERTS * 3);
  }
  function setFaces(i: number, top: RGB, s1: RGB, s2: RGB) {
    (cTop.array as Float32Array).set(top, i * 3);
    (cS1.array as Float32Array).set(s1, i * 3);
    (cS2.array as Float32Array).set(s2, i * 3);
  }

  function writeColors() {
    const dimmed = (c: RGB) => mix(c, pal.bg, 0.45 * dimT + 0.3 * explodeT);
    const gTop = dimmed(pal.top);
    const gS1 = dimmed(pal.s1);
    const gS2 = dimmed(pal.s2);
    // Other systems fade back while a stack is open, so the layers read on their own.
    const fade = (c: RGB) => mix(c, pal.bg, 0.35 * explodeT);
    blockCells.forEach((c, i) => {
      if (c.mod < 0) return setFaces(i, gTop, gS1, gS2);
      if (c.mod === input.selected) return setFaces(i, pal.acc, pal.accDark, pal.acc);
      if (flashOn() && flashMods.includes(c.mod)) return setFaces(i, pal.acc, pal.accDark, pal.acc);
      if (c.mod === hover) return setFaces(i, pal.ink, pal.s1, pal.s2);
      setFaces(i, fade(pal.top), fade(pal.s1), fade(pal.s2));
    });
    for (let j = 0; j < SLABS; j++) {
      const isTop = j === SLABS - 1;
      setFaces(blockCells.length + j, isTop ? pal.acc : pal.top, isTop ? pal.accDark : pal.s1, isTop ? pal.acc : pal.s2);
    }
    cTop.needsUpdate = cS1.needsUpdate = cS2.needsUpdate = true;
  }

  // ---- Interaction.
  const ray = new Raycaster();
  const ndc = new Vector2();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  const hit = new Vector3();
  function aim(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function pick(): { mod: number; link: number } {
    const hits = ray.intersectObject(blocks, false);
    for (const h of hits) {
      const id = h.instanceId ?? -1;
      if (id >= blockCells.length) return { mod: input.selected, link: -1 };
      if (id >= 0 && blockCells[id].mod >= 0) return { mod: blockCells[id].mod, link: -1 };
      if (id >= 0) break;
    }
    if (ray.ray.intersectPlane(floor, hit)) {
      const c = grid.cells.find((q) => q.x === Math.floor(hit.x) && q.y === Math.floor(hit.z));
      if (c && c.link >= 0) return { mod: -1, link: c.link };
    }
    return { mod: -1, link: -1 };
  }
  let downAt: { x: number; y: number } | null = null;
  const onMove = (e: PointerEvent) => {
    aim(e);
    if (e.pointerType === "mouse") {
      ptr = ray.ray.intersectPlane(floor, hit) ? { x: hit.x, z: hit.z } : null;
    }
    const p = pick();
    if (p.mod !== hover) {
      hover = p.mod;
      colorsDirty = true;
    }
    canvas.style.cursor = p.mod >= 0 || p.link >= 0 ? "pointer" : "default";
    kick();
  };
  const onLeave = () => {
    ptr = null;
    if (hover !== -1) colorsDirty = true;
    hover = -1;
    kick();
  };
  const onDown = (e: PointerEvent) => {
    downAt = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
    downAt = null;
    aim(e);
    const p = pick();
    if (p.mod >= 0) ev.onModule(p.mod);
    else if (p.link >= 0) ev.onLink(p.link);
    else ev.onGround();
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);

  // Scroll: the camera tips from isometric towards a plan view as the hero scrolls away.
  const onScroll = () => {
    const r = host.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height * 0.9)));
    if (Math.abs(t - tilt) > 0.001) {
      tilt = t;
      kick();
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const onTheme = () => {
    pal = readPalette();
    applyStaticColors();
    colorsDirty = true;
    kick();
  };
  window.addEventListener("themechange", onTheme);

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) kick();
  });
  io.observe(host);
  const onVis = () => kick();
  document.addEventListener("visibilitychange", onVis);

  // ---- Frame loop.
  const pv = new Vector3();
  function project(x: number, y: number, z: number): [number, number] {
    pv.set(x, y, z).project(camera);
    return [((pv.x + 1) / 2) * W, ((1 - pv.y) / 2) * H];
  }

  // Two blinks across FLASH_MS.
  function flashOn() {
    if (!flashMods.length) return false;
    const t = performance.now() - flashStart;
    if (t > FLASH_MS) return false;
    return Math.floor(t / (FLASH_MS / 4)) % 2 === 0;
  }

  function kick() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick(ts: number) {
    raf = 0;
    if (!visible || document.hidden) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(ts - last, 50) : 16;
    last = ts;
    if (!started) started = ts;
    clock += dt;

    // Frame-rate watch: if frames stay slow, drop resolution, then stop the packets.
    slow.push(dt);
    if (slow.length >= 90) {
      const avg = slow.reduce((a, b) => a + b, 0) / slow.length;
      slow.length = 0;
      if (avg > 24) {
        if (dpr > 1) {
          dpr = Math.max(1, dpr - 0.5);
          renderer.setPixelRatio(dpr);
          resize();
        } else lowPower = true;
      }
    }

    const k = Math.min(1, dt * 0.008);
    let moving = false;
    const ct = camTarget();
    for (const key of ["cx", "cy", "z"] as const) {
      const nv = cam[key] + (ct[key] - cam[key]) * k;
      if (Math.abs(nv - ct[key]) > 0.0005) moving = true;
      cam[key] = Math.abs(nv - ct[key]) > 0.0005 ? nv : ct[key];
    }
    const et = input.explode && input.selected >= 0 ? 1 : 0;
    const prevExplode = explodeT;
    explodeT += (et - explodeT) * k;
    if (Math.abs(explodeT - et) > 0.002) moving = true;
    else explodeT = et;
    if (explodeT !== prevExplode) colorsDirty = true;
    const dTarget = input.focused ? 1 : 0;
    const nd = dimT + (dTarget - dimT) * k;
    if (Math.abs(nd - dTarget) > 0.002) {
      moving = true;
      dimT = nd;
      colorsDirty = true;
    } else if (dimT !== dTarget) {
      dimT = dTarget;
      colorsDirty = true;
    }
    placeCamera();

    // Heights: hover lift, selected lift, and a one-off ripple when the scene first appears.
    const since = (ts - started) / 1000;
    const centre = N / 2;
    const narrow = W < 520;
    const hk = Math.min(1, dt * 0.012);
    blockCells.forEach((c, i) => {
      let tgt = c.base;
      if (ptr) {
        const dd = Math.hypot(c.x + 0.5 - ptr.x, c.y + 0.5 - ptr.z);
        if (dd < 2.6) tgt += (1 - dd / 2.6) * (c.mod >= 0 ? 0.35 : 0.75);
      }
      if (c.mod >= 0 && c.mod === input.selected) tgt += SELECTED_LIFT;
      const nh = heights[i] + (tgt - heights[i]) * hk;
      if (Math.abs(nh - tgt) > 0.001) moving = true;
      heights[i] = nh;
      let h = nh;
      if (since < 1.4) {
        const front = since * 11;
        const dd = Math.hypot(c.x + 0.5 - centre, c.y + 0.5 - centre);
        h += 0.45 * Math.exp(-((dd - front) ** 2) / 1.6) * (1 - since / 1.4);
        moving = true;
      }
      const isSel = c.mod >= 0 && c.mod === input.selected;
      if (isSel && explodeT > 0.01) return hideBox(i);
      writeBox(i, c.x + 0.5, c.y + 0.5, 0, h, c.mod >= 0 ? pal.ink : mix(pal.line, pal.bg, 0.45 * dimT));
    });

    // Pulled-apart layers.
    const sel = input.selected;
    const gap = slabGap(narrow) * explodeT;
    const showLayers = sel >= 0 && explodeT > 0.01;
    for (let j = 0; j < SLABS; j++) {
      const i = blockCells.length + j;
      if (!showLayers) {
        hideBox(i);
        continue;
      }
      const p = grid.pos[sel];
      const zb = j * (SLAB + gap);
      writeBox(i, p.x + 0.5, p.y + 0.5, zb, zb + SLAB, pal.ink);
    }
    blocks.instanceMatrix.needsUpdate = true;
    linePos.needsUpdate = true;
    lineCol.needsUpdate = true;
    if (flashMods.length) {
      if (performance.now() - flashStart > FLASH_MS) flashMods = [];
      colorsDirty = true;
      moving = true;
    }
    if (colorsDirty) {
      writeColors();
      colorsDirty = false;
    }

    // Packets: one per link, moving along its current route.
    packets.visible = !lowPower;
    if (!lowPower) {
      const arr = packetPos.array as Float32Array;
      fl.forEach((f, i) => {
        if (f.pts.length < 2) {
          arr[i * 3 + 1] = -99;
          return;
        }
        const u = (((clock * 0.0025) / Math.max(f.length, 1) + i * 0.37) % 1) * f.length;
        let acc = 0;
        for (let j = 1; j < f.pts.length; j++) {
          const p0 = f.pts[j - 1];
          const p1 = f.pts[j];
          const seg = Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]);
          if (u <= acc + seg || j === f.pts.length - 1) {
            const r = seg ? (u - acc) / seg : 0;
            arr[i * 3] = p0[0] + (p1[0] - p0[0]) * r + 0.5;
            arr[i * 3 + 1] = 0.02;
            arr[i * 3 + 2] = p0[1] + (p1[1] - p0[1]) * r + 0.5;
            break;
          }
          acc += seg;
        }
      });
      packetPos.needsUpdate = true;
    }

    // Layer labels first: out to the right of the stack, or to the left when the right has no room.
    const la = leaderPos.array as Float32Array;
    leaders.visible = showLayers && explodeT > 0.5;
    const taken: { l: number; r: number; t: number; b: number }[] = [];
    if (leaders.visible) {
      const p = grid.pos[sel];
      const reach = narrow ? 0.86 : 1.1;
      let maxW = 0;
      for (let j = 0; j < SLABS; j++) {
        const el = layerLabels[j];
        if (el.textContent !== MODULES[sel].layers[j]) {
          el.textContent = MODULES[sel].layers[j];
          layerW[j] = 0;
        }
        if (!layerW[j]) layerW[j] = el.offsetWidth;
        maxW = Math.max(maxW, layerW[j]);
      }
      const [rx] = project(p.x + 1 + reach, 0, p.y + 0.5 - reach);
      const left = rx + maxW > W - 6;
      for (let j = 0; j < SLABS; j++) {
        const el = layerLabels[j];
        const z = j * (SLAB + gap) + SLAB / 2;
        const ax = left ? p.x + GAP : p.x + 1 - GAP;
        const az = p.y + 0.5;
        const bx = left ? p.x - reach : p.x + 1 + reach;
        const bz = left ? p.y + 0.5 + reach : p.y + 0.5 - reach;
        la.set([ax, z, az, bx, z, bz], j * 6);
        const [sx, sy] = project(bx, z, bz);
        el.classList.toggle("is-left", left);
        el.style.opacity = String(Math.min(1, (explodeT - 0.5) * 2));
        el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
        const l = left ? sx - layerW[j] : sx;
        taken.push({ l: l - 4, r: l + layerW[j] + 4, t: sy - 16, b: sy + 12 });
      }
    } else for (const el of layerLabels) el.style.opacity = "0";

    // System names: hidden for the open stack itself and wherever they'd run into a layer name.
    // Where two names would overlap, the later one climbs on a longer tick until it is clear.
    const placed: { l: number; r: number; t: number; b: number }[] = [];
    const hits = (b: { l: number; r: number; t: number; b: number }, list: typeof placed) =>
      list.some((t) => b.l < t.r && b.r > t.l && b.t < t.b && b.b > t.t);
    const order = MODULES.map((_, i) => i).sort((a, b) => (a === sel ? -1 : b === sel ? 1 : 0));
    for (const i of order) {
      const el = modLabels[i];
      const on = i === sel;
      const c = modCell[i];
      let [x, y] = project(c.x + 0.5, heights[modIdx[i]], c.y + 0.5);
      let show = !(on && explodeT > 0.5) && (!narrow || on || i === hover) && x > 0 && x < W;
      let lift = 0;
      if (show) {
        if (!labelHalf[i]) labelHalf[i] = el.offsetWidth / 2;
        x = Math.min(Math.max(x, labelHalf[i] + 4), W - labelHalf[i] - 4);
        const at = (l: number) => ({ l: x - labelHalf[i] - 3, r: x + labelHalf[i] + 3, t: y - 46 - l, b: y - 20 - l });
        if (hits(at(0), taken)) show = false;
        else {
          while (lift < 72 && hits(at(lift), placed)) lift += 9;
          if (hits(at(lift), placed) || hits(at(lift), taken)) show = false;
          else placed.push(at(lift));
        }
      }
      el.style.opacity = show ? "1" : "0";
      if (show) {
        el.style.transform = `translate(${x.toFixed(1)}px, ${(y - lift).toFixed(1)}px)`;
        el.style.setProperty("--lift", `${lift}px`);
      }
    }
    leaderPos.needsUpdate = true;

    // When nothing but packets moves, draw every other frame.
    skip = !moving && !skip;
    if (moving || !skip) renderer.render(scene, camera);
    if (!readyFired) {
      readyFired = true;
      ev.onReady();
    }
    if (moving || !lowPower) raf = requestAnimationFrame(tick);
    else last = 0;
  }

  applyStaticColors();
  rebuildRoutes();
  resize();
  Object.assign(cam, camTarget()); // start at the resting view, no zoom on load
  onScroll();

  return {
    update(next) {
      const routesChanged = next.down !== input.down;
      if (next.selected !== input.selected) colorsDirty = true;
      const broke = [...next.down].filter((li) => !input.down.has(li));
      input = next;
      window.clearTimeout(routeTimer);
      if (routesChanged && broke.length) {
        // Show the hit first, then the reroute.
        flashMods = [...new Set(broke.flatMap((li) => LINKS[li]))];
        flashStart = performance.now();
        routeTimer = window.setTimeout(() => {
          rebuildRoutes();
          kick();
        }, FLASH_MS - 120);
      } else if (routesChanged) rebuildRoutes();
      kick();
    },
    blockRect(i) {
      const c = modCell[i];
      const top = heights[modIdx[i]];
      const half = 0.5 - GAP;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const dx of [-half, half])
        for (const dz of [-half, half])
          for (const y of [0, top]) {
            const [px, py] = project(c.x + 0.5 + dx, y, c.y + 0.5 + dz);
            x0 = Math.min(x0, px); x1 = Math.max(x1, px);
            y0 = Math.min(y0, py); y1 = Math.max(y1, py);
          }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.clearTimeout(routeTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("themechange", onTheme);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      for (const el of [...modLabels, ...layerLabels]) el.remove();
      scene.traverse((o) => {
        const g = (o as Mesh).geometry;
        if (g) g.dispose();
      });
      renderer.dispose();
    },
  };
}
