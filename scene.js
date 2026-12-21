// papercraft / ESSENTIAL 新しい高札場 / scene.js — the full site, phase 1 (cafe + garden + inn 1F), built on the
// approved test card (scene_test_v2.js).
//
// ---- PAPER SPEC -----------------------------------------------------------------------------------------------------
// BRIEF      graduation design project ESSENTIAL: a tatami shop renovated into a cafe + goods + a one-house
//            inn, "新しい高札場", built from the project's own plans, sections and renders (origin = cafe SW
//            corner, metres, y = north / inward, the street on the south). An architectural paper MODEL,
//            never a render; no real brands.
// SUBJECT    the cafe as the town's front desk: the street facade (folds down with F), the tatami bench, the guest's
//            route from the street through the front desk and the garden to the inn
// PALETTE    see C (taken from the renders)
// LIGHT      dusk; lit glass, lightbox, pendants and the inn carry the warmth
// LENS       harness default, overview of the whole site; the hero ~8 % of the frame
// SCALE      1 m = 2.2 units (the hero is a ~1.65 m person); walls other than the facade are SECTION-CUT at 1.5 m
//            (thick walls with a dark cut top, as in an architectural model), so the rooms read from above
// TYPES      the facade a fold-down card; prisms (cut walls, counters, shelves, sofas, cars); platforms (tables, the
//            tatami bench, stair treads); cards (chairs, stools, people, signs); slotted crosses (pines, maples);
//            the garden, floors and paths printed into the page
// MOTION     harness hinges; F folds the facade; 1 / 2 walk the two routes of the plan
// QA         overview, facade folded, the guest route walked end to end, hero clips 0
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { platform, makeCard, prismFold, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createHarness, MOODS } from './harness.js';

const S = 2.2;
const wx = (mx) => (mx - 7.3) * S;
const wz = (my) => -(my - 4.8) * S;
const M = (m) => m * S;
const C = {
  street: '#5f5d5c', kerb: '#b9b6ae', gravel: '#d8cfbd', floor: '#4c4b4d', sand: '#ece6d8', moss: '#6f7f4a',
  board: '#2e2a28', post: '#4a3424', tile: '#3e6a9a', tileDark: '#2c4f78', iron: '#26262a', plaster: '#ebe4d4',
  wallIn: '#b9b2a6', cut: '#3a3634', glass: '#ffcf86', lattice: '#7a4a2e', door: '#8a5a38', cedar: '#c49a6a',
  tatami: '#c9c38e', heri: '#2f3f6a', ink: '#2a1c14', stone: '#8f8a80', walnut: '#5a3a28', chair: '#2f2b2a',
  marble: '#8f8d88', smokedOak: '#6a4a34', concrete: '#cfcbc2', fence: '#3a302a', pine: '#3f5a34', maple: '#d9772e',
  sofa: '#2f3a4f', yakisugi: '#2a2624', washi: '#f3e3c0', glassBlock: '#cfd8d2',
};
const JP = '"Hiragino Mincho ProN", "Hiragino Mincho Pro", "Yu Mincho", serif';
const HERO_AT = [wx(6.6), wz(-2.2)];      // on the street, in front of the cafe entrance

// phones and tablets (or ?lite): a lighter build. The harness renders at up to 2x device pixels with soft shadows on a
// 4096 map, the tilt-shift lens and every card printed for a 1080p frame: smooth on a laptop, slow on a phone. Here:
// at most 1.25x pixels (devicePixelRatio is replaceable; the harness reads it on every resize), cards printed at 0.7x
// (?res, read when the harness is created; the build time goes with its square), a 1024 shadow map, a gentler blur
const LITE = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 || new URLSearchParams(location.search).has('lite');
if (LITE) {
  try { window.devicePixelRatio = Math.min(window.devicePixelRatio || 1, 1.25); } catch (_) { /* a browser that keeps it */ }
  const q = new URLSearchParams(location.search);
  if (!q.has('res')) { q.set('res', '0.7'); history.replaceState(null, '', location.pathname + '?' + q + location.hash); }
}
// a phone held upright: the landscape overview left half the screen to the empty street
const PORTRAIT = innerHeight > innerWidth * 1.15;
const H = createHarness({
  ground: C.gravel,
  view: PORTRAIT ? { pitch: 54, dist: 118, target: [wx(8.2), 1.5, wz(10.6)] } : { pitch: 50, dist: 86, target: [wx(8.6), 1.5, wz(7.6)] },
  focus: [wx(8.6), 1.0, wz(5.2)],
  testView: { dist: 40, target: [wx(9.5), 1.5, wz(1.6)] },
  bounds: { x0: -70, x1: 80, z0: -70, z1: 50 },
  moods: { ...MOODS, dusk: { ...MOODS.dusk, post: { ...MOODS.dusk.post, haze: '#8f7f9a' } } },
  // autoOpen off: the harness would otherwise fold the WHOLE world on any click (a click to focus, then a walk
  // and every house lay down). The world rises once by a cue instead; F still folds the facade alone.
  mood: 'dusk', play: true, autoOpen: false,
  light: LITE ? { mapSize: 1024 } : {}, lens: LITE ? { maxBlur: 10 } : {},
  // feet radius 0.4 (~0.18 m) instead of the default 0.6: the inn's stair (0.9 m), its genkan door and the lane past
  // the TV left the hero a few centimetres to steer in, and walking by hand kept catching
  walk: { step: 0.75, radius: 0.4 },
  walkArea: { x0: wx(-1.2), x1: wx(19.6), z0: wz(18.2), z1: wz(-3.2) },
  camBox: { x0: wx(5), x1: wx(12), z0: wz(11), z1: wz(5) },
  subject: HERO_AT,
});
const { walk } = H;
const D = P2.draw2;
let rnd = P2.rng(11);

// ---- printed ground --------------------------------------------------------------------------------------------------
const rectW = (x0, y0, x1, y1) => [[wx(x0), wz(y0)], [wx(x1), wz(y0)], [wx(x1), wz(y1)], [wx(x0), wz(y1)]];
// the two routes drawn on the plan (metres): 地元の一日 and 宿泊客の一晩 (check-in -> east door -> the side path -> the inn)
const ROUTES = {
  local: [[3.0, -2.6], [7.5, -1.6], [10.0, -1.0], [6.6, -0.6], [6.6, 0.8], [5.6, 2.4], [5.4, 4.6]],
  guest: [[6.6, -2.2], [6.6, 0.8], [5.2, 1.6], [7.7, 1.6], [7.7, 6.6], [9.6, 6.8], [9.6, 8.6], [5.62, 8.6], [5.62, 10.4], [5.5, 12.3], [4.37, 12.3], [4.37, 15.5], [3.5, 16.37], [0.6, 16.37], [0.0, 16.3], [0.0, 15.4], [2.5, 15.3], [2.67, 14.4], [2.67, 13.4], [2.6, 12.3]],
};
const STEPPING = [[13.6, 9.9], [13.0, 10.7], [12.2, 11.2], [11.2, 11.0], [10.2, 10.6], [9.2, 10.2], [8.2, 10.1], [7.2, 10.0], [16.0, 9.7], [15.0, 9.8]];
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn }) => {
  washes([C.gravel, C.gravel, '#cfc5b0', '#ddd5c4']);
  // the old highway: asphalt with cracks and patched slabs, a concrete walk and kerb along the site
  torn(rectW(-40, -1.2, 50, -14), C.street);
  torn(rectW(-40, -0.4, 50, -1.2), C.kerb);
  for (let k = 0; k < 320; k++) { const x = -70 + r() * 150, z = wz(-1.4 - r() * 11); g.fillStyle = P2.rgba(r() < 0.5 ? '#4f4d4c' : '#7d7a76', 0.5); g.beginPath(); g.ellipse(X(x), Z(z), (0.1 + r() * 0.25) * ppu, (0.05 + r() * 0.1) * ppu, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = P2.rgba('#e9e4d8', 0.7); g.lineWidth = 0.18 * ppu; g.beginPath(); g.moveTo(X(-70), Z(wz(-1.5))); g.lineTo(X(80), Z(wz(-1.5))); g.stroke();
  // site gravel
  for (let k = 0; k < 3200; k++) { const x = wx(-1 + r() * 21), z = wz(-0.4 + r() * 18.6); g.fillStyle = P2.rgba(r() < 0.5 ? '#b9ae98' : '#f3ecdc', 0.55); g.beginPath(); g.arc(X(x), Z(z), (0.04 + r() * 0.05) * ppu, 0, 7); g.fill(); }
  // floors: cafe and inn in dark slate on the 910 grid, the annex and the genkan a touch lighter
  const slate = (x0, y0, x1, y1, c = C.floor) => {
    torn(rectW(x0, y0, x1, y1), c);
    g.strokeStyle = P2.rgba('#6a696b', 0.55); g.lineWidth = 0.05 * ppu;
    for (let mx = x0 + 0.91; mx < x1; mx += 0.91) { g.beginPath(); g.moveTo(X(wx(mx)), Z(wz(y0))); g.lineTo(X(wx(mx)), Z(wz(y1))); g.stroke(); }
    for (let my = y0 + 0.91; my < y1; my += 0.91) { g.beginPath(); g.moveTo(X(wx(x0)), Z(wz(my))); g.lineTo(X(wx(x1)), Z(wz(my))); g.stroke(); }
  };
  slate(0, 0, 14.6, 9.3); slate(-0.74, 9.6, 4.9, 16.9); slate(4.9, 9.6, 6.2, 13.3, '#5c5a58');
  // the kitchen and the wet areas: a pale tile
  for (const [a, b, c, d] of [[0.15, 0.15, 2.9, 4.0], [-0.6, 9.7, 1.2, 14.5]]) torn(rectW(a, b, c, d), '#a9a8a2');
  // the parking: pale concrete with joints
  torn(rectW(14.75, -0.4, 19.4, 9.0), C.concrete);
  g.strokeStyle = P2.rgba('#a9a59c', 0.6); g.lineWidth = 0.06 * ppu; for (const my of [3, 6]) { g.beginPath(); g.moveTo(X(wx(14.75)), Z(wz(my))); g.lineTo(X(wx(19.4)), Z(wz(my))); g.stroke(); }
  // the path between cafe and inn, and along the east side (the guests' way)
  torn(rectW(-0.7, 9.3, 14.6, 9.6), '#cfc6b2'); torn(rectW(14.6, 0.8, 15.9, 9.6), '#cfc6b2');
  // the dry garden: white sand, raked lines, rings round the moss islands, moss at the edges
  torn(rectW(6.2, 10.2, 19.3, 18.1), C.sand);
  g.strokeStyle = P2.rgba('#c9c0ae', 0.8); g.lineWidth = 0.07 * ppu;
  for (let my = 10.4; my < 18; my += 0.28) { g.beginPath(); for (let mx = 6.4; mx < 19.2; mx += 0.3) { const x = X(wx(mx)), z = Z(wz(my + Math.sin(mx * 0.6) * 0.06)); mx < 6.5 ? g.moveTo(x, z) : g.lineTo(x, z); } g.stroke(); }
  const ISLANDS = [[10.2, 14.6, 1.1], [13.8, 12.6, 0.9], [11.2, 12.2, 0.55]];
  for (const [mx, my, rr] of ISLANDS) {
    for (let k = 1.9; k > 0.3; k -= 0.28) { const rad = (rr + k) * S * ppu; g.fillStyle = C.sand; g.beginPath(); g.ellipse(X(wx(mx)), Z(wz(my)), rad, rad * 0.98, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(X(wx(mx)), Z(wz(my)), rad - 0.07 * ppu, rad * 0.98 - 0.07 * ppu, 0, 0, 7); g.stroke(); }
    torn(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.283, k = 1 + 0.08 * Math.sin(a * 3 + mx); return [wx(mx + Math.cos(a) * rr * k), wz(my + Math.sin(a) * rr * k)]; }), C.moss);
  }
  for (const [mx, my, rr] of [[18.3, 17.2, 1.4], [7.0, 17.4, 1.2], [18.6, 11.0, 0.9], [6.8, 11.0, 0.7]]) torn(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283, k = 1 + 0.12 * Math.sin(a * 3 + mx); return [wx(mx + Math.cos(a) * rr * k), wz(my + Math.sin(a) * rr * k * 0.8)]; }), C.moss);
  // stepping stones (the guests' path through the garden)
  for (const [mx, my] of STEPPING) { g.fillStyle = '#8f8a80'; g.beginPath(); g.ellipse(X(wx(mx)), Z(wz(my)), 0.28 * S * ppu, 0.22 * S * ppu, r(), 0, 7); g.fill(); g.strokeStyle = P2.rgba('#5f5a52', 0.7); g.lineWidth = 0.05 * ppu; g.stroke(); }
  // the two routes of the plan, as faint dashed lines on the page (a model's annotation)
  const dash = (pts, col) => { g.save(); g.setLineDash([0.5 * ppu, 0.35 * ppu]); g.strokeStyle = col; g.lineWidth = 0.14 * ppu; g.beginPath(); pts.forEach(([mx, my], i) => (i ? g.lineTo(X(wx(mx)), Z(wz(my))) : g.moveTo(X(wx(mx)), Z(wz(my))))); g.stroke(); g.restore(); };
  dash(ROUTES.local, P2.rgba('#2a2624', 0.55));
  dash(ROUTES.guest, P2.rgba('#6f7f3a', 0.7));
});


