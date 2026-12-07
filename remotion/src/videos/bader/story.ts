// Douglas Bader leg drop, 1941. Timed to voice/words.json (234 words, 62.269 s).
export const FPS = 30;
export const TOTAL = 1868;
export const D0 = 0.0;
export const PARK: V3 = [70, D0, -75];
export const POND_AT: V3 = [70, D0, -75];
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const EXPLODE = 27.4; // strap snaps (kick)
export const PATCH = 45.15; // leg drop
export const KETTLE = 49.0; // analogy car drives off
export type Light = "day" | "golden";
export type Crowd = "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 284, light: "golden", crowd: "none", tau: (t) => t },
  { id: 2, a: 284, b: 619, light: "day", crowd: "none", tau: (t) => t },
  { id: 3, a: 619, b: 958, light: "day", crowd: "none", tau: (t) => t },
  { id: 4, a: 958, b: 1123, light: "day", crowd: "none", tau: (t) => t },
  { id: 5, a: 1123, b: 1355, light: "day", crowd: "none", tau: (t) => t },
  { id: 6, a: 1355, b: 1462, light: "day", crowd: "none", tau: (t) => t },
  { id: 7, a: 1462, b: 1604, light: "day", crowd: "none", tau: (t) => t },
  { id: 8, a: 1604, b: 1717, light: "day", crowd: "none", tau: (t) => t },
  { id: 9, a: 1717, b: TOTAL, light: "golden", crowd: "none", tau: (t) => t },
];
export const XFADE: Record<number, number> = { 2: 8, 8: 8, 9: 8 };
export const FLASH_AT = 284;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera (bridge grammar: glides 18-40 f, creeping holds, rolls) ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });


const S1a=(f:number)=>dolly([10,11,34],[0,8,0],pushK(f,0,0.002),{fov:47});
const S1b=(f:number)=>dolly([7,10,30],[0,7,0],pushK(f,80,0.0018,0.004,28),{fov:44,roll:-0.04});
const S2a=(f:number)=>dolly([-9,6,26],[0,3,-3],pushK(f,284,0.002),{fov:45});
const S2b=(f:number)=>dolly([8,5,23],[0,3,-3],pushK(f,450,0.002),{fov:43,roll:0.035});
const S3a=(f:number)=>dolly([10,11,33],[0,9,0],pushK(f,619,0.0018),{fov:45});
const S3b=(f:number)=>dolly([-9,10,30],[0,8,0],pushK(f,790,0.002),{fov:43,roll:-0.04});
const S4a=(f:number)=>dolly([8,6,25],[0,3,-5],pushK(f,958,0.002),{fov:44});
const S4b=(f:number)=>dolly([-7,5,22],[0,3,-5],pushK(f,1040,0.002),{fov:42,roll:0.035});
const S5a=(f:number)=>dolly([-5,4,10],[0,2,-8],pushK(f,1123,0.0016),{fov:44});
const S5b=(f:number)=>dolly([5,4,9],[0,2,-8],pushK(f,1240,0.0016),{fov:42,roll:-0.035});
const S6a=(f:number)=>dolly([10,11,34],[0,9,0],pushK(f,1355,0.0018),{fov:46});
const S6b=(f:number)=>dolly([-8,9,30],[0,7,0],pushK(f,1410,0.002),{fov:43,roll:0.035});
const S7a=(f:number)=>dolly([-8,6,25],[0,3,-5],pushK(f,1462,0.0018),{fov:44});
const S7b=(f:number)=>dolly([7,5,22],[0,3,-6],pushK(f,1530,0.0018),{fov:42,roll:-0.035});
const S8a=(f:number)=>dolly([9,8,30],[0,5,-8],pushK(f,1604,0.0018),{fov:45});
const S8b=(f:number)=>dolly([-8,7,27],[0,5,-8],pushK(f,1660,0.0018),{fov:43,roll:0.035});
const S9a=(f:number)=>zoom([8,6,26],[0,3,-4],46,pushK(f,1717,0.0016));
const S9b=(f:number)=>dolly([6,5,22],[0,3,-4],pushK(f,1790,0.0016),{fov:42,roll:-0.035});
const CAMS: Record<number, Key[]> = {
 1:[{f:0,s:S1a},{f:80,dur:28,s:S1b}],2:[{f:284,s:S2a},{f:450,dur:28,s:S2b}],
 3:[{f:619,s:S3a},{f:790,dur:28,s:S3b}],4:[{f:958,s:S4a},{f:1040,dur:24,s:S4b}],
 5:[{f:1123,s:S5a},{f:1240,dur:26,s:S5b}],6:[{f:1355,s:S6a},{f:1410,dur:28,s:S6b}],
 7:[{f:1462,s:S7a},{f:1530,dur:24,s:S7b}],8:[{f:1604,s:S8a},{f:1660,dur:28,s:S8b}],
 9:[{f:1717,s:S9a},{f:1790,dur:24,s:S9b}],
};

const KICKS: [number, number][] = [[EXPLODE, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(SHOTS[id - 1].tau(T(f)));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
 {f:0,cInf:0},{f:80,dur:28,cInf:8,focus:()=>[0,9,0]},{f:284,cInf:6,focus:()=>[0,3,-4]},
 {f:619,cInf:6,focus:()=>[0,10,0]},{f:958,cInf:8,focus:()=>[0,3,-8]},{f:1123,cInf:8,focus:()=>[0,2,-14]},
 {f:1355,cInf:6,focus:()=>[0,10,0]},{f:1462,cInf:6,focus:()=>[0,3,-8]},
 {f:1604,cInf:6,focus:()=>[0,5,-10]},{f:1717,cInf:0},
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [{a:1717,b:TOTAL,kit:"tree_oak",pos:[18,D0,-12],s:8}];