// ---- builders --------------------------------------------------------------------------------------------------------
const flat = (c, k = 0.06) => (P) => { P.gradient(P2.shade(c, k), P2.shade(c, -k), 0.3); P.felt(0.35); P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 }); };
const paintWood = (c) => (P) => { P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.12), 0.3); P.marks('stripe', { color: P2.shade(c, -0.3), alpha: 0.25, size: 0.05 }); P.felt(0.3); P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 }); };
const blocks = [];
walk.block((x, z) => blocks.some(([a, b, c, d]) => x > a && x < c && z > b && z < d));
const blockRect = (x0, y0, x1, y1, r = 0.15) => blocks.push([wx(x0) - r, wz(y1) - r, wx(x1) + r, wz(y0) + r]);

// a box on the plan (metres): a prism with its own wall and lid prints; walls, counters, shelves, sofas, cars
function box(x0, y0, x1, y1, h, { wall = flat(C.wallIn), lid = flat(C.cut, 0.03), block = true, seed = 1, on2 = false } = {}) {
  const L = M(x1 - x0), Dd = M(y1 - y0);
  const node = prismFold([[0, 0], [L, 0], [L, -Dd], [0, -Dd]], { h: M(h), roof: 'flat', paper: H.paper, seed, paints: { wall, roof: lid }, print: H.cardOpts(wx((x0 + x1) / 2), wz(y0)) });
  const p = H.popup(null, null, { node, height: M(h), x: wx((x0 + x1) / 2), z: wz(y0), yaw: 0, parent: on2 ? floor2 : null });
  if (block) (on2 ? block2 : blockRect)(x0, y0, x1, y1);
  return p;
}
// a section-cut wall, 120 thick, cut at 1.5 m (along x or along y)
const CUT = 1.5;
let wallSeed = 300;
// walls along x stop 1 cm short at each end and walls along y stand 2 cm taller, so no two walls share a face or a
// lid where they meet (coplanar cards flicker as the camera moves)
const wallX = (x0, x1, y, h = CUT, o = {}) => box(x0 + 0.01, y - 0.06, x1 - 0.01, y + 0.06, h, { seed: wallSeed += 7, ...o });
const wallY = (x, y0, y1, h = CUT, o = {}) => box(x - 0.06, y0, x + 0.06, y1, h + 0.02, { seed: wallSeed += 7, ...o });
// a window band: a low wall to the sill and a lit glass card above it, cut at the same height
function windowX(x0, x1, y, sill = 0.85) { wallX(x0, x1, y, sill); const gl = H.popup(P2.shape.rect(M(x1 - x0), M(CUT - sill)), (P) => { P.fill('#e9d9b0'); P.marks('panel', { color: C.post, alpha: 0.8, size: 0.3, width: 2 }); P.glow((g) => { g.globalAlpha = 0.18; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); }, { x: wx((x0 + x1) / 2), z: wz(y) - 0.02, yaw: 0 }); H.glowing(gl.group); return gl; }
// four wood-framed sliding doors (like the street entrance), cut at 1.5 m: a lit printed card the walk passes through
function slidingDoorX(x0, x1, y, n = 4) {
  const cx = (x0 + x1) / 2, pw = (x1 - x0) / n, R = (gg, a, b, c, d) => gg.fillRect(M(a - cx), M(b), M(c - a), M(d - b));
  const gl = H.popup(P2.shape.rect(M(x1 - x0), M(CUT)), (P) => {
    P.fill(C.glass); P.glow((g) => { g.globalAlpha = 0.18; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); });
    P.layer((gg) => { for (let i = 0; i < n; i++) { const a = x0 + i * pw; R(gg, a, 0, a + pw, 0.55); R(gg, a, 0, a + 0.06, CUT); R(gg, a + pw - 0.06, 0, a + pw, CUT); R(gg, a, CUT - 0.05, a + pw, CUT); } }, C.door, { lip: 0.7 });
    P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 });
  }, { x: wx(cx), z: wz(y) - 0.02, yaw: 0 });
  H.glowing(gl.group); return gl;
}

// tables (platforms), chairs and stools (cards facing the camera: a side-on chair reads as a sliver from above)
const chairPts = (s = 1) => P2.fromDrawing((g) => { D.rect(g, -0.21, 0.42, 0.42, 0.05); D.rect(g, -0.2, 0.45, 0.06, 0.4); D.rect(g, -0.2, 0.78, 0.4, 0.08, 0.03); D.rect(g, -0.19, 0, 0.04, 0.45); D.rect(g, 0.15, 0, 0.04, 0.45); }, { w: 0.46, h: 0.88, name: 'chair' }).map(([x, y]) => [M(x * s), M(y * s)]);
const bentChairPts = () => P2.fromDrawing((g) => { D.rect(g, -0.22, 0.42, 0.44, 0.06); D.ell(g, 0, 0.72, 0.22, 0.2); D.rect(g, -0.2, 0, 0.04, 0.45); D.rect(g, 0.16, 0, 0.04, 0.45); }, { w: 0.48, h: 0.94, name: 'bent chair' }).map(([x, y]) => [M(x), M(y)]);
const stoolPts = (h = 0.72) => P2.fromDrawing((g) => { D.rect(g, -0.18, h - 0.05, 0.36, 0.06, 0.03); D.rect(g, -0.15, 0, 0.04, h); D.rect(g, 0.11, 0, 0.04, h); D.rect(g, -0.15, h * 0.35, 0.3, 0.03); }, { w: 0.4, h: h + 0.02, name: 'stool' }).map(([x, y]) => [M(x), M(y)]);
const legsPts = (W, Hh) => P2.fromDrawing((g) => { D.rect(g, -W / 2, Hh - 0.12, W, 0.12); D.rect(g, -W / 2 + 0.06, 0, 0.1, Hh); D.rect(g, W / 2 - 0.16, 0, 0.1, Hh); }, { w: W + 0.02, h: Hh + 0.02, name: 'legs' });
function table(x0, y0, x1, y1, { h = 0.72, top = C.walnut, legs = C.walnut, marble = false } = {}) {
  const w = M(x1 - x0), d = M(y1 - y0);
  const deck = marble ? (P) => { P.gradient(P2.shade(C.marble, 0.1), P2.shade(C.marble, -0.08), 0.7); P.marks('hatch', { color: '#e9e6e0', alpha: 0.35, size: 0.12, angle: 0.7, width: 0.8 }); P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 }); } : paintWood(top);
  const t = platform({ w, d, h: M(h), paper: H.paper, seed: Math.round(x0 * 31 + y0 * 17), facePts: legsPts(w, M(h)), supportPts: legsPts(w * 0.9, M(h)).map(([x, y]) => [x, y - M(h)]),
    paints: { face: paintWood(legs), deck, support: paintWood(legs) }, print: H.cardOpts(wx((x0 + x1) / 2), wz(y0)) });
  H.popup(null, null, { node: t, height: M(h), x: wx((x0 + x1) / 2), z: wz(y0), yaw: 0, level: true });
  blockRect(x0, y0, x1, y1, 0.1);
}
const chair = (mx, my, pts = chairPts(), c = C.chair) => H.popup(pts, paintWood(c), { x: wx(mx), z: wz(my), yaw: 0 });

// the facade (from the test card): a card turned round so it folds DOWN onto the street; its back print is the street face
const FACADE_H = 3.3;
function paintFacade(P) {
  const R = (gg, x0, y0, x1, y1) => gg.fillRect(M(x0 - 7.3), M(y0), M(x1 - x0), M(y1 - y0));
  P.fill(C.plaster); P.felt(0.4);
  P.layer((gg) => R(gg, 0, 0, 14.6, 1.0), C.board, { lip: 0.6 });
  P.marks('stripe', { color: P2.shade(C.board, -0.3), alpha: 0.5, size: 0.012, angle: Math.PI / 2, region: { x0: M(-7.3), x1: M(7.3), y0: 0, y1: M(1.0) } });
  P.layer((gg) => { for (const x of [0, 2.6, 4.9, 8.3, 11.75, 14.45]) R(gg, x, 0, x + 0.15, 2.75); R(gg, 0, 2.6, 14.6, 2.75); }, C.post, { lip: 0.7, shadow: 1 });
  P.layer((gg) => R(gg, 0, 2.78, 14.6, 3.3), C.tileDark, { lip: 0.8, shadow: 1 });
  P.layer((gg) => { for (let x = 0.05; x < 14.6; x += 0.27) { gg.beginPath(); gg.ellipse(M(x + 0.12 - 7.3), M(2.86), M(0.12), M(0.1), 0, 0, 7); gg.fill(); } }, C.tile, { lip: 1 });
  P.marks('stripe', { color: P2.shade(C.tile, 0.3), alpha: 0.35, size: 0.03, angle: Math.PI / 2, region: { x0: M(-7.3), x1: M(7.3), y0: M(2.95), y1: M(3.3) } });
  const lit = [[0.3, 1.0, 2.5, 2.45], [5.05, 0.05, 8.2, 2.5], [8.45, 0.49, 11.6, 2.25], [12.2, 1.0, 14.3, 2.3]];
  P.layer((gg) => { for (const o of lit) R(gg, ...o); }, C.glass, { lip: 0.4, shadow: 0.8 });
  P.glow((gg) => { gg.globalAlpha = 0.2; for (const o of lit) R(gg, ...o); });
  P.layer((gg) => { for (const [a, b, c, d] of [lit[0], lit[3]]) { for (let x = a + 0.05; x < c; x += 0.1) R(gg, x, b, x + 0.045, d); R(gg, a, b, c, b + 0.06); R(gg, a, d - 0.06, c, d); } }, C.lattice, { lip: 0.6 });
  P.layer((gg) => { const x0 = 5.05, w = (8.2 - 5.05) / 4; for (let i = 0; i < 4; i++) { const a = x0 + i * w; R(gg, a, 0.05, a + w, 0.55); R(gg, a, 0.05, a + 0.06, 2.5); R(gg, a + w - 0.06, 0.05, a + w, 2.5); R(gg, a, 2.44, a + w, 2.5); R(gg, a, 1.55, a + w, 1.59); } }, C.door, { lip: 0.7 });
  P.layer((gg) => { R(gg, 8.45, 0.49, 8.75, 2.25); R(gg, 11.3, 0.49, 11.6, 2.25); }, C.iron, { lip: 0.5 });
  P.layer((gg) => R(gg, 8.45, 2.27, 11.6, 2.6), C.iron, { lip: 0.8, shadow: 1 });
  P.layer((gg) => { for (const [x, w] of [[8.6, 0.38], [9.1, 0.3], [9.55, 0.42], [10.12, 0.32], [10.6, 0.4], [11.1, 0.32]]) R(gg, x, 2.32, x + w, 2.55); }, C.plaster, { lip: 1, shadow: 1 });
  // the lightbox: brighter than the wall, with a dark frame so it reads against the plaster
  P.layer((gg) => R(gg, 3.42, 1.32, 4.08, 1.98), C.post, { lip: 0.4, shadow: 1.2 });
  P.layer((gg) => R(gg, 3.46, 1.36, 4.04, 1.94), '#fffaf0', { lip: 1 });
  P.layer((gg) => { R(gg, 3.735, 1.5, 3.765, 1.86); R(gg, 3.6, 1.74, 3.9, 1.77); }, C.ink, { lip: 0 });
  P.glow((gg) => { gg.globalAlpha = 0.85; R(gg, 3.46, 1.36, 4.04, 1.94); });
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 10 });
}
const paintInside = (P) => { P.gradient(P2.shade(C.wallIn, 0.04), P2.shade(C.wallIn, -0.06), 0.3); P.felt(0.4); P.layer((g) => g.fillRect(P.box.x0, P.box.y0, P.box.w, M(0.12)), C.walnut, { lip: 0.5 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); };
const facadeCard = makeCard(P2.shape.rect(M(14.6), M(FACADE_H)), { paint: paintInside, back: paintFacade, paper: H.paper, pxPerUnit: 40, seed: 5, thickness: 0.1, edgeWidth: 0.08 });
const facade = H.popup(null, null, { node: facadeCard, height: M(FACADE_H), x: wx(7.3), z: wz(0), yaw: Math.PI });
H.glowing(facade.group);
let facadeUp = true;
// the standing facade blocks the street except at the doors; folded, it lies on the street and does not
const facadeBlocks = [[0, 5.05], [8.2, 14.6]].map(([a, b]) => [wx(a) - 0.2, wz(0.08) - 0.2, wx(b) + 0.2, wz(-0.08) + 0.2]);
walk.block((x, z) => facadeUp && facadeBlocks.some(([a, b, c, d]) => x > a && x < c && z > b && z < d));
const setFacade = (up) => { facadeUp = up; H.fold(facade, up); };
addEventListener('keydown', (e) => { if (e.code === 'KeyF') setFacade(!facadeUp); });
window.__facade = setFacade;

// the tatami bench, outside and inside the wall line
function tatamiBench(mx0, mx1, my0, my1) {
  const w = M(mx1 - mx0), d = M(my1 - my0), h = M(0.485);
  const paintCedar = (P) => { P.gradient(P2.shade(C.cedar, 0.12), P2.shade(C.cedar, -0.12), 0.3); P.marks('stripe', { color: P2.shade(C.cedar, -0.3), alpha: 0.3, size: 0.1 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 }); };
  const paintTatami = (P) => { const { box: b } = P, n = 4, tw = b.w / n; P.fill(C.tatami); P.marks('stripe', { color: P2.shade(C.tatami, -0.18), alpha: 0.45, size: 0.025, angle: Math.PI / 2 }); P.layer((gg) => { for (let i = 0; i < n; i++) { gg.fillRect(b.x0 + i * tw, b.y0, tw * 0.05, b.h); gg.fillRect(b.x0 + (i + 1) * tw - tw * 0.05, b.y0, tw * 0.05, b.h); } gg.fillRect(b.x0, b.y0 + b.h * 0.48, b.w, b.h * 0.04); }, C.heri, { lip: 0.6 }); P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 }); };
  const node = platform({ w, d, h, paper: H.paper, seed: 77 + Math.round(my0 * 10), paints: { face: paintCedar, deck: paintTatami, support: paintCedar }, print: H.cardOpts(wx((mx0 + mx1) / 2), wz(my0)) });
  H.popup(null, null, { node, height: h, x: wx((mx0 + mx1) / 2), z: wz(my0), yaw: 0, level: true });
  blockRect(mx0, my0, mx1, my1, 0.1);
}
tatamiBench(8.45, 11.6, -0.65, -0.06);
tatamiBench(8.45, 11.6, 0.06, 0.9);

// ---- the cafe (plan: 配置兼1F平面) ----------------------------------------------------------------------------------
// cut walls: west, east (a door to the parking at y 1.0-1.9), the hall / annex line (windows), the annex north wall
wallY(0.06, 0, 9.3);
wallY(14.54, 0, 1.0); wallY(14.54, 1.9, 9.3);
// the hall's north line (plan): windows at 4.9-6.1 and 6.7-8.0, four wood-framed sliding doors at 8.3-11.8
// (like the street entrance: a printed card you walk through) opening onto the covered walk (軒下) and the garden
wallX(0, 4.9, 7.3); windowX(4.9, 6.1, 7.3); wallX(6.1, 6.7, 7.3); windowX(6.7, 8.0, 7.3); wallX(8.0, 8.3, 7.3);
slidingDoorX(8.3, 11.8, 7.3); wallX(11.8, 14.6, 7.3);
// the covered walk north of the hall has only posts on the plan, no wall; only the two toilets are walled:
// the west one (x 0-1.3, the full depth, its door on the east at y 8.3-9.05) and the small one (x 2.2-4.2, 1 m deep, door north at 3.3-4.0)
wallX(0, 1.3, 9.24); wallY(1.3, 7.3, 8.3); wallY(1.3, 9.05, 9.24);
wallY(2.2, 7.3, 8.27); wallY(4.2, 7.3, 8.27); wallX(2.2, 3.3, 8.27); wallX(4.0, 4.2, 8.27);
for (const [px, py] of [[1.85, 9.24], [4.6, 9.24], [6.4, 9.24], [8.2, 9.24], [11.8, 9.24]]) box(px - 0.06, py - 0.06, px + 0.06, py + 0.06, CUT + 0.04, { wall: paintWood(C.smokedOak), lid: flat(C.cut, 0.03), seed: Math.round(px * 10) });
for (const [mx, my] of [[0.75, 7.85], [2.75, 7.8]]) H.popup(P2.fromDrawing((g) => { D.rect(g, -0.2, 0, 0.4, 0.42, 0.08); D.ell(g, 0, 0.42, 0.22, 0.1); D.rect(g, -0.18, 0.42, 0.36, 0.35, 0.06); }, { w: 0.5, h: 0.8, name: 'wc' }).map(([x, y]) => [M(x), M(y)]), flat('#f2efe8'), { x: wx(mx), z: wz(my), yaw: 0 });
// the kitchen: a counter along the west wall, an island, a fridge; the kitchen's north wall
const counterWall = (P) => { P.gradient(P2.shade(C.walnut, 0.08), P2.shade(C.walnut, -0.12), 0.3); P.marks('stripe', { color: P2.shade(C.walnut, -0.3), alpha: 0.3, size: 0.06, angle: Math.PI / 2 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
const counterTop = (c = '#d9d4ca') => (P) => { P.gradient(P2.shade(c, 0.06), P2.shade(c, -0.06), 0.5); P.innerShade(C.ink, { alpha: 0.2, blurPx: 5 }); };
box(0.15, 0.3, 0.8, 3.9, 0.9, { wall: counterWall, lid: counterTop('#9a9a98') });
box(1.95, 1.1, 2.55, 3.1, 0.9, { wall: counterWall, lid: counterTop('#9a9a98') });
box(0.2, 0.2, 0.9, 0.75, 1.5, { wall: flat('#d8d6d0'), lid: flat('#c9c7c0') });
wallX(0, 2.9, 4.0);
// the L-shaped front desk with the register (受付 / フロント)
box(3.0, 3.7, 4.8, 4.1, 1.05, { wall: counterWall, lid: counterTop(C.marble) });
box(4.2, 0.8, 4.8, 3.7, 1.05, { wall: counterWall, lid: counterTop(C.marble) });
H.popup(P2.fromDrawing((g) => { D.rect(g, -0.18, 0, 0.36, 0.22, 0.03); D.rect(g, -0.12, 0.2, 0.24, 0.16, 0.03); }, { w: 0.4, h: 0.4, name: 'register' }).map(([x, y]) => [M(x), M(y) + M(1.05)]), flat('#d9512e'), { x: wx(4.5), z: wz(2.4), yaw: 0 });
// the long marble table with the smoked-oak column φ450 through it, stools round it
table(4.2, 5.4, 6.5, 6.4, { h: 0.9, marble: true, legs: '#3a3634' });
{ const col = box(5.05, 5.7, 5.5, 6.15, 1.5, { wall: paintWood(C.smokedOak), lid: flat(P2.shade(C.smokedOak, -0.2)) }); void col; }
for (const [mx, my] of [[4.5, 6.75], [5.1, 6.75], [5.7, 6.75], [6.3, 6.75], [4.6, 5.0], [5.3, 5.0], [6.0, 5.0], [6.85, 5.9]]) chair(mx, my, stoolPts(0.75), '#2a2828');
// two 4-seat walnut tables on the west, bentwood chairs
for (const my of [6.0, 4.6]) { table(0.5, my, 2.0, my + 0.8); for (const mx of [0.75, 1.75]) { chair(mx, my - 0.3, bentChairPts(), C.walnut); chair(mx, my + 1.1, bentChairPts(), C.walnut); } }
// the glass-block wall with the bar counter on its north side and stools
H.popup(P2.shape.rect(M(3.5), M(1.9)), (P) => { const { box: b } = P; P.fill(C.glassBlock); P.marks('panel', { color: '#9aa8a2', alpha: 0.7, size: 0.1, width: 1.6, light: 'rgba(255,255,250,0.6)' }); P.glow((g) => { g.globalAlpha = 0.12; g.fillRect(b.x0, b.y0, b.w, b.h); }); P.innerShade(C.ink, { alpha: 0.2, blurPx: 6 }); }, { x: wx(10.15), z: wz(4.2), yaw: 0 });
blockRect(8.4, 4.15, 11.9, 4.25);
box(8.4, 4.3, 11.9, 4.6, 1.0, { wall: counterWall, lid: counterTop(C.walnut) });
for (let i = 0; i < 5; i++) chair(8.8 + i * 0.7, 5.15, stoolPts(0.72), '#5a3a28');
// the sofa corner: two navy sofas facing each other and a low table
const sofaWall = flat(C.sofa, 0.08), sofaLid = (P) => { P.fill(P2.shade(C.sofa, 0.1)); P.marks('panel', { color: P2.shade(C.sofa, -0.3), alpha: 0.5, size: 0.3, width: 1.5 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
box(8.7, 2.4, 9.4, 3.9, 0.45, { wall: sofaWall, lid: sofaLid }); box(10.9, 2.4, 11.6, 3.9, 0.45, { wall: sofaWall, lid: sofaLid });
table(9.8, 2.8, 10.5, 3.5, { h: 0.38 });
// the goods shelf (収納の箱) by the front desk
const paintShelf = (P) => {
  const { box: b } = P, cols = 4, rows = 3, cw = b.w / cols, rh = b.h / rows;
  P.fill(P2.shade(C.walnut, -0.1)); P.felt(0.3);
  P.layer((gg) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) gg.fillRect(b.x0 + i * cw + cw * 0.08, b.y0 + j * rh + rh * 0.1, cw * 0.84, rh * 0.8); }, '#6a4a32', { lip: 0.4, shadow: 1 });
  const goods = ['#efe6d4', '#c8a070', '#8a8a86', '#efe6d4', '#2f3f6a', '#a8a86a'];
  P.layer((gg) => { let k = 0; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { gg.fillStyle = goods[k++ % goods.length]; const n = 2 + ((i + j) % 2); for (let q = 0; q < n; q++) gg.fillRect(b.x0 + i * cw + cw * (0.14 + q * 0.26), b.y0 + j * rh + rh * 0.1, cw * 0.2, rh * (0.35 + ((q + j) % 3) * 0.12)); } }, '#fff', { lip: 0.8, shadow: 0.8 });
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 6 });
};
box(6.2, 2.0, 7.1, 4.2, 1.5, { wall: paintShelf, lid: flat(C.walnut) });
// 2-seat walnut tables along the east wall
for (const my of [6.4, 5.2, 4.0, 2.8]) { table(13.1, my, 13.9, my + 0.6); chair(13.5, my - 0.3); chair(12.75, my + 0.3); }
table(13.1, 0.3, 13.9, 0.9); chair(13.5, 0.0); chair(12.75, 0.6);
// washi pendants: warm light pools over the tables
for (const [mx, my] of [[1.25, 6.4], [1.25, 5.0], [5.3, 5.9], [10.1, 3.2], [13.5, 5.2], [13.5, 2.8], [10.1, 5.6]]) H.lamp(wx(mx), M(2.3), wz(my), 0.55, 7);

// ---- the inn 1F (民宿: x -0.74 .. 4.9, y 9.6 .. 16.9) -----------------------------------------------------------------
const yak = (P) => { P.gradient(P2.shade(C.yakisugi, 0.08), P2.shade(C.yakisugi, -0.06), 0.3); P.marks('stripe', { color: P2.shade(C.yakisugi, 0.15), alpha: 0.35, size: 0.015, angle: Math.PI / 2 }); P.felt(0.3); };
wallY(-0.68, 9.6, 16.9, CUT, { wall: yak }); wallY(4.84, 13.3, 16.9, CUT, { wall: yak });
wallX(-0.74, 4.9, 16.84, CUT, { wall: yak });
wallX(-0.74, 4.9, 9.66, CUT, { wall: yak });
// the genkan annex (玄関): its door on the SOUTH wall at x 5.2-6.05, off the covered walk (plan, measured); the east wall
// is closed; from the genkan the guests step up (+150) into the inn through the opening at y 11.5-13.1
wallY(6.14, 9.6, 13.3, CUT, { wall: yak }); wallX(4.9, 6.2, 13.24, CUT, { wall: yak });
wallX(4.9, 5.2, 9.66, CUT, { wall: yak }); wallX(6.05, 6.2, 9.66, CUT, { wall: yak });
wallY(4.84, 9.6, 11.5, CUT, { wall: yak }); wallY(4.84, 13.1, 13.3, CUT, { wall: yak });
// wet areas on the west: bath, washroom, toilet
wallY(1.2, 9.7, 14.5); wallX(-0.68, 1.2, 11.3); wallX(-0.68, 1.2, 12.7); wallX(-0.68, 1.2, 14.5);
box(-0.55, 9.8, 0.4, 11.15, 0.55, { wall: flat('#e9e6e0'), lid: (P) => { P.fill('#dfe3e2'); P.marks('wave', { color: '#b9c6c8', alpha: 0.6, size: 0.12 }); } });
box(-0.55, 11.5, 0.2, 12.5, 0.85, { wall: counterWall, lid: counterTop('#e9e6e0') });
H.popup(P2.fromDrawing((g) => { D.rect(g, -0.2, 0, 0.4, 0.42, 0.08); D.ell(g, 0, 0.42, 0.22, 0.1); D.rect(g, -0.18, 0.42, 0.36, 0.35, 0.06); }, { w: 0.5, h: 0.8, name: 'wc' }).map(([x, y]) => [M(x), M(y)]), flat('#f2efe8'), { x: wx(0.2), z: wz(13.8), yaw: 0 });
// the kitchen strip, the dining table (4 chairs), the sofa facing the TV, the reading chair
box(1.3, 9.75, 4.6, 10.4, 0.9, { wall: counterWall, lid: counterTop('#9a9a98') });
table(1.9, 11.5, 3.3, 12.6);
for (const mx of [2.25, 2.95]) { chair(mx, 11.2); chair(mx, 12.9); }
box(2.0, 13.2, 2.7, 15.1, 0.45, { wall: flat('#4a4644', 0.08), lid: (P) => { P.fill('#5a5654'); P.marks('panel', { color: '#3a3634', alpha: 0.5, size: 0.3, width: 1.5 }); } });
box(3.75, 13.6, 3.95, 14.8, 1.0, { wall: flat('#1e1e20'), lid: flat('#2a2a2c') });   // TV
H.popup(bentChairPts(), paintWood(C.walnut), { x: wx(0.5), z: wz(15.5), yaw: 0 });
// the walnut cantilever stair (無欄杆): the whole flight (民宿斷面圖: 2.6 + 0.21 m in 13 risers), rising west along the
// north wall from x 3.2 to the 2F landing at x 0.47; one walk ramp under the treads (see the 2F section)
const ST_X0 = 0.47, ST_X1 = 3.2, ST_Y0 = 15.92, ST_Y1 = 16.82, F2 = 2.81, ST_N = 13;
for (let i = 1; i <= ST_N; i++) { const run = (ST_X1 - ST_X0) / ST_N, x0 = ST_X1 - i * run, h = i * F2 / ST_N; const t = platform({ w: M(run), d: M(ST_Y1 - ST_Y0), h: M(h), paper: H.paper, seed: 900 + i, support: false, paints: { face: paintWood(C.walnut), deck: paintWood(P2.shade(C.walnut, 0.15)), support: paintWood(C.walnut) }, print: H.cardOpts(wx(x0), wz(ST_Y0)) }); H.popup(null, null, { node: t, height: M(h), x: wx(x0 + run / 2), z: wz(ST_Y0), yaw: 0, level: true }); }
for (const [mx, my] of [[2.6, 12.0], [2.4, 14.2], [5.5, 11.0]]) H.lamp(wx(mx), M(2.2), wz(my), 0.5, 6);

// ---- outside: fences, the parking, the garden, the street ---------------------------------------------------------------
const fenceP = (P) => { P.gradient(P2.shade(C.fence, 0.08), P2.shade(C.fence, -0.08), 0.2); P.marks('stripe', { color: P2.shade(C.fence, 0.2), alpha: 0.3, size: 0.02, angle: Math.PI / 2 }); P.felt(0.3); };
wallY(-0.95, 0, 9.6, 1.2, { wall: fenceP }); wallY(-0.95, 16.9, 18.2, 1.2, { wall: fenceP });
wallX(-0.95, 19.4, 18.2, 1.8, { wall: fenceP });
wallY(19.4, 0, 18.2, 1.2, { wall: fenceP });
// parking | garden: one gate only, at the cafe's NE corner (14.6-15.9, the guests' way); the rest is fence
wallX(15.9, 19.4, 9.2, 1.2, { wall: fenceP });
// the parking: one kei car at the back (a tall wagon, 1.48 x 3.4 x 1.72 m): the body, a glass cabin set in, the roof, wheels
const carLid = (c) => (P) => { const { box: b } = P; P.fill(c); P.layer((g) => { g.fillRect(b.x0 + b.w * 0.1, b.y0 + b.h * 0.18, b.w * 0.8, b.h * 0.16); g.fillRect(b.x0 + b.w * 0.1, b.y0 + b.h * 0.7, b.w * 0.8, b.h * 0.12); }, '#3a4652', { lip: 0.6 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
{ const kei = '#7fc2a4', x0 = 16.55, x1 = 18.03, y0 = 5.2, y1 = 8.6;
  box(x0 + 0.04, y0 + 0.55, x1 - 0.04, y1 - 0.06, 1.72, { wall: flat('#33404c', 0.05), lid: carLid(kei), seed: 503, block: false });
  box(x0, y0, x1, y1, 1.0, { wall: flat(kei, 0.06), lid: flat(P2.shade(kei, 0.06), 0.03), seed: 505 });
  for (const yy of [y0 + 0.3, y1 - 0.75]) for (const [a, b] of [[x0 - 0.05, x0 + 0.01], [x1 - 0.01, x1 + 0.05]]) box(a, yy, b, yy + 0.5, 0.36, { wall: flat('#1e1e20', 0.05), lid: flat('#2a2a2c'), seed: 507, block: false }); }
// garden: stones on the moss islands, pines and maples (slotted crosses), round clipped shrubs
const peak = (w, h, lean) => { const p = [[w / 2, 0]]; for (let i = 1; i < 24; i++) { const t = i / 24, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.6)) * (0.95 + 0.05 * Math.sin(t * 9))]); } p.push([-w / 2, 0]); return p; };
const paintStone = (c) => (P) => { const { box: b } = P; P.gradient(P2.shade(c, 0.18), P2.shade(c, -0.1), 0.5); P.felt(0.5); P.layer((g) => { g.beginPath(); g.moveTo(b.x0 + b.w * 0.55, b.y0); g.lineTo(b.x1, b.y0); g.lineTo(b.x0 + b.w * 0.45, b.y1); g.closePath(); g.fill(); }, P2.shade(c, -0.22), { lip: 0.6 }); P.marks('dab', { color: '#6f7a4a', alpha: 0.45, size: 0.08, region: { ...b, y1: b.y0 + b.h * 0.3 } }); };
function stones(mx, my, size = 1, n = 3) { const r = P2.rng(Math.round(mx * 13 + my * 7)); for (let k = 0; k < n; k++) { const h = M(0.5 + r() * 0.45) * size * (k === 1 ? 1.35 : 1), w = h * (0.9 + r() * 0.4); H.popup(peak(w, h, 0.2 + r() * 0.3), paintStone(P2.shade(C.stone, (r() - 0.5) * 0.15)), { x: wx(mx) + (k - (n - 1) / 2) * w * 0.5, z: wz(my) + (k % 2) * 0.5, yaw: (r() - 0.5) * 0.5 }); } blockRect(mx - 0.8, my - 0.8, mx + 0.8, my + 0.8, 0); }
stones(10.2, 14.6, 1.2, 3); stones(13.8, 12.6, 1.0, 2); stones(11.2, 12.2, 0.7, 1);
const pinePts = (s) => P2.roughen(P2.fromDrawing((g) => { D.rect(g, -0.16, 0, 0.32, 1.5); D.poly(g, [[-0.12, 1.3], [0.35, 1.95], [0.15, 2.1], [-0.2, 1.55]]); D.ell(g, -0.55, 1.55, 0.95, 0.42); D.ell(g, 0.5, 2.2, 0.9, 0.42); D.ell(g, -0.25, 2.75, 0.8, 0.38); D.ell(g, 0.2, 3.25, 0.55, 0.3); }, { w: 2.8, h: 3.6, name: 'pine' }).map(([x, y]) => [M(x * s), M(y * s)]), rnd);
const paintPine = (P) => { const { box: b } = P; P.fill(C.pine); P.felt(0.4); P.marks('tick', { color: P2.shade(C.pine, 0.35), alpha: 0.7, size: 0.04, angle: 0.4, density: 1.2 }); P.marks('tick', { color: P2.shade(C.pine, -0.25), alpha: 0.6, size: 0.04, angle: -0.5 }); P.layer((g) => g.fillRect(-b.w * 0.035, b.y0, b.w * 0.07, b.h * 0.42), '#5a4030', { lip: 0.6 }); P.innerShade(C.ink, { alpha: 0.35, blurPx: 6 }); };
const maplePts = (s) => P2.roughen(P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 1.5); D.ell(g, 0, 2.3, 1.1, 0.9); D.ell(g, -0.7, 1.9, 0.6, 0.5); D.ell(g, 0.75, 2.0, 0.6, 0.5); }, { w: 2.9, h: 3.3, name: 'maple' }).map(([x, y]) => [M(x * s), M(y * s)]), rnd);
const paintMaple = (c) => (P) => { const { box: b } = P; P.fill(c); P.felt(0.4); P.marks('leaf', { color: P2.shade(c, 0.3), alpha: 0.8, size: 0.06, density: 1.1 }); P.marks('leaf', { color: P2.shade(c, -0.25), alpha: 0.6, size: 0.05 }); P.layer((g) => g.fillRect(-b.w * 0.03, b.y0, b.w * 0.06, b.h * 0.45), '#4a3426', { lip: 0.6 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
for (const [mx, my, s] of [[12.0, 16.4, 1.25], [7.6, 15.6, 1.0], [17.8, 15.2, 1.1]]) { H.popup(pinePts(s), paintPine, { x: wx(mx), z: wz(my), cross: true, sway: 0.3 }); blockRect(mx - 0.4, my - 0.4, mx + 0.4, my + 0.4, 0); }
for (const [mx, my, s, c] of [[15.4, 17.0, 1.1, C.maple], [9.4, 17.2, 0.95, '#e2a03a'], [17.6, 12.4, 0.9, '#c8552a'], [6.9, 12.8, 0.8, '#d9772e']]) { H.popup(maplePts(s), paintMaple(c), { x: wx(mx), z: wz(my), cross: true, sway: 0.4 }); blockRect(mx - 0.4, my - 0.4, mx + 0.4, my + 0.4, 0); }
const shrubPts = (w) => P2.shape.mound(rnd, { w: M(w), h: M(w * 0.6), lobes: 5, depth: 0.12 });
for (const [mx, my, w] of [[8.6, 13.4, 0.9], [16.4, 13.8, 1.1], [12.8, 17.6, 0.8], [6.7, 14.6, 0.7], [18.6, 17.6, 1.0]]) H.popup(shrubPts(w), (P) => { P.gradient('#5f7a44', '#3f5a30', 0.2); P.marks('dab', { color: '#86a060', alpha: 0.7, size: 0.1 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }, { x: wx(mx), z: wz(my), sway: 0.2 });
// the 高札場跡 / 道標 by the street (a stone post) — the town's old notice board the project is named after
H.popup(P2.fromDrawing((g) => { D.rect(g, -0.14, 0, 0.28, 1.2, 0.02); D.poly(g, [[-0.16, 1.18], [0, 1.32], [0.16, 1.18]]); }, { w: 0.34, h: 1.34, name: 'dohyo' }).map(([x, y]) => [M(x), M(y)]), (P) => { P.gradient('#b9b2a4', '#8f887c', 0.3); P.felt(0.5); P.text('道標', 0, P.box.y0 + P.box.h * 0.6, { size: P.box.w * 0.55, font: JP, weight: 700, color: '#4a4238' }); }, { x: wx(19.9), z: wz(-0.7), yaw: 0 });
// people: cafe guests and passers-by (flat cards in plain clothes), none in the routes
const personPts = (s = 1, sit = false) => P2.fromDrawing((g) => { D.ell(g, 0, sit ? 1.32 : 1.6, 0.13, 0.15); D.rect(g, -0.2, sit ? 0.75 : 0.85, 0.4, sit ? 0.5 : 0.65, 0.08); if (!sit) { D.rect(g, -0.17, 0, 0.13, 0.9, 0.04); D.rect(g, 0.04, 0, 0.13, 0.9, 0.04); } else D.rect(g, -0.2, 0.42, 0.42, 0.36, 0.06); }, { w: 0.5, h: sit ? 1.5 : 1.78, name: 'person' }).map(([x, y]) => [M(x * s), M(y * s)]);
const paintPerson = (top, bottom) => (P) => { const { box: b } = P, y = (k) => b.y0 + b.h * k; P.fill(bottom); P.layer((g) => g.fillRect(b.x0, y(0.45), b.w, b.h * 0.42), top, { lip: 1 }); P.layer((g) => { g.beginPath(); g.ellipse(0, y(0.9), b.w * 0.28, b.h * 0.08, 0, 0, 7); g.fill(); }, '#f1d9b8', { lip: 0.6 }); P.layer((g) => g.fillRect(b.x0 + b.w * 0.2, y(0.94), b.w * 0.6, b.h * 0.06), '#2a1a14', { lip: 0.4 }); P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 }); };
for (const [mx, my, sit, top, bottom] of [[1.75, 5.5, true, '#efe6d4', '#3a3a40'], [0.75, 7.0, true, '#2a2a30', '#5a5a60'], [5.7, 6.95, true, '#c9b49a', '#2a2a30'], [9.0, 3.1, true, '#efe6d4', '#3a4a5a'], [13.5, 4.9, true, '#7a5a4a', '#2a2a30'], [-6, -5, false, '#5a6a7a', '#2a2a30'], [24, -4, false, '#c9b49a', '#3a3a40'], [21, -6, false, '#efe6d4', '#4a3a30']]) H.popup(personPts(1, sit), paintPerson(top, bottom), { x: wx(mx), z: wz(my) + (sit ? 0.15 : 0), yaw: 0 });

// neighbours (as in 第10版 鳥瞰A): simple box-fold houses with grey tile roofs and dark board walls round the site,
// so the page past the site is a town, not bare paper; kept outside the walk area
{
  const nbWall = (c) => (P) => { P.gradient(P2.shade(c, 0.06), P2.shade(c, -0.08), 0.2); P.marks('stripe', { color: P2.shade(c, -0.25), alpha: 0.35, size: 0.02, angle: Math.PI / 2 }); P.marks('window', { color: '#e9c88a', alpha: 0.6, size: 0.14, lit: 0.35, dark: '#4a4440', region: { x0: P.box.x0, x1: P.box.x1, y0: P.box.y0 + P.box.h * 0.35, y1: P.box.y1 - P.box.h * 0.05 } }); P.felt(0.3); };
  const nbRoof = (P) => { P.gradient('#7d7f86', '#5d5f66', 0.3); P.marks('scale', { color: '#4d4f56', alpha: 0.6, size: 0.06, light: 'rgba(220,222,230,0.4)' }); P.felt(0.3); };
  const nbGable = (c) => (P) => { P.gradient(P2.shade(c, 0.06), P2.shade(c, -0.08), 0.2); P.felt(0.3); };
  const homes = [[-9, 3, 7, 6, 5.5, '#4a3a30'], [-9, 12, 7, 7, 6.2, '#5a4a3c'], [-8, 21, 8, 6, 5.8, '#d9d0bd'], [4, 22, 8, 6, 6.4, '#3a302a'], [14, 23, 8, 6, 6.0, '#4a3a30'], [25, 17, 6, 8, 6.4, '#5a4a3c'], [25, 6, 6, 8, 5.6, '#3a302a'], [25, -2, 6, 4, 4.8, '#d9d0bd']];
  homes.forEach(([mx, my, w, d, wh, c], i) => {
    const node = boxFold({ w: M(w), d: M(d), wallH: M(wh * 0.6), roofH: M(1.6), paper: H.paper, seed: 1200 + i * 9, paints: { front: nbWall(c), gable: nbGable(c), roof: nbRoof }, print: H.cardOpts(wx(mx), wz(my)) });
    H.popup(null, null, { node, height: M(wh * 0.6 + 1.6), x: wx(mx), z: wz(my) + M(d) / 2, yaw: 0, solid: M(Math.min(w, d)) * 0.5, wx: wx(mx), wz: wz(my) });   // the solid round the house's centre, not its front edge
  });
}

// ---- the hero: a guest with a rolling suitcase (the T-card model of mechanisms.md section 12) --------------------------
const heroDoll = () => {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => { const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut }); m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m; };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => { const out = [], ok = (p) => s * (p[k] - v) >= 0; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } }); return out; }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const coat = '#c9b49a', coatSide = '#b8a286', scarf = '#2f3f6a', trousers = '#2f2f36', skin = '#f1d9b8', hair = '#3a2618';
  const Z = { hat: 0.16, face: 0.08, jacket: 0, legs: -0.16 };
  const jacketFront = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(coat); D.rect(gg, -0.4, 0, 0.8, 1.28, 0.16); gg.fillStyle = ink(scarf); D.rect(gg, -0.3, 1.08, 0.6, 0.2, 0.08); D.rect(gg, 0.06, 0.7, 0.14, 0.42, 0.05); gg.fillStyle = ink('#8a7458', 'print'); D.rect(gg, -0.02, 0, 0.04, 1.05); for (const yy of [0.3, 0.55, 0.8]) D.ell(gg, -0.08, yy, 0.03, 0.03); }, { w: 0.85, h: 1.3, name: 'coat' });
  const jacketY = 0.78, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  card(jacketFront, 301, { y: jacketY, z: Z.jacket, back: plain(P2.shade(coat, -0.06)), name: 'coat' });
  const jacketSidePiece = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(coatSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.14); }, { w: 0.55, h: 1.3, name: 'coat side' });
  const TORSO = 0.32, jacketSideZ = behind(jacketSidePiece, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  card(jacketSidePiece, 302, { y: 0.8, z: jacketSideZ, ry: PROFILE, name: 'coat side', cut: band(jacketSidePiece[0], jacketBack - jacketSideZ, 9, 0) });
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(trousers); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#e9e4d8'); D.rect(gg, -0.12, 0, 0.24, 0.2, 0.07); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(trousers, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#e9e4d8'); D.rect(gg, -0.1, 0, 0.3, 0.2, 0.08); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => { const hip = new H.THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip); const side = legSide(i); card(legFront(i), 310 + i, { y: -0.97, parent: hip, name: `leg ${i}` }); card(side, 320 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` }); return hip; });
  const face = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.35, 0.04, 0.05); D.ell(gg, 0.12, 0.35, 0.04, 0.05); gg.fillStyle = ink('#e08a7a', 'print'); for (const fx of [-0.2, 0.2]) D.ell(gg, fx, 0.25, 0.05, 0.03); gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.06, 0.17, 0.12, 0.03, 0.015); }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 304, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38); gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.24, 0.32); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.35, 0.03, 0.045); }, { w: 0.75, h: 0.8, name: 'head side' });
  card(headSide, 305, { y: headY, z: behind(headSide, Z.face), ry: PROFILE, name: 'head side', cut: band(headSide[0], jacketTop + GAP - headY, hatY - GAP - headY) });
  // a TALL front hat (a knitted beanie) hides the head profile's top edge in this down-looking view (lesson learned)
  const hatPiece = (c) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.36, 0, 0.72, 0.36, 0.16); D.ell(gg, 0, 0.36, 0.34, 0.3); gg.fillStyle = ink(P2.shade(c, -0.2)); D.rect(gg, -0.37, 0, 0.74, 0.12, 0.04); gg.fillStyle = ink('#efe6d4'); D.ell(gg, 0, 0.7, 0.12, 0.11); }, { w: 0.8, h: 0.84, name: 'hat' });
  card(hatPiece('#8a3a2e'), 306, { y: hatY, z: Z.hat, name: 'hat' });
  const hatSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#7a3428'); D.rect(gg, -0.22, 0, 0.44, 0.34, 0.14); }, { w: 0.5, h: 0.4, name: 'hat side' });
  card(hatSide, 307, { y: hatY, z: behind(hatSide, Z.face), ry: PROFILE, name: 'hat side' });
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08); }, { w: 0.25, h: 0.85, name });
  const shoulderX = jx.x1 + ext(armArt(coat, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => { const sh = new H.THREE.Group(); sh.position.set(x, 1.98, Z.jacket); body.add(sh); const side = armArt(coatSide, `arm ${i} side`); card(armArt(coat, `arm ${i}`), 330 + i, { y: -0.8, parent: sh, name: `arm ${i}` }); card(side, 340 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` }); return sh; });
  // a small rolling suitcase hung from the right hand, seen in profile (the handle up to the hand)
  const case_ = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#2f3f6a'); D.rect(gg, -0.22, 0, 0.44, 0.62, 0.06); gg.fillStyle = ink('#8a8f96'); D.rect(gg, -0.02, 0.6, 0.04, 0.3); gg.fillStyle = ink('#1e1e20', 'print'); D.ell(gg, -0.14, 0.02, 0.05, 0.05); D.ell(gg, 0.14, 0.02, 0.05, 0.05); gg.fillStyle = ink('#e3ab3a', 'print'); D.rect(gg, -0.22, 0.3, 0.44, 0.04); }, { w: 0.5, h: 0.92, name: 'suitcase' });
  card(case_, 350, { y: -0.8 - GAP - ext(case_).y1, ry: PROFILE, parent: arms[1], name: 'suitcase' });
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  // poses the scripted routes ask for, laid over the stride every frame: sit (thighs forward, body down to the seat, the
  // free hand on the table), wave (the free left arm up, swinging), face (the model turned to the camera whatever way
  // he walked: the harness yaws the hinge group, so the doll turns back by the same angle)
  const pose = g.userData.pose = { sit: 0, wave: 0, face: 0, t: 0, yaw: 0, seat: null };
  const base0 = g.position.clone(), seatL = new H.THREE.Vector3(), parW = new H.THREE.Vector3();
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1; arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.2; body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
    const s = pose.sit, w = pose.wave;
    if (s) { legs[0].rotation.x -= 1.45 * s; legs[1].rotation.x -= 1.45 * s; body.position.y -= 0.1 * s; arms[0].rotation.x -= 0.55 * s; arms[1].rotation.x -= 0.35 * s; }
    arms[0].rotation.z = w ? w * (-2.85 + 0.3 * Math.sin(pose.t * 10)) : 0;
    const hd = g.userData.handle; g.rotation.y = hd ? wrapA(pose.yaw - hd.group.rotation.y) * pose.face : 0;
    // sitting: the doll slides from where he stopped onto the seat (a world point), the walker itself stays put
    if (pose.seat && s > 0 && g.parent) { const par = g.parent; par.updateWorldMatrix(true, false); seatL.copy(pose.seat); par.getWorldPosition(parW); seatL.y = parW.y; par.worldToLocal(seatL); g.position.set(base0.x + (seatL.x - base0.x) * s, base0.y, base0.z + (seatL.z - base0.z) * s); }
    else g.position.copy(base0);
  };
  return g;
};
const HERO_DOLL = heroDoll();
{ const hero = H.popup(null, null, { node: HERO_DOLL, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 }); HERO_DOLL.userData.handle = hero; H.setHero(hero, { stride: HERO_DOLL.userData.stride }); }

// ---- the roofs: a lid per building (roof + the walls above the 1.5 m cut), lifted off while the hero is inside -------
// Sources: 長手断面A-A (cafe: ridge 5.54 m about 4.4 m in from the street, a gentler 下屋 over the covered walk, a low
// 庇 over the street), 民宿斷面圖 (1F 2.6 + slab 0.21 + 2F 2.75 to the eaves, gable ridge N-S about 1 m higher, 0.5 m
// eaves; the genkan annex flat at 2.2 m), 民宿2F平面圖 (the 2F windows), 第10版 鳥瞰A (blue tile). The cafe's 入母屋 is
// simplified to a hip roof. R: lids off everywhere / automatic again.
const THREE = H.THREE, UP = new THREE.Vector3(0, 1, 0);
const V3 = ([mx, my, h]) => new THREE.Vector3(wx(mx), M(h), wz(my));
let lidSeed = 900;
// a card spanned by world points [mx, my, h]: its outward normal faces up (roofs) or away from `centre` (walls);
// local x runs level along it, y up it. panes: lit windows as world rects [[a, b] corner points]; holes: world outlines
function card3D(poly, paint, { centre = null, panes = [], holes = [], glow = false, back = 'kraft' } = {}) {
  const v = poly.map(V3), o = v[0];
  const n = new THREE.Vector3().subVectors(v[1], o).cross(new THREE.Vector3().subVectors(v[2], o)).normalize();
  if (centre ? n.dot(new THREE.Vector3().subVectors(o, V3(centre))) < 0 : n.y < 0) n.negate();
  let ex = new THREE.Vector3().crossVectors(UP, n); if (ex.lengthSq() < 1e-6) ex.set(1, 0, 0); ex.normalize();
  const ey = new THREE.Vector3().crossVectors(n, ex);
  const loc = (w) => { const d = w.clone().sub(o); return [d.dot(ex), d.dot(ey)]; };
  const rects = panes.map(([a, b]) => { const [x0, y0] = loc(V3(a)), [x1, y1] = loc(V3(b)); return [Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)]; });
  const full = (P) => {
    paint(P);
    if (rects.length) {
      P.layer((g) => { for (const [x, y, w, h] of rects) g.fillRect(x - 0.12, y - 0.12, w + 0.24, h + 0.24); }, C.post, { lip: 0.5 });
      P.layer((g) => { for (const [x, y, w, h] of rects) g.fillRect(x, y, w, h); }, C.glass, { lip: 0.4 });
      P.layer((g) => { for (const [x, y, w, h] of rects) for (let k = 1; k < 4; k++) g.fillRect(x + w * k / 4 - 0.04, y, 0.08, h); }, C.post, { lip: 0 });
      P.glow((g) => { g.globalAlpha = 0.3; for (const [x, y, w, h] of rects) g.fillRect(x, y, w, h); });
    }
  };
  const mesh = makeCard(v.map(loc), { paint: full, paper: H.paper, pxPerUnit: 20, seed: lidSeed += 3, thickness: 0.09, edgeWidth: 0.06, back, contact: { amount: 0, height: 0.1 }, holes: holes.map((h) => h.map(V3).map(loc)) });
  mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, ey, n)); mesh.position.copy(o);
  mesh.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  if (glow || rects.length) H.glowing(mesh);
  return mesh;
}
const paintTile = (P) => {
  const { box: b } = P, step = M(0.32);   // 本瓦: a dark gully and a pale round-tile ridge every 0.32 m down the slope
  P.gradient(P2.shade(C.tile, 0.3), P2.shade(C.tile, 0.08), 0.4); P.felt(0.25);
  P.layer((g) => { for (let x = b.x0; x < b.x1; x += step) g.fillRect(x, b.y0, step * 0.22, b.h); }, P2.shade(C.tileDark, -0.3), { lip: 0 });
  P.layer((g) => { for (let x = b.x0 + step * 0.5; x < b.x1; x += step) g.fillRect(x, b.y0, step * 0.2, b.h); }, P2.shade(C.tile, 0.5), { lip: 0.3 });
  P.marks('stripe', { color: P2.shade(C.tileDark, -0.2), alpha: 0.25, size: 0.03 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 10 });
};
const paintUpper = (P) => { P.gradient(P2.shade(C.plaster, 0.04), P2.shade(C.plaster, -0.08), 0.3); P.felt(0.4); P.innerShade(C.ink, { alpha: 0.25, blurPx: 8 }); };
const paintYak = (P) => { yak(P); P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); };
const lid = (parts) => { const g = new THREE.Group(); parts.forEach((p) => g.add(p)); H.scene.add(g); return g; };
const B = CUT;   // the lid's walls start where the section-cut walls stop
// the cafe: eaves 3.08 m at y -0.45 (meets the facade top), 3.95 m at y 7.5; ridge 5.54 m at y 4.4, x 2.4-12.2
const cafeLid = lid([
  card3D([[-0.3, -0.45, 3.08], [14.9, -0.45, 3.08], [12.2, 4.4, 5.54], [2.4, 4.4, 5.54]], paintTile),
  card3D([[-0.3, 7.5, 3.95], [14.9, 7.5, 3.95], [12.2, 4.4, 5.54], [2.4, 4.4, 5.54]], paintTile),
  card3D([[-0.3, -0.45, 3.08], [-0.3, 7.5, 3.95], [2.4, 4.4, 5.54]], paintTile),
  card3D([[14.9, -0.45, 3.08], [14.9, 7.5, 3.95], [12.2, 4.4, 5.54]], paintTile),
  card3D([[-0.2, 7.3, 3.1], [14.8, 7.3, 3.1], [14.8, 9.55, 2.4], [-0.2, 9.55, 2.4]], paintTile),           // 下屋 over the covered walk
  card3D([[0, 0, 2.8], [14.6, 0, 2.8], [14.6, -0.9, 2.5], [0, -0.9, 2.5]], paintTile),                    // 庇 over the street
  card3D([[0.06, 0, B], [0.06, 7.3, B], [0.06, 7.3, 3.93], [0.06, 0, 3.13]], paintUpper, { centre: [7.3, 3.6, 2] }),
  card3D([[14.54, 0, B], [14.54, 7.3, B], [14.54, 7.3, 3.93], [14.54, 0, 3.13]], paintUpper, { centre: [7.3, 3.6, 2], holes: [[[14.54, 1.0, B - 0.1], [14.54, 1.9, B - 0.1], [14.54, 1.9, 2.0], [14.54, 1.0, 2.0]]] }),
  card3D([[0, 7.3, B], [14.6, 7.3, B], [14.6, 7.3, 3.1], [0, 7.3, 3.1]], paintUpper, { centre: [7.3, 3.6, 2], holes: [[[8.3, 7.3, B - 0.1], [11.8, 7.3, B - 0.1], [11.8, 7.3, 2.0], [8.3, 7.3, 2.0]]] }),
]);
// the inn: x -0.74..4.9, y 9.6..16.9; eaves 5.56 m, ridge 6.56 m along x 2.08, 0.5 m eaves all round
const IX0 = -0.74, IX1 = 4.9, IY0 = 9.6, IY1 = 16.9, IXR = (IX0 + IX1) / 2, IE = 5.56, IR = 6.56, IC = [IXR, 13.25, 3];
const win2 = (x0, y0, x1, y1) => [[x0, y0, 3.6], [x1, y1, 4.95]];
const innLid = lid([
  card3D([[IX0 - 0.5, IY0 - 0.5, IE - 0.19], [IX0 - 0.5, IY1 + 0.5, IE - 0.19], [IXR, IY1 + 0.5, IR], [IXR, IY0 - 0.5, IR]], paintTile),
  card3D([[IX1 + 0.5, IY0 - 0.5, IE - 0.19], [IX1 + 0.5, IY1 + 0.5, IE - 0.19], [IXR, IY1 + 0.5, IR], [IXR, IY0 - 0.5, IR]], paintTile),
  card3D([[IX0, IY0 + 0.06, B], [IX1 + 0.06, IY0 + 0.06, B], [IX1 + 0.06, IY0 + 0.06, IE], [IXR, IY0 + 0.06, IR - 0.05], [IX0, IY0 + 0.06, IE]], paintYak, { centre: IC, panes: [win2(IX0 + 0.12, IY0 + 0.06, IX0 + 2.6, IY0 + 0.06)] }),
  card3D([[IX0, IY1 - 0.06, B], [IX1 + 0.06, IY1 - 0.06, B], [IX1 + 0.06, IY1 - 0.06, IE], [IXR, IY1 - 0.06, IR - 0.05], [IX0, IY1 - 0.06, IE]], paintYak, { centre: IC, panes: [win2(IX0 + 0.12, IY1 - 0.06, IX0 + 2.6, IY1 - 0.06)] }),
  card3D([[IX0 + 0.06, IY0, B], [IX0 + 0.06, IY1, B], [IX0 + 0.06, IY1, IE], [IX0 + 0.06, IY0, IE]], paintYak, { centre: IC, panes: [win2(IX0 + 0.06, 11.56, IX0 + 0.06, 13.18)] }),
  card3D([[IX1 - 0.06, 13.3, B], [IX1 - 0.06, IY1, B], [IX1 - 0.06, IY1, IE], [IX1 - 0.06, IY0, IE], [IX1 - 0.06, IY0, 2.25], [IX1 - 0.06, 13.3, 2.25]], paintYak, { centre: IC, panes: [win2(IX1 - 0.06, 13.34, IX1 - 0.06, 15.08), win2(IX1 - 0.06, 11.56, IX1 - 0.06, 13.18)] }),
  // the genkan annex: a flat roof at 2.2 m and its walls above the cut, the east door (y 10.6-11.6) left open
  card3D([[4.85, 9.45, 2.25], [6.35, 9.45, 2.25], [6.35, 13.45, 2.25], [4.85, 13.45, 2.25]], (P) => { P.gradient(P2.shade(C.iron, 0.15), C.iron, 0.4); P.felt(0.3); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); }),
  card3D([[6.14, 9.6, B], [6.14, 13.3, B], [6.14, 13.3, 2.2], [6.14, 9.6, 2.2]], paintYak, { centre: [5.5, 11.4, 1] }),
  card3D([[4.9, 9.66, B], [6.2, 9.66, B], [6.2, 9.66, 2.2], [4.9, 9.66, 2.2]], paintYak, { centre: [5.5, 11.4, 1], holes: [[[5.2, 9.66, B - 0.1], [6.05, 9.66, B - 0.1], [6.05, 9.66, 2.0], [5.2, 9.66, 2.0]]] }),
  card3D([[4.9, 13.24, B], [6.2, 13.24, B], [6.2, 13.24, 2.2], [4.9, 13.24, 2.2]], paintYak, { centre: [5.5, 11.4, 1] }),
]);
// each lid follows its own building: off (lifted away) while the hero stands inside, while R holds them off, and the
// cafe's also while the facade lies folded; on otherwise, once the world has risen
const LIDS = [
  { g: cafeLid, inside: (mx, my) => mx > -0.1 && mx < 14.7 && my > -0.1 && my < 9.6, extra: () => !facadeUp },
  { g: innLid, inside: (mx, my) => mx > -0.8 && mx < 6.25 && my > 9.55 && my < 17.0, extra: () => false },
];
let lidsReady = false, lidsOff = false;
const setLid = (L, p) => { L.p = p; const e = p * p * (3 - 2 * p); L.g.position.y = e * M(12); L.g.rotation.z = e * 0.06; L.g.visible = p < 0.999; };
const resetLids = () => { lidsReady = false; for (const L of LIDS) setLid(L, 1); };
resetLids();
H.onStep((t, dt) => {
  const hp = window.__papercraft && window.__papercraft.heroPos, mx = hp ? hp.x / S + 7.3 : -99, my = hp ? -hp.z / S + 4.8 : -99;
  for (const L of LIDS) {
    const want = !lidsReady || lidsOff || L.extra() || L.inside(mx, my) ? 1 : 0;
    if (L.p !== want) setLid(L, Math.min(1, Math.max(0, L.p + Math.sign(want - L.p) * (dt || 1 / 60) * 1.4)));
  }
});
H.onRestart(resetLids);
H.cue(2.6, () => { lidsReady = true; });
addEventListener('keydown', (e) => { if (e.code === 'KeyR') lidsOff = !lidsOff; });
window.__lids = { off: (v = true) => { lidsOff = v; }, state: () => LIDS.map((L) => +L.p.toFixed(2)) };

// ---- the inn 2F (民宿2F平面圖, measured: 5.4 x 7.2 m scaled onto the inn's x -0.74..4.9, y 9.6..16.9) -------------------
// One raised deck frame (floor2, at the 2F floor 2.81 m) carries the 2F's cut walls and furniture, built with the same
// box() as 1F. The 2F floor and its walls exist for the walk only while the hero is upstairs (level 1): a surface
// overrides the page's 2D blocks, so a 2F floor present on 1F would open every 1F wall and wall off the inn.
const F2Y = M(F2), floor2 = new THREE.Group(), inn2 = new THREE.Group();
floor2.position.y = F2Y; H.scene.add(floor2, inn2);
let level = 0;
function block2(x0, y0, x1, y1) {   // a 2F wall or piece of furniture: a segment along its long side, felt only upstairs
  const r = M(Math.min(x1 - x0, y1 - y0) / 2) + 0.03, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  if (x1 - x0 >= y1 - y0) walk.wall(wx(x0), wz(cy), wx(x1), wz(cy), { r, base: F2Y, top: F2Y + 20, name: '2F' });
  else walk.wall(wx(cx), wz(y0), wx(cx), wz(y1), { r, base: F2Y, top: F2Y + 20, name: '2F' });
}
const in2 = (mx, my) => mx > -0.62 && mx < 4.78 && my > 9.72 && my < 16.78;
const OPEN2 = [ST_X0, 2.78, 15.88];   // the stair opening: from the top tread (x 0.47, no gap to fall through) to x 2.78, north of y 15.88
walk.add({ heightAt: (x, z) => { const mx = x / S + 7.3, my = -z / S + 4.8; if (level !== 1 || !in2(mx, my)) return null; if (mx > OPEN2[0] && mx < OPEN2[1] && my > OPEN2[2]) return null; return F2Y; } });
// the stair's walk ramp: a little wider than the treads (y -0.15 / +0.02), so the feet may overhang them
walk.add({ heightAt: (x, z) => { const mx = x / S + 7.3, my = -z / S + 4.8; if (my < ST_Y0 - 0.15 || my > ST_Y1 + 0.02 || mx < ST_X0 || mx > ST_X1) return null; return M(F2 * Math.min(1, (ST_X1 - mx) / (ST_X1 - ST_X0))); } });
const wallX2 = (x0, x1, y, h = CUT, o = {}) => wallX(x0, x1, y, h, { on2: true, ...o });
const wallY2 = (x, y0, y1, h = CUT, o = {}) => wallY(x, y0, y1, h, { on2: true, ...o });
const glass2 = (P) => { P.fill('#e9d9b0'); P.marks('panel', { color: C.post, alpha: 0.8, size: 0.3, width: 2 }); P.glow((g) => { g.globalAlpha = 0.18; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); };
function window2(x0, y0, x1, y1, sill = 0.8) {   // a 2F window band along x (y0 = y1) or along y (x0 = x1), cut at 1.5 m
  const alongX = y0 === y1, len = alongX ? x1 - x0 : y1 - y0;
  if (alongX) wallX2(x0, x1, y0, sill, { wall: yak }); else wallY2(x0, y0, y1, sill, { wall: yak });
  const gl = H.popup(P2.shape.rect(M(len), M(CUT - sill)), glass2, { x: wx(alongX ? (x0 + x1) / 2 : x0), z: wz(alongX ? y0 : (y0 + y1) / 2), yaw: alongX ? 0 : Math.PI / 2, parent: floor2, base: F2Y });
  gl.group.position.y += M(sill); H.glowing(gl.group);
}
function slidingDoor2(x, y0, y1, n = 2) {   // 2F sliding doors along y, cut at 1.5 m: a printed card the walk passes through
  const pw = (y1 - y0) / n, cy = (y0 + y1) / 2, R = (gg, a, b, c, d) => gg.fillRect(M(a - cy), M(b), M(c - a), M(d - b));
  const gl = H.popup(P2.shape.rect(M(y1 - y0), M(CUT)), (P) => { P.fill(C.washi); P.marks('panel', { color: P2.shade(C.cedar, -0.2), alpha: 0.5, size: 0.2, width: 1.2 }); P.layer((gg) => { for (let i = 0; i < n; i++) { const a = y0 + i * pw; R(gg, a, 0, a + 0.05, CUT); R(gg, a + pw - 0.05, 0, a + pw, CUT); R(gg, a, 0, a + pw, 0.08); } }, C.cedar, { lip: 0.6 }); P.glow((g) => { g.globalAlpha = 0.12; g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h); }); }, { x: wx(x), z: wz(cy), yaw: Math.PI / 2, parent: floor2 });
  H.glowing(gl.group);
}
// the floor, cut round the stair opening, and the 1F walls' upper part (the 1.5 m cut up to the 2F floor) outside
const paintFloor2 = (P) => { P.gradient(P2.shade('#8a6a4c', 0.08), P2.shade('#8a6a4c', -0.08), 0.4); P.marks('stripe', { color: P2.shade('#8a6a4c', -0.3), alpha: 0.35, size: 0.02 }); P.felt(0.3); P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 }); };
inn2.add(
  card3D([[-0.68, 9.66, F2], [4.84, 9.66, F2], [4.84, 16.84, F2], [-0.68, 16.84, F2]], paintFloor2, { holes: [[[OPEN2[0], OPEN2[2], F2], [OPEN2[1], OPEN2[2], F2], [OPEN2[1], 16.8, F2], [OPEN2[0], 16.8, F2]]] }),
  card3D([[-0.74, 9.6, B], [4.9, 9.6, B], [4.9, 9.6, F2], [-0.74, 9.6, F2]], paintYak, { centre: IC }),
  card3D([[-0.74, 16.9, B], [4.9, 16.9, B], [4.9, 16.9, F2], [-0.74, 16.9, F2]], paintYak, { centre: IC }),
  card3D([[-0.74, 9.6, B], [-0.74, 16.9, B], [-0.74, 16.9, F2], [-0.74, 9.6, F2]], paintYak, { centre: IC }),
  card3D([[4.9, 13.3, B], [4.9, 16.9, B], [4.9, 16.9, F2], [4.9, 9.6, F2], [4.9, 9.6, 2.25], [4.9, 13.3, 2.25]], paintYak, { centre: IC }),
);
// exterior walls with the 2F windows (north / south x -0.62..1.86, west y 11.56..13.18, east y 11.56..13.18 and 13.34..15.08)
for (const y of [16.84, 9.66]) { window2(-0.62, y, 1.86, y); wallX2(-0.74, -0.62, y, CUT, { wall: yak }); wallX2(1.86, 4.9, y, CUT, { wall: yak }); }
wallY2(-0.68, 9.6, 11.56, CUT, { wall: yak }); window2(-0.68, 11.56, -0.68, 13.18); wallY2(-0.68, 13.18, 16.9, CUT, { wall: yak });
wallY2(4.84, 9.6, 11.56, CUT, { wall: yak }); window2(4.84, 11.56, 4.84, 13.18); wallY2(4.84, 13.18, 13.34, CUT, { wall: yak }); window2(4.84, 13.34, 4.84, 15.08); wallY2(4.84, 15.08, 16.9, CUT, { wall: yak });
// the rail round the stair opening (south and east), the post in the hall
wallX2(OPEN2[0] + 0.05, OPEN2[1], OPEN2[2], 0.9, { wall: paintWood(C.walnut), lid: flat(C.walnut) }); wallY2(OPEN2[1], OPEN2[2], 16.78, 0.9, { wall: paintWood(C.walnut), lid: flat(C.walnut) });
for (const [px, py] of [[2.08, 14.53], [2.08, 13.21], [2.08, 11.42]]) box(px - 0.06, py - 0.06, px + 0.06, py + 0.06, CUT + 0.04, { wall: paintWood(C.smokedOak), seed: 40 + Math.round(py * 10), on2: true });
// the wet corner on the west: toilet (door north at x -0.37..0.17), the basin, the shower
wallX2(-0.68, -0.37, 14.6); wallX2(0.17, 0.33, 14.6); wallY2(0.33, 13.21, 14.6); wallY2(1.17, 13.21, 14.0); wallX2(0.33, 1.17, 14.0);
box(0.4, 14.05, 1.1, 14.55, 0.85, { wall: counterWall, lid: counterTop('#e9e6e0'), on2: true });
H.popup(P2.fromDrawing((g) => { D.rect(g, -0.2, 0, 0.4, 0.42, 0.08); D.ell(g, 0, 0.42, 0.22, 0.1); D.rect(g, -0.18, 0.42, 0.36, 0.35, 0.06); }, { w: 0.5, h: 0.8, name: 'wc2' }).map(([x, y]) => [M(x), M(y)]), flat('#f2efe8'), { x: wx(-0.2), z: wz(13.7), yaw: 0, parent: floor2 });
// the two bedrooms on the south-west (the wall at y 13.21, the partition at 11.42), sliding doors on the east at x 2.08
wallX2(-0.68, 2.02, 13.21); wallX2(-0.68, 2.02, 11.42);
slidingDoor2(2.08, 9.72, 11.36); slidingDoor2(2.08, 11.48, 13.15);
const bedLid = (P) => { const { box: b } = P; P.fill('#efeae0'); P.marks('panel', { color: '#d9d2c4', alpha: 0.6, size: 0.18, width: 1 }); P.layer((g) => g.fillRect(b.x0, b.y0, b.w * 0.22, b.h), '#f7f4ee', { lip: 0.6 }); P.innerShade(C.ink, { alpha: 0.2, blurPx: 6 }); };
for (const y0 of [11.6, 9.85]) box(-0.6, y0, 1.4, y0 + 1.4, 0.45, { wall: paintWood(C.walnut), lid: bedLid, on2: true });
// the living side on the east: sofa, the desk and its chair along the east wall, the wardrobe, the TV board
box(3.6, 14.0, 4.6, 14.8, 0.42, { wall: sofaWall, lid: sofaLid, on2: true });   // the plan's angled sofa, squared and kept clear of the hall
box(4.3, 11.0, 4.78, 12.62, 0.72, { wall: paintWood(C.walnut), lid: paintWood(P2.shade(C.walnut, 0.12)), on2: true });
H.popup(bentChairPts(), paintWood(C.walnut), { x: wx(3.95), z: wz(11.8), yaw: 0, parent: floor2 });
box(4.25, 9.72, 4.78, 11.0, CUT, { wall: paintWood(C.cedar), lid: flat(C.cut, 0.03), on2: true });
box(3.2, 16.35, 4.78, 16.78, 0.45, { wall: paintWood(C.walnut), lid: paintWood(P2.shade(C.walnut, 0.12)), on2: true });
H.lamp(wx(2.4), F2Y + M(2.2), wz(12.3), 0.5, 6);
// the 2F shows once the hero is up the stair (above 2 m, under the opening), with the inn's lid off; 1F again below 1.6 m
const show2 = (on) => { floor2.visible = on; inn2.visible = on; };
show2(false);
H.onStep(() => {
  const hp = window.__papercraft && window.__papercraft.heroPos; if (!hp) return;
  if (level === 0 && hp.y > M(2.3)) level = 1; else if (level === 1 && hp.y < M(1.6)) level = 0;
  show2(hp.y > M(2.0));
});
H.onRestart(() => { level = 0; show2(false); });
window.__level = () => level;

// ---- the two routes as plays: 1 = 地元の一日 (street -> bench -> order at the desk -> a meal at the west table -> back
// to the street, a wave), 2 = 宿泊客の一晩 (street -> front desk -> covered walk -> genkan -> up to the 2F, a wave).
// A step is a point [mx, my, tolerance?] to walk to, or an action: { wait: s }, { sit }, { serve }, { stand }, { clear },
// { wave: s }. ROUTES (the plan's two lines, printed on the ground) stay as drawn.
const PLAYS = {
  local: [[3.0, -2.6], [7.5, -1.6], [10.0, -1.0], { wait: 1.0 }, [6.6, -0.6], [6.6, 0.8], [5.3, 2.4, 0.3], { wait: 1.6 },
    [7.0, 1.5], [9.05, 1.95, 0.2], { sit: [9.05, 3.15] }, { serve: 1 }, { wait: 4.5 }, { stand: 1 }, { clear: 1 },
    // a look round the room (not behind the counter): the window tables, the NE corner, the bar, the marble table, the west tables
    [12.4, 1.0], { wait: 1.5 }, [12.3, 3.3], [12.3, 6.6], { wait: 1.5 }, [10.0, 6.6], { wait: 1.2 }, [8.0, 6.6], [5.4, 6.9], { wait: 1.5 },
    [3.4, 6.9], [2.6, 5.3], { wait: 1.5 }, [3.6, 5.0], [7.5, 4.3], [8.0, 6.6],
    // out by the north sliding door, under the eaves, along the garden path, through the gate at the cafe's NE corner, down the east side to the street
    [10.0, 7.3], [10.0, 8.2], [10.0, 9.5], [13.3, 9.5], [15.2, 9.5], [15.25, 8.8], [15.3, 4.5], [15.3, 0.5], [15.3, -1.2, 0.25], { wave: 3 }],
  guest: [...ROUTES.guest, { wave: 3 }],
};
// the meal: a cup, a plate and toast, printed paper on the west table in front of the seat; it drops onto the table as
// he sits and lifts off and away (as the roofs do) when he stands
const MEAL_AT = [10.22, 3.15, 0.42];   // the low table between the two navy sofas
const meal = new THREE.Group();
{
  const [cx, cy, h] = MEAL_AT, oct = (x, y, r, hh) => Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * Math.PI * 2) * r, y + Math.sin(i / 10 * Math.PI * 2) * r, hh]);
  const plate = (P) => { P.fill('#f4f1ea'); P.innerShade('#8a8478', { alpha: 0.35, blurPx: 5 }); };
  const toast = (P) => { P.gradient('#e2b56a', '#c98d42', 0.5); P.marks('dot', { color: '#a8702e', alpha: 0.35, size: 0.04 }); P.innerShade('#7a4a1e', { alpha: 0.55, blurPx: 4 }); };
  const coffee = (P) => { P.gradient('#6a3f24', '#3e2416', 0.5); P.innerShade('#1e120a', { alpha: 0.5, blurPx: 3 }); };
  const parts = [
    card3D(oct(cx + 0.05, cy, 0.17, h + 0.006), plate),
    card3D([[cx - 0.06, cy - 0.06, h + 0.016], [cx + 0.17, cy - 0.06, h + 0.016], [cx + 0.17, cy + 0.08, h + 0.016], [cx - 0.06, cy + 0.08, h + 0.016]], toast),
    card3D(oct(cx - 0.2, cy - 0.02, 0.1, h + 0.006), plate),
    card3D(oct(cx - 0.2, cy - 0.02, 0.06, h + 0.05), plate),
    card3D(oct(cx - 0.2, cy - 0.02, 0.045, h + 0.056), coffee),
  ];
  const c = V3(MEAL_AT); meal.position.copy(c); for (const m of parts) { m.position.sub(c); meal.add(m); }
  meal.scale.setScalar(1.3);   // a real cup is lost at this distance: drawn large, like the doll (1.25x) and its props
  meal.visible = false; meal.userData = { mode: 'off', k: 0 }; H.scene.add(meal);
}
const mealTo = (mode) => { meal.userData.mode = mode; meal.userData.k = 0; if (mode === 'drop') meal.visible = true; };
const mealStep = (dt) => {
  const u = meal.userData, c = V3(MEAL_AT); if (u.mode === 'off' || u.mode === 'on') return;
  u.k = Math.min(1, u.k + dt / (u.mode === 'drop' ? 0.8 : 1.2));
  if (u.mode === 'drop') { const e = 1 - (1 - u.k) ** 3; meal.position.set(c.x, c.y + M(2.2) * (1 - e), c.z); meal.rotation.z = 0.35 * (1 - e); if (u.k >= 1) u.mode = 'on'; }
  else { const e = u.k * u.k * (3 - 2 * u.k); meal.position.set(c.x, c.y + M(9) * e, c.z); meal.rotation.z = 0.12 * e; if (u.k >= 1) { u.mode = 'off'; meal.visible = false; } }
};
// the play runner: walk the points through steer(), run the actions on the harness clock; the pose eases to its targets
const POSE = HERO_DOLL.userData.pose, poseTo = { sit: 0, wave: 0, face: 0 };
let play = null, at = 0, timer = -1, route = null;   // route: kept for the touch stick (a play in progress)
const steerP = (dx, dz) => window.__papercraft && window.__papercraft.steer(dx, dz);
function stopRoute() {
  play = null; route = null; timer = -1; steerP(null);
  poseTo.sit = 0; poseTo.wave = 0; poseTo.face = 0;
  if (meal.userData.mode === 'on' || meal.userData.mode === 'drop') mealTo('fly');
}
const startRoute = (name) => {
  stopRoute(); const pts = PLAYS[name];
  window.__papercraft.place(wx(pts[0][0]), wz(pts[0][1])); play = pts; route = name; at = 1;
};
const ACT = {
  wait: (s) => s.wait,
  sit: (s) => { POSE.seat = V3([s.sit[0], s.sit[1], 0]); POSE.yaw = Math.PI / 2; poseTo.sit = 1; poseTo.face = 1; return 0.9; },   // on the west sofa, facing east to the table
  serve: () => { mealTo('drop'); return 1.0; },
  stand: () => { poseTo.sit = 0; poseTo.face = 0; return 0.9; },
  clear: () => { mealTo('fly'); return 0.4; },
  wave: (s) => { POSE.yaw = 0; poseTo.face = 1; poseTo.wave = 1; return s.wave; },
};
addEventListener('keydown', (e) => { if (e.code === 'Digit1') startRoute('local'); if (e.code === 'Digit2') startRoute('guest'); if (e.code.startsWith('Arrow') || 'KeyW KeyA KeyS KeyD'.includes(e.code)) stopRoute(); });
H.onStep((time, dt) => {
  dt = dt || 1 / 60; POSE.t += dt;
  for (const k of ['sit', 'wave', 'face']) { const d = poseTo[k] - POSE[k]; POSE[k] += Math.sign(d) * Math.min(Math.abs(d), dt * (k === 'sit' ? 1.4 : 2.4)); }
  mealStep(dt);
  if (!play) return;
  const s = play[at];
  if (!s) { play = null; route = null; steerP(null); return; }
  if (Array.isArray(s)) {
    const p = window.__papercraft.heroPos, tx = wx(s[0]), tz = wz(s[1]), dx = tx - p.x, dz = tz - p.z;
    if (Math.hypot(dx, dz) < M(s[2] ?? 0.27)) { at++; if (!Array.isArray(play[at])) steerP(null); return; }
    steerP(dx, dz); return;
  }
  if (timer < 0) { const k = Object.keys(s)[0]; timer = ACT[k](s); }
  timer -= dt;
  if (timer <= 0) { timer = -1; if (s.wave) poseTo.wave = 0; at++; }
});
H.onRestart(() => { stopRoute(); meal.visible = false; meal.userData.mode = 'off'; for (const k in poseTo) POSE[k] = 0; });
window.__route = startRoute; window.__play = () => ({ route, at, pose: { ...POSE }, meal: meal.userData.mode });

// ---- touch controls (phones, tablets; ?touch shows them on a desktop): a stick on the left that steers the hero
// through the harness's steer() (up = north, as the arrow keys), and the four actions of the keys on the right ----------
if (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 || new URLSearchParams(location.search).has('touch')) {
  const css = document.createElement('style');
  css.textContent = `
    .pc-ui { position: fixed; z-index: 10; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .pc-stick { left: calc(22px + env(safe-area-inset-left)); bottom: calc(22px + env(safe-area-inset-bottom)); width: 112px; height: 112px; border-radius: 50%;
      background: rgba(255, 246, 228, .22); border: 2px solid rgba(255, 246, 228, .55); box-shadow: 0 2px 10px rgba(60, 35, 20, .35); }
    .pc-knob { position: absolute; left: 50%; top: 50%; width: 50px; height: 50px; margin: -25px 0 0 -25px; border-radius: 50%;
      background: #f3e3c0; box-shadow: 0 2px 6px rgba(60, 35, 20, .5), inset 0 -3px 0 rgba(120, 80, 40, .25); transition: transform .12s ease-out; }
    .pc-stick.on .pc-knob { transition: none; }
    .pc-btns { right: calc(14px + env(safe-area-inset-right)); bottom: calc(22px + env(safe-area-inset-bottom)); display: grid; grid-template-columns: repeat(2, auto); gap: 8px; }
    .pc-btns button { font: 600 13px/1.2 "Hiragino Mincho ProN", "Yu Mincho", serif; color: #3a291c; background: #f3e3c0; border: 0; border-radius: 12px;
      padding: 11px 8px; min-width: 76px; box-shadow: 0 2px 0 #b9a27a, 0 3px 10px rgba(60, 35, 20, .35); touch-action: manipulation; }
    .pc-btns button.on { background: #d9c38f; box-shadow: inset 0 2px 4px rgba(60, 35, 20, .35); }
    .pc-btns button:active { transform: translateY(1px); }`;
  document.head.appendChild(css);
  const hint = document.getElementById('hint'); if (hint) hint.textContent = '左のスティックで歩く・右のボタンで動線を再生';
  if (hint) hint.style.bottom = 'calc(150px + env(safe-area-inset-bottom))'; hint.style.width = '86vw'; hint.style.textAlign = 'center'; hint.style.fontSize = '12px';
  // the stick: drag the knob; its offset from the centre is the way he walks (a small dead zone so a resting thumb stays put)
  const stick = document.createElement('div'), knob = document.createElement('div');
  stick.className = 'pc-ui pc-stick'; knob.className = 'pc-knob'; stick.appendChild(knob); document.body.appendChild(stick);
  let touchId = null;
  const moveStick = (e) => {
    const r = stick.getBoundingClientRect(), R = r.width / 2 - 14;
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (Math.hypot(dx, dy) < R * 0.18) window.__papercraft.steer(null); else window.__papercraft.steer(dx, dy);
  };
  const endStick = () => { touchId = null; stick.classList.remove('on'); knob.style.transform = ''; window.__papercraft && window.__papercraft.steer(null); };
  stick.addEventListener('pointerdown', (e) => { e.preventDefault(); touchId = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch (_) { /* a browser that refuses: the stick still works while the finger stays on it */ } stick.classList.add('on'); stopRoute(); moveStick(e); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === touchId) moveStick(e); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(ev, (e) => { if (e.pointerId === touchId) endStick(); });
  // the buttons: the two routes of the plan, the roofs (R), the street facade (F)
  const btns = document.createElement('div'); btns.className = 'pc-ui pc-btns'; document.body.appendChild(btns);
  const button = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.addEventListener('click', (e) => { e.preventDefault(); fn(b); }); btns.appendChild(b); return b; };
  button('地元の一日', () => startRoute('local'));
  button('宿泊客の一晩', () => startRoute('guest'));
  button('屋根', (b) => { lidsOff = !lidsOff; b.classList.toggle('on', lidsOff); });
  button('正面', (b) => { setFacade(!facadeUp); b.classList.toggle('on', !facadeUp); });
}
H.spots.entrance = [wx(6.6), wz(0.5)]; H.spots.inn = [wx(5.62), wz(9.2)];

H.start();
document.getElementById('loading')?.remove();   // the paper is printed: the page's loading card goes
H.cue(0, () => H.setOpen(true));   // cues replay after every restart()
