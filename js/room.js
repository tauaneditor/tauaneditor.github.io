/* The room: a tube TV, a tape deck and one VHS box per project. Pick a box, the tape flies into the deck and plays on the TV.
   Projects are read from the <article data-project> list in index.html; only cover art lives here. */
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, lean = navigator.connection?.saveData;
const room = $("#top"), canvas = $("#room"), html = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = { out: t => 1 - Math.pow(1 - t, 4), in: t => t * t * t, io: t => (t < .5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2), back: t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2) };

/* ---------- cover art, drawn on canvas ---------- */
const ART = {
  empire: { bg: "#8c0000", spine: "#a00000", spineInk: "#fff", draw(x, w, h, im) {
    fill(x, im, 0, 0, w, h); x.textAlign = "left";
    x.fillStyle = "#0a0a0a"; x.font = `800 ${w * .3}px "Hanken Grotesk"`; const e = x.measureText("EMP").width, y = x.measureText("TY").width, s = w * .88 / (e + y);
    x.fillRect(0, h * .69, w, h * .31); x.font = `800 ${w * .3 * s}px "Hanken Grotesk"`; x.fillStyle = "#fff"; x.fillText("EMP", w * .06, h * .862); x.fillStyle = "#d80000"; x.fillText("TY", w * .06 + e * s, h * .862);
    x.fillStyle = "#fff"; x.font = `700 ${w * .098}px "Hanken Grotesk"`; x.fillText("state building", w * .068, h * .94); } },
  door: { bg: "#120d0a", spine: "#1257f5", spineInk: "#fff", draw(x, w, h, im) {
    fill(x, im, 0, 0, w, h); shade(x, w, h, "rgba(8,5,3,.92)", .42); x.textAlign = "left"; const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#ffb01f"); g.addColorStop(1, "#ff4a10");
    x.font = `800 ${w * .262}px "Hanken Grotesk"`; x.fillStyle = g; x.fillText("behind", w * .06, h * .76); x.fillStyle = "#fff"; x.font = `800 ${w * .195}px "Hanken Grotesk"`; x.fillText("this door", w * .065, h * .885); } },
  horizon: { bg: "#174a3e", spine: "#174a3e", spineInk: "#f2c766", draw(x, w, h, im) {
    x.fillStyle = "#174a3e"; x.fillRect(0, 0, w, h); const s = w * 1.3 / im.width; x.drawImage(im, 0, 0, im.width, 560, -w * .125, 0, im.width * s, 560 * s);
    const g = x.createLinearGradient(0, h * .36, 0, h * .5); g.addColorStop(0, "rgba(23,74,62,0)"); g.addColorStop(1, "#174a3e"); x.fillStyle = g; x.fillRect(0, h * .36, w, h * .64);
    x.fillStyle = "#f7ecd2"; x.textAlign = "center"; x.font = `${w * .33}px "Instrument Serif"`; x.fillText("Horizon", w / 2, h * .72); x.fillStyle = "#f2c766"; x.font = `${w * .115}px "Instrument Serif"`; spaced(x, "ESTATES", w / 2, h * .82, w * .045); } },
  "real-estate": { bg: "#f3ead9", ink: "#fff", spine: "#c2551d", spineInk: "#fff", draw(x, w, h, im) {
    fill(x, im, 0, 0, w, h); shade(x, w, h, "rgba(60,20,0,.85)", .5); x.fillStyle = "#fff"; x.font = `${w * .27}px "Instrument Serif"`; x.textAlign = "left";
    ["more", "than", "walls"].forEach((s, i) => x.fillText(s, w * .08, h * .69 + i * w * .215)); } },
  "talking-head": { bg: "#1a1713", spine: "#b9f000", spineInk: "#10140a", draw(x, w, h, im) {
    fill(x, im, 0, 0, w, h); shade(x, w, h, "rgba(10,10,6,.9)", .55); x.textAlign = "center"; x.fillStyle = "#c4ff00"; x.font = `${w * .5}px "Six Caps"`; x.fillText("TALKING", w / 2, h * .76); x.fillStyle = "#fff"; x.fillText("HEAD", w / 2, h * .965 - w * .02); } },
  millionaire: { bg: "#0b0703", spine: "#c9962f", spineInk: "#1a1004", draw(x, w, h, im) {
    x.fillStyle = "#080502"; x.fillRect(0, 0, w, h); const H = w * im.height / im.width; x.drawImage(im, 0, 0, w, H); const g = x.createLinearGradient(0, h * .6, 0, h * .735); g.addColorStop(0, "rgba(8,5,2,0)"); g.addColorStop(1, "#080502"); x.fillStyle = g; x.fillRect(0, h * .6, w, h * .4);
    const k = x.createLinearGradient(0, h * .66, 0, h * .95); k.addColorStop(0, "#ffe9ae"); k.addColorStop(.5, "#d9a441"); k.addColorStop(1, "#f6d98c"); x.fillStyle = k; x.textAlign = "center"; x.font = `600 ${w * .155}px "Playfair Display"`; x.fillText("Millionaire", w / 2, h * .84); x.font = `500 ${w * .115}px "Playfair Display"`; x.fillText("fast track", w / 2, h * .925); } },
  vante: { bg: "#0a1022", spine: "#0f1d46", spineInk: "#e9d9b0", draw(x, w, h, im) {
    x.fillStyle = "#070b16"; x.fillRect(0, 0, w, h); const s = w * 1.42; x.drawImage(im, w * .5 - s * .46, h * .3 - s * .44, s, s);
    const g = x.createLinearGradient(0, h * .5, 0, h * .75); g.addColorStop(0, "rgba(7,11,22,0)"); g.addColorStop(1, "#070b16"); x.fillStyle = g; x.fillRect(0, h * .5, w, h * .5);
    x.fillStyle = "#f1e6cc"; x.textAlign = "center"; x.font = `500 ${w * .17}px "Hanken Grotesk"`; spaced(x, "VANTÉ", w / 2, h * .85, w * .05); x.font = `400 ${w * .062}px "Hanken Grotesk"`; x.fillText("The commercial", w / 2, h * .92); } },
  storytelling: { bg: "#e9e6df", spine: "#f07f1a", spineInk: "#17120d", draw(x, w, h, im) {
    x.fillStyle = "#e4e2dc"; x.fillRect(0, 0, w, h); const s = h * .68; x.drawImage(im, 0, 0, im.width, im.height, w * .44 - s * im.width / im.height * .55, h - s, s * im.width / im.height, s);
    x.fillStyle = "#e4e2dc"; x.fillRect(0, 0, w, h * .325); x.fillStyle = "#15110d"; x.textAlign = "left"; x.font = `800 ${w * .148}px "Hanken Grotesk"`;
    ["The man", "who never", "gave up"].forEach((t, i) => x.fillText(t, w * .07, h * .1 + i * w * .148)); } },
};
const fill = (x, im, a, b, w, h) => { const k = Math.max(w / im.width, h / im.height), W = im.width * k, H = im.height * k; x.drawImage(im, a + (w - W) / 2, b + (h - H) / 2, W, H); };
const shade = (x, w, h, c, from) => { const g = x.createLinearGradient(0, h * from, 0, h); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, h * from, w, h); };
const spaced = (x, s, cx, y, gap) => { const ws = [...s].map(c => x.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (s.length - 1); let p = cx - tot / 2; const al = x.textAlign; x.textAlign = "left"; [...s].forEach((c, i) => { x.fillText(c, p, y); p += ws[i] + gap; }); x.textAlign = al; };
const paint = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const wear = (x, w, h, n = 26) => { x.save(); for (let i = 0; i < n; i++) { x.strokeStyle = `rgba(255,255,255,${.03 + Math.random() * .1})`; x.lineWidth = Math.random() * 1.6; x.beginPath(); const a = Math.random() * w, b = Math.random() * h; x.moveTo(a, b); x.lineTo(a + (Math.random() - .5) * 90, b + (Math.random() - .5) * 180); x.stroke(); } x.strokeStyle = "rgba(255,255,255,.3)"; x.lineWidth = 3; x.strokeRect(1, 1, w - 2, h - 2); x.restore(); };

const projects = $$("[data-project]").map(el => { const f = $(".frame", el); return { id: el.id, el, title: $("[data-title]", el).dataset.title, label: $("[data-title]", el).dataset.short || $("[data-title]", el).dataset.title, cat: $(".category", el).textContent, desc: $(".description", el).textContent, note: $(".note", el).textContent, time: $("time", el).textContent, full: f.getAttribute("href"), small: f.dataset.small, peek: $("video", f).dataset.preview, tall: el.dataset.ratio === "portrait" }; });

/* ---------- colours of the room, one set per data-theme on <html> ---------- */
const LOOK = {
  blue: { night: "#060a18", wall: "#22347c", trim: "#2a3f92", wood: ["#5b321b", "28,10,2", "190,110,60"], inner: "#432410", front: "#31190b", floor: "#0a1026", cool: "#9db0ff", glow: "#5a78ff", aura: ["150,165,255", "90,115,255", "60,80,255"], sign: "#8ea4ff", tube: "#fff0dc", cut: "#ff4b3a", screen: [.045, .12, .86] },
  black: { lamp: "#ffd2b0", light: 1.34, fill: 1.2, night: "#0a0606", wall: "#840a11", trim: "#980e16", wood: ["#261d1e", "0,0,0", "120,96,92"], inner: "#211a1b", front: "#171112", floor: "#0a0606", cool: "#ffd9d2", glow: "#ff5a4a", aura: ["255,170,150", "255,80,60", "255,40,30"], sign: "#ff9d8a", tube: "#fff6ea", cut: "#0b0708", screen: [.72, .02, .035] },
  white: { night: "#e9e2da", wall: "#cfc8c0", trim: "#ddd7cf", wood: ["#7c0d12", "40,0,2", "220,70,60"], inner: "#5c090d", front: "#4a070a", floor: "#2a0508", cool: "#ffffff", glow: "#ff5a4a", aura: ["255,120,100", "255,60,50", "255,40,30"], sign: "#ff7a68", tube: "#d1121a", cut: "#17090a", screen: [.72, .02, .035] },
}[html.dataset.theme || "blue"];

async function start() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const phone = matchMedia("(max-width: 760px)").matches || innerWidth < innerHeight * .8;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = LOOK.light || 1.28; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 20); scene.background = new T.Color(LOOK.night); scene.fog = phone ? new T.Fog(LOOK.night, 7, 14) : new T.Fog(LOOK.night, 3.8, 7.5);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .2;
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const [gltf, ...arts] = await Promise.all([new GLTFLoader().loadAsync("models/tv/tv.gltf"), ...projects.map(p => img(`images/tapes/${p.id}.webp`)),
    ...['100px "Six Caps"', '100px "Instrument Serif"', '600 60px "Playfair Display"', '700 60px "Caveat"', '60px "VT323"', '800 60px "Hanken Grotesk"'].map(f => document.fonts.load(f, "AÉ"))]);

  const std = (color, rough = .7, more = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...more });
  const box = (w, h, d, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  /* ---------- the room itself ---------- */
  const wood = paint(1024, 512, (x, w, h) => { x.fillStyle = LOOK.wood[0]; x.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const y = Math.random() * h, d = Math.random(); x.strokeStyle = d < .6 ? `rgba(${LOOK.wood[1]},${Math.random() * .3})` : `rgba(${LOOK.wood[2]},${Math.random() * .2})`; x.lineWidth = .5 + Math.random() * 3.5; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + Math.random() * 26 - 13, w * .6, y + Math.random() * 26 - 13, w, y + Math.random() * 10 - 5); x.stroke(); } });
  wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(2, 1);
  const woodM = new T.MeshStandardMaterial({ map: wood, roughness: .42 });
  // a painted American wall: smooth plaster with wide picture-frame moulding
  const grain = paint(512, 512, (x, w, h) => { x.fillStyle = "#808080"; x.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 128 + (Math.random() - .5) * 70, s = 2 + Math.random() * 7; x.fillStyle = `rgba(${v},${v},${v},.16)`; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, s, s * .7, Math.random() * 3, 0, 7); x.fill(); } });
  grain.wrapS = grain.wrapT = T.RepeatWrapping; grain.repeat.set(9, 3.6); grain.colorSpace = T.NoColorSpace;
  box(9, 3.6, .02, std(LOOK.wall, .82, { bumpMap: grain, bumpScale: .35 }), 0, 1.2, -.51);
  const trim = std(LOOK.trim, .6), panel = (a, b, lo, hi) => { for (const [k, t, d] of [[0, .02, .022], [.02, .009, .012], [.05, .006, .008]]) { const A = a + k, B = b - k, L = lo + k, H = hi - k, z = -.5 + d / 2; box(t, H - L, d, trim, A + t / 2, (L + H) / 2, z); box(t, H - L, d, trim, B - t / 2, (L + H) / 2, z); box(B - A, t, d, trim, (A + B) / 2, L + t / 2, z); box(B - A, t, d, trim, (A + B) / 2, H - t / 2, z); } };
  for (const [a, b] of phone ? [[-1.32, -.72], [-.62, -.02], [.06, .66], [.76, 1.36]] : [[-3.3, -1.68], [-1.56, .06], [.17, .83], [.92, 1.42], [1.54, 3.2]]) panel(a, b, .09, 2.4);
  box(5.4, .07, .86, woodM, 0, -.035, -.06); // cabinet top
  /* the bookcase: tapes stand in rows. Tall screens: every row under the TV. Wide screens: first row on top, the rest below. */
  const n = projects.length, COLS = phone ? 4 : Math.max(4, Math.ceil(n / 2)), ROWS = Math.ceil(n / COLS), BAYS = phone ? ROWS : ROWS - 1;
  const PITCH = phone ? .262 : 1.16 / COLS, S = phone ? 1.52 : Math.min(1.3, PITCH / .223), BAY = .278 * S + .045, BOARD = .032;
  const CASE = phone ? { a: -.57, b: .57 } : { a: -1.27, b: .05 }, caseX = (CASE.a + CASE.b) / 2, floorY = r => -.07 - (r + 1) * BAY - r * BOARD, FOOT = BAYS ? floorY(BAYS - 1) - BOARD : -.4;
  const inner = std(LOOK.inner, .75), front0 = std(LOOK.front, .6), tall = -.07 - FOOT + .3;
  box(CASE.b - CASE.a + .1, tall, .02, inner, caseX, -.07 - tall / 2, .03);
  for (const [a, b] of [[-2.7, CASE.a], [CASE.b, 2.7]]) box(b - a, tall, .8, front0, (a + b) / 2, -.07 - tall / 2, -.06);
  for (const x of [CASE.a, CASE.b]) box(.03, tall, .02, woodM, x, -.07 - tall / 2, .345);
  for (let r = 0; r < BAYS; r++) {
    box(CASE.b - CASE.a, BOARD, .32, woodM, caseX, floorY(r) - BOARD / 2, .2);
    const strip = new T.Mesh(new T.BoxGeometry(CASE.b - CASE.a - .06, .006, .008), new T.MeshBasicMaterial({ color: "#ffd9a0", toneMapped: false })); strip.position.set(caseX, floorY(r) + BAY - .004, .33); scene.add(strip);
    for (const k of [-.27, .27]) { const l = new T.PointLight("#ffd9b0", .5, 1.5, 1.15); l.position.set(caseX + k * (CASE.b - CASE.a), floorY(r) + BAY * .8, .78); scene.add(l); }
  }
  box(5.4, .3, .8, front0, 0, FOOT - .15, -.055);
  box(9, .02, 3, std(LOOK.floor, .5), 0, FOOT - .3, 1.1);

  const lamp = new T.SpotLight(LOOK.lamp || "#ffb873", 16, 6, .58, .85, 1.5); lamp.position.set(phone ? -.7 : -1.25, 1.7, 1.25); lamp.target.position.set(phone ? 0 : -.5, phone ? -.1 : .16, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); lamp.shadow.bias = -.0006; lamp.shadow.radius = 5; lamp.shadow.camera.near = .4; lamp.shadow.camera.far = 5; scene.add(lamp, lamp.target);
  const cool = new T.DirectionalLight(LOOK.cool, LOOK.fill || .7); cool.position.set(2.2, 1.6, 1.6); scene.add(cool);
  const glow = new T.PointLight(LOOK.glow, 0, 2.6, 1.5); scene.add(glow);

  /* ---------- the sign: a play button cut in two by the playhead, clips below ---------- */
  const sign = new T.Group(), warm = new T.Color(LOOK.tube), blue = new T.Color(LOOK.cut), signParts = [];
  const tube = (pts, color, r = .0078) => { const path = new T.CurvePath(); for (let i = 1; i < pts.length; i++) path.add(new T.LineCurve3(new T.Vector3(...pts[i - 1], 0), new T.Vector3(...pts[i], 0)));
    const m = new T.MeshBasicMaterial({ color, toneMapped: false, fog: false }); signParts.push({ m, color }); for (const c of path.curves) sign.add(new T.Mesh(new T.TubeGeometry(c, 1, r, 10), m)); for (const p of pts) { const b = new T.Mesh(new T.SphereGeometry(r, 12, 10), m); b.position.set(...p, 0); sign.add(b); } };
  { const L = -.115, Rr = .135, h = .135, cut = -.005, g = .02, yAt = x => h * (1 - (x - L) / (Rr - L)), a = cut - g, b = cut + g;
    tube([[L, h], [a, yAt(a)], [a, -yAt(a)], [L, -h], [L, h]], warm); tube([[b, yAt(b) - .012], [Rr, -.012], [b, -yAt(b) - .012], [b, yAt(b) - .012]], warm);
    tube([[cut, .165], [cut, -.232]], blue, .0062); tube([[cut - .017, .196], [cut + .017, .196], [cut + .017, .18], [cut, .163], [cut - .017, .18], [cut - .017, .196]], blue, .0062);
    tube([[-.15, -.2], [a - .004, -.2]], warm, .0062); tube([[b + .004, -.2], [.075, -.2]], warm, .0062); tube([[.1, -.2], [.155, -.2]], warm, .0062); }
  const aura = new T.Mesh(new T.PlaneGeometry(.95, .95), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: T.AdditiveBlending, opacity: 0, map: paint(256, 256, x => { const g = x.createRadialGradient(128, 128, 4, 128, 128, 128); g.addColorStop(0, `rgba(${LOOK.aura[0]},.5)`); g.addColorStop(.4, `rgba(${LOOK.aura[1]},.2)`); g.addColorStop(1, `rgba(${LOOK.aura[2]},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) })); aura.position.z = -.015; sign.add(aura);
  const signLight = new T.PointLight(LOOK.sign, 0, 1.3, 1.2); signLight.position.z = .16; sign.add(signLight);
  sign.position.set(phone ? -.33 : 1.17, phone ? .39 : .6, -.47); sign.scale.setScalar(phone ? 1.15 : 1.08); scene.add(sign);
  const signOn = k => { for (const p of signParts) p.m.color.copy(p.color).multiplyScalar(.1 + .9 * k); aura.material.opacity = k * .6; signLight.intensity = k * .4; }; signOn(0);

  /* ---------- tape deck ---------- */
  const TVX = phone ? .235 : .5, DECK = { w: .6, h: .105, d: .36, z: .02 };
  const deck = new T.Group(); deck.position.set(TVX, 0, DECK.z); scene.add(deck);
  const shell = std("#1c1f2a", .38, { metalness: .55 }), dark = std("#05060a", .5), slotY = .068, front = DECK.d / 2;
  box(DECK.w, .03, DECK.d, shell, 0, .02, 0, deck); box(DECK.w, .014, DECK.d, shell, 0, DECK.h - .007, 0, deck);
  box(.02, DECK.h - .012, DECK.d, shell, -DECK.w / 2 + .01, DECK.h / 2, 0, deck); box(DECK.w - .335, DECK.h - .012, DECK.d, shell, DECK.w / 2 - (DECK.w - .335) / 2, DECK.h / 2, 0, deck);
  box(.33, .06, .02, dark, -.118, .062, -.1, deck);
  for (const s of [-1, 1]) box(.05, .012, .05, dark, s * .24, .004, .1, deck);
  const flap = new T.Group(); flap.position.set(-.121, .0905, front - .006); deck.add(flap); box(.296, .054, .005, std("#0c0e15", .3, { metalness: .4 }), 0, -.028, 0, flap);
  const lcdC = document.createElement("canvas"); lcdC.width = 512; lcdC.height = 128; const lcdT = new T.CanvasTexture(lcdC); lcdT.colorSpace = T.SRGBColorSpace;
  const lcd = new T.Mesh(new T.PlaneGeometry(.16, .04), new T.MeshBasicMaterial({ map: lcdT, toneMapped: false })); lcd.position.set(.155, .066, front + .0015); deck.add(lcd);
  for (let i = 0; i < 5; i++) box(.024, .01, .008, std(i ? "#5a6072" : "#d8dbe6", .35, { metalness: .6 }), .087 + i * .034, .03, front + .002, deck);
  const led = new T.Mesh(new T.SphereGeometry(.0035, 12, 8), new T.MeshBasicMaterial({ color: "#ff3b30" })); led.position.set(.262, .066, front + .002); deck.add(led);
  let lcdNow = ""; const setLcd = s => { if (s === lcdNow) return; lcdNow = s; const x = lcdC.getContext("2d"); x.fillStyle = "#03060c"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#7fd8ff"; x.shadowColor = "#39a0ff"; x.shadowBlur = 16; x.font = '104px "VT323"'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 256, 68); lcdT.needsUpdate = true; };

  /* ---------- television: turns on its side for vertical video ---------- */
  const tv = gltf.scene, bb = new T.Box3().setFromObject(tv), size = bb.getSize(new T.Vector3()), mid = bb.getCenter(new T.Vector3()), K = .52 / size.y;
  tv.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 8; } });
  const TV = { w: size.x * K, h: size.y * K, d: size.z * K }, body = new T.Group(); tv.scale.setScalar(K); tv.position.copy(mid).multiplyScalar(-K); body.add(tv); scene.add(body);
  const restY = t => DECK.h + mix(TV.h, TV.w, t) / 2;
  body.position.set(TVX, restY(0), -.04);
  // a sheet pressed onto the curved glass
  const R = { x0: -.158, x1: .157, y0: .139, y1: .378 }, glass = new T.PlaneGeometry(1, 1, 24, 18); tv.updateMatrixWorld(true); body.updateMatrixWorld(true);
  { const p = glass.attributes.position, rc = new T.Raycaster(), a = new T.Vector3(), b = new T.Vector3(); for (let i = 0; i < p.count; i++) { const X = R.x0 + (p.getX(i) + .5) * (R.x1 - R.x0), Y = R.y0 + (p.getY(i) + .5) * (R.y1 - R.y0); tv.localToWorld(a.set(X, Y, 2)); tv.localToWorld(b.set(X, Y, 0)).sub(a).normalize(); rc.set(a, b); const k = rc.intersectObject(tv, true)[0]; p.setXYZ(i, X, Y, (k ? tv.worldToLocal(k.point.clone()).z : 0) + .0025); } }
  const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const osdC = document.createElement("canvas"); osdC.width = 1024; osdC.height = 776; const osdT = new T.CanvasTexture(osdC);
  const U = { a: { value: blank }, b: { value: blank }, osd: { value: osdT }, aspA: { value: 1.78 }, aspB: { value: 1.78 }, mixB: { value: 0 }, noise: { value: 1 }, on: { value: 0 }, side: { value: 0 }, time: { value: 0 }, tear: { value: 0 }, blue: { value: 1 }, gain: { value: 1 } };
  const screen = new T.Mesh(glass, new T.ShaderMaterial({ uniforms: U, toneMapped: false, fog: false, vertexShader: "varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}",
    fragmentShader: `varying vec2 u;varying vec3 n,e;uniform sampler2D a,b,osd;uniform float aspA,aspB,mixB,noise,on,side,time,tear,blue,gain;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    vec2 fit(vec2 q,float v,float s,float cover){vec2 k=vec2(1.);bool wide=v>s;if(cover>.5)wide=!wide;if(wide)k.y=v/s;else k.x=s/v;return (q-.5)*k+.5;}
    float inside(vec2 q){vec2 s=smoothstep(vec2(0.),vec2(.004),q)*smoothstep(vec2(0.),vec2(.004),1.-q);return s.x*s.y;}
    vec3 tap(sampler2D t,vec2 q,float r){return vec3(texture2D(t,q+vec2(r,0.)).r,texture2D(t,q).g,texture2D(t,q-vec2(r,0.)).b);}
    void main(){vec2 q=side>.5?vec2(u.y,1.-u.x):u;float s=side>.5?1./1.318:1.318;
      vec2 c=(q-.5);q=.5+c*(1.+dot(c,c)*.05);
      float band=smoothstep(.09,0.,abs(fract(q.y*.5+time*.11)-.5));float wob=(h(vec2(floor(q.y*240.),floor(time*24.)))-.5);
      q.x+=wob*(.0012+tear*.09)+band*tear*.12;q.y=mix(q.y,fract(q.y+time*3.),step(.6,tear)*.5);
      vec3 col=vec3(${LOOK.screen.map(v => v.toFixed(3)).join()})*blue;
      vec2 qa=fit(q,aspA,s,1.),qb=fit(q,aspB,s,0.);float r=.0011+tear*.012;
      vec3 A=tap(a,qa,r)*inside(qa),B=tap(b,qb,r)*inside(qb);
      col=mix(col,A,1.-blue);col=mix(col,B,mixB);
      float g=h(q*vec2(380.,290.)+fract(time)*91.7);col=mix(col,vec3(g*g)*vec3(.82,.9,1.),noise);col+=(g-.5)*.035;
      vec4 o=texture2D(osd,q);vec4 o2=texture2D(osd,q+vec2(.004,-.004));col=mix(col,vec3(0.),o2.a*.45*(1.-o.a));col=mix(col,o.rgb/max(o.a,.001),o.a);
      col*=.9+.1*sin(u.y*776.*1.2);col*=.985+.015*sin(time*47.);
      vec2 v=abs(u-.5)*2.;col*=1.-.42*pow(max(v.x,v.y),5.);
      float line=smoothstep(on*.5+.004,on*.5,abs(u.y-.5));float wide=smoothstep(min(on*6.,1.)*.5+.004,min(on*6.,1.)*.5,abs(u.x-.5));col=(col*gain+(1.-on)*vec3(.9,1.,1.2)*step(.001,on))*line*wide;
      float edge=smoothstep(1.02,.965,max(v.x,v.y));col*=edge;
      float fr=pow(1.-max(dot(normalize(n),normalize(e)),0.),3.);col+=vec3(.05,.07,.13)*fr+vec3(.012,.014,.02);
      gl_FragColor=vec4(col,1.);}` }));
  tv.add(screen);
  const halo = new T.Mesh(new T.PlaneGeometry(1.5, 1.25), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, map: paint(256, 256, x => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(.45, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }) })); halo.position.set(TVX, .4, .26); scene.add(halo);

  /* text the deck writes on the picture */
  let osdKey = ""; const setOsd = (tl = "", tr = "", big = "", bl = "", tall = false) => { const k = [tl, tr, big, bl, tall].join("|"); if (k === osdKey) return; osdKey = k; const x = osdC.getContext("2d"); osdC.width = tall ? 776 : 1024; osdC.height = tall ? 1024 : 776; const w = osdC.width, h = osdC.height; x.fillStyle = "#fff"; x.textBaseline = "alphabetic"; x.font = '74px "VT323"'; x.fillText(tl, 62, 108); x.textAlign = "right"; x.fillText(tr, w - 62, 108); x.textAlign = "left"; x.fillText(bl, 62, h - 62); if (big) { x.font = '150px "VT323"'; x.textAlign = "center"; x.fillText(big, w / 2, h / 2 + 46); } osdT.dispose(); osdT.needsUpdate = true; };

  /* ---------- tapes ---------- */
  const B = { w: .158, h: .278, d: .042 }, C = { w: .143, h: .262, d: .035 };
  const tapeSide = std("#0b0c10", .5), reel = std("#e9e7df", .5);
  const items = projects.map((p, i) => {
    const art = ART[p.id] || { bg: "#1b2f74", spine: "#1b2f74", spineInk: "#fff", draw(x, w, h, im) { fill(x, im, 0, 0, w, h); shade(x, w, h, "rgba(0,0,0,.8)", .5); x.fillStyle = "#fff"; x.font = `800 ${w * .13}px "Hanken Grotesk"`; x.fillText(p.label, w * .08, h * .92); } };
    const cover = paint(568, 1000, (x, w, h) => { art.draw(x, w, h, arts[i]); wear(x, w, h); });
    const spine = paint(150, 1000, (x, w, h) => { x.fillStyle = art.spine; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * .06); x.rotate(Math.PI / 2); x.fillStyle = art.spineInk; x.textBaseline = "middle"; let f = 88; do { x.font = `${f}px "Six Caps"`; f -= 4; } while (x.measureText(p.title.toUpperCase()).width > h * .7); x.font = `${f * 1.25}px "Six Caps"`; x.fillText(p.title.toUpperCase(), 0, 4); x.restore(); x.fillStyle = art.spineInk; x.font = '800 38px "Hanken Grotesk"'; x.textAlign = "center"; x.fillText("VHS", w / 2, h * .965); wear(x, w, h, 10); });
    const g = new T.Group(), m = t => new T.MeshStandardMaterial({ map: t, roughness: .36 }), flat = std(art.spine, .5), open = std("#08090c", .9);
    const sleeve = new T.Mesh(new T.BoxGeometry(B.w, B.h, B.d), [flat, m(spine), open, flat, m(cover), std(art.bg, .5)]); sleeve.castShadow = sleeve.receiveShadow = true; sleeve.position.y = B.h / 2; sleeve.userData.i = i; g.add(sleeve);
    // the cassette
    const tape = new T.Group(); const shellT = new T.Mesh(new T.BoxGeometry(C.w, C.h, C.d), tapeSide); shellT.castShadow = true; tape.add(shellT);
    const label = new T.Mesh(new T.PlaneGeometry(C.w * .5, C.h * .46), new T.MeshStandardMaterial({ roughness: .8, map: paint(512, 260, (x, w, h) => { x.fillStyle = "#f4f1e8"; x.fillRect(0, 0, w, h); x.fillStyle = art.spine; x.fillRect(0, 0, w, 40); x.fillStyle = "#1b2f74"; let f = 92; do { x.font = `700 ${f}px "Caveat"`; f -= 4; } while (x.measureText(p.label).width > w - 60); x.fillText(p.label, 30, 150); x.fillStyle = "#8d8a80"; for (const y of [172, 226]) x.fillRect(30, y, w - 60, 3); x.font = '700 44px "Caveat"'; x.fillStyle = "#1b2f74"; x.fillText(p.time, 32, 216); }) }));
    label.geometry = new T.PlaneGeometry(C.h * .42, C.w * .62); label.rotation.z = -Math.PI / 2; label.position.set(.012, 0, C.d / 2 + .0008); tape.add(label);
    const wheels = [-1, 1].map(s => { const w = new T.Group(); const d = new T.Mesh(new T.CylinderGeometry(.021, .021, .003, 28), std("#1a1c22", .2)); d.rotation.x = Math.PI / 2; w.add(d); const c = new T.Mesh(new T.CylinderGeometry(.0095, .0095, .005, 6), reel); c.rotation.x = Math.PI / 2; w.add(c); w.position.set(.012, s * C.h * .345, C.d / 2 + .001); tape.add(w); return w; });
    scene.add(tape); tape.visible = false; scene.add(g); g.scale.setScalar(S);
    return { p, i, g, sleeve, tape, wheels, hover: 0, want: 0, x: 0, lift: 0 };
  });
  items.forEach((it, i) => { const c = i % COLS, r = Math.floor(i / COLS), bay = phone ? r : r - 1; it.bay = bay >= 0; it.home = { x: caseX + (c - (COLS - 1) / 2) * PITCH, y: it.bay ? floorY(bay) : 0, z: it.bay ? .2 : .17 + (c % 2) * .03, r: phone ? .1 : .2 }; });
  // a few blank tapes wait in the first free place
  if (n % COLS) { const y = phone || ROWS > 1 ? floorY(BAYS - 1) : 0, x = caseX + (n % COLS - (COLS - 1) / 2) * PITCH; for (let i = 0; i < 3; i++) { const o = box(C.h * S * .7, C.d * S, C.w * S, std(["#14161d", "#1b1d25", "#12141a"][i], .5), x + (i % 2) * .01, y + C.d * S * (i + .5), .17); o.rotation.y = [-.06, .08, -.03][i]; const l = new T.Mesh(new T.PlaneGeometry(C.h * S * .52, C.d * S * .6), std(["#f0ede2", "#dfe5f5", "#f3e3c9"][i], .9)); l.position.z = C.w * S / 2 + .0006; o.add(l); } }
  // spare tapes beside the TV
  if (!phone) for (let i = 0; i < 4; i++) { const o = box(C.h, C.d, C.w, std(["#14161d", "#1b1d25", "#12141a", "#191b23"][i], .5), 1.13 + (i % 2) * .012, C.d * (i + .5), .05); o.rotation.y = [-.12, .06, -.03, .18][i]; const l = new T.Mesh(new T.PlaneGeometry(C.h * .8, C.d * .62), std(["#f0ede2", "#dfe5f5", "#f0ede2", "#f3e3c9"][i], .9)); l.position.z = C.w / 2 + .0006; o.add(l); }
  // dust in the lamp light
  const N = phone ? 60 : 130, dp = new Float32Array(N * 3), ds = [...Array(N)].map(() => [Math.random() * 2.4 - 1.5, Math.random() * 1.1, Math.random() * .9, Math.random() * 6]), dg = new T.BufferGeometry(); dg.setAttribute("position", new T.BufferAttribute(dp, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({ color: "#ffd9a8", size: .007, transparent: true, opacity: .5, depthWrite: false, map: paint(32, 32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }) })); dust.frustumCulled = false; scene.add(dust);

  /* ---------- video ---------- */
  const film = (loop, muted) => { const v = document.createElement("video"); v.playsInline = true; v.muted = muted; v.loop = loop; v.preload = "auto"; v.setAttribute("playsinline", ""); const t = new T.VideoTexture(v); t.colorSpace = T.NoColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return { v, t }; };
  const idle = film(true, true), main = film(false, false);
  const reelSrc = $("#top").dataset[phone ? "reelSmall" : "reel"]; let shown = "";
  const channel = async src => { if (shown === src || lean) return; shown = src; zap(.5); idle.v.src = src; try { await idle.v.play(); if (shown === src) { U.a.value = idle.t; U.aspA.value = idle.v.videoWidth / idle.v.videoHeight; U.blue.value = 0; } } catch {} };

  /* ---------- small tween engine ---------- */
  const tweens = new Set();
  const tween = (ms, f, e = ease.io) => new Promise(ok => { if (calm) ms = Math.min(ms, 1); const t0 = performance.now(), tw = now => { const t = clamp((now - t0) / ms); f(e(t)); if (t >= 1) { tweens.delete(tw); ok(); } }; tweens.add(tw); });
  const pause = ms => new Promise(ok => setTimeout(ok, calm ? 0 : ms));
  const zap = (k = 1) => tween(420, t => { U.tear.value = (1 - t) * k; U.noise.value = (1 - t) * Math.min(1, k * 1.4); }, ease.out);

  /* ---------- tiny mechanical sounds, only after a click ---------- */
  let ac; const thunk = (f = 90, v = .22, d = .14, hiss = .5) => { try { ac ||= new AudioContext(); ac.resume(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * 1.8, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate), D = b.getChannelData(0); for (let i = 0; i < D.length; i++) D[i] = (Math.random() * 2 - 1) * (1 - i / D.length) ** 2; n.buffer = b; const h = ac.createGain(); h.gain.value = v * hiss; const q = ac.createBiquadFilter(); q.type = "bandpass"; q.frequency.value = 1700; n.connect(q).connect(h).connect(ac.destination); n.start(t); } catch {} };

  /* ---------- camera ---------- */
  let W = 1, H = 1, view = 0; const tan = Math.tan(cam.fov * Math.PI / 360), ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  const shot = (cx, cy, w, h, ox = 0, oy = 0) => { const a = W / H, d = Math.max(h / 2 / tan, w / 2 / tan / a), vh = 2 * d * tan; return { x: cx - ox * vh * a, y: cy - oy * vh, d }; };
  // tall screens: the TV fills what is left between the name and the card
  const watchView = (h, w) => { const top = $(".nav").offsetHeight + 4, c = $("#case"), room = Math.max(120, c.offsetTop - top - 8), px = Math.min(room / (h * 1.1), W / ((w + .04) * 1.1)); return { x: TVX, y: DECK.h + h / 2 + (top + room / 2 - H / 2) / px, d: H / px / 2 / tan }; };
  const shots = () => { const side = body.userData.side || 0, sh = mix(TV.h, TV.w, side);
    return phone ? [fitted, watchView(sh, mix(TV.w, TV.h, side))] : [fitted, shot(TVX, DECK.h + sh * .53, mix(TV.w, TV.h, side) / .55, sh * mix(1.12, 1.24, side), .185, mix(-.03, .045, side))]; };
  /* frame the shelves between the words: measured, so nothing is ever cut off */
  let fitted = { x: 0, y: 0, d: 4 };
  const fitView = () => { const text = $(".room-text"), h1 = $("h1", text), say = $("#pick"), top = text.offsetTop + h1.offsetTop + h1.offsetHeight, near = 1.07, low = FOOT - (phone ? 0 : .03);
    let px, end; if (phone) { const gap = H * .012; end = text.offsetTop + say.offsetTop - gap; const room = end - top - gap; px = Math.min(room / ((.64 - low) * near), W / (1.09 * near)); end -= (room - px * (.64 - low) * near) / 2; }
    else { end = H - 14; px = Math.min(W / 2.5, (end - top - 6) / ((S * .278 + .04 - low) * near), (end - $(".nav").offsetHeight - 10) / ((.68 - low) * near)); end -= Math.max(0, end - top - px * (.68 - low) * near) * .4; }
    const vh = H / px; fitted = { x: phone ? 0 : -.09, y: low * near + (end - H / 2) / px, d: vh / 2 / tan };
    // narrow windows: the sign hangs over the TV instead of leaving the picture
    if (!phone) { const over = W / px / 2 - .09 < 1.38, up = H / 2 - (.93 + .26 - fitted.y) * px > $(".nav").offsetHeight; sign.userData.over = over && up; sign.position.set(over && up ? TVX : 1.17, over && up ? .93 : .6, -.47); } };
  const aim = new T.Vector3();
  const place = () => { const [a, b] = shots(), x = mix(a.x, b.x, view), y = mix(a.y, b.y, view), d = mix(a.d, b.d, view), k = calm ? 0 : mix(1, .35, view); cam.position.set(x + ptr.sx * .16 * k, y + (phone ? .1 : .16) * (1 - view * .7) - ptr.sy * .07 * k, d + .15); aim.set(x + ptr.sx * .02 * k, y, 0); cam.lookAt(aim);
    scene.fog.near = Math.max(phone ? 7 : 3.8, cam.position.z + .8); scene.fog.far = scene.fog.near + (phone ? 7 : 3.7); if (sign.userData.over) sign.position.y = .93 + view * .8; }; // the sign leaves while a tape plays; the dark starts behind the wall, however far the camera stands
  const resize = () => { const r = canvas.parentElement.getBoundingClientRect(); W = r.width; H = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.6 : 1.75)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); fitView(); };
  new ResizeObserver(resize).observe(canvas.parentElement); resize();

  /* ---------- the deck: insert, play, eject ---------- */
  let keys = false; addEventListener("keydown", () => { keys = true; }, true); addEventListener("pointerdown", () => { keys = false; }, true); // focus only follows people who use the keyboard
  let state = "idle", now = null, busy = false, next = null;
  const flatQ = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)));
  const mouth = d => new T.Vector3(TVX - .121, slotY - .004, DECK.z + front + d);
  function flight(it) { // four stops: inside the box, above it, in front of the slot, swallowed
    it.g.updateMatrixWorld(true); const q0 = it.g.getWorldQuaternion(new T.Quaternion()), p0 = it.g.localToWorld(new T.Vector3(0, B.h / 2, 0)), p1 = it.g.localToWorld(new T.Vector3(0, B.h * 1.6, .02)), p2 = mouth(C.w / 2 + .05), p3 = mouth(-C.w / 2 - .02);
    const c1 = p1.clone().add(new T.Vector3(0, .16, .22)), c2 = p2.clone().add(new T.Vector3(phone ? .1 : -.12, .12, .32)), curve = new T.CubicBezierCurve3(p1, c1, c2, p2);
    return { up: t => { it.tape.scale.setScalar(S); it.tape.position.lerpVectors(p0, p1, t); it.tape.quaternion.copy(q0); }, fly: t => { it.tape.scale.setScalar(mix(S, 1, t)); curve.getPoint(t, it.tape.position); it.tape.quaternion.slerpQuaternions(q0, flatQ, ease.io(clamp(t * 1.15))); if (!calm) it.tape.rotateY(Math.sin(t * Math.PI) * .5); }, push: t => { it.tape.position.lerpVectors(p2, p3, t); it.tape.quaternion.copy(flatQ); flap.rotation.x = clamp(t * 3) * 1.35; } };
  }
  const turn = async on => { const from = body.userData.side || 0; if (from === +on) return; if (calm) { set(+on); return; } let flipped = false; await tween(900, t => { const s = mix(from, +on, t); set(s, Math.sin(t * Math.PI) * .1); if (!flipped && t > .5) { flipped = true; U.side.value = +on; } }); thunk(70, .25, .2, .3); await tween(260, t => { body.rotation.z = (body.userData.side ? -Math.PI / 2 : 0) + Math.sin(t * Math.PI * 2) * .012 * (1 - t); }, ease.out);
    function set(s, lift = 0) { body.userData.side = s; body.rotation.z = -s * Math.PI / 2; body.position.y = restY(s) + lift; if (calm) U.side.value = on ? 1 : 0; } };
  const deckText = () => { if (state === "play") { const t = main.v.currentTime || 0, s = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`; setLcd(main.v.paused ? "PAUSE" : "▶ " + s); setOsd(t < 3.2 || main.v.paused ? (main.v.paused ? "PAUSE" : "PLAY ►") : "", t < 3.2 || main.v.paused ? "SP " + s : "", "", "", now.p.tall); } };

  async function insert(it) {
    if (busy || !it) return; if (now) { if (now === it) return; next = it; return eject(); }
    busy = true; now = it; state = "load"; pick(it, true); room.dataset.state = "load"; html.classList.add("room-busy");
    main.v.src = phone || lean || innerWidth < 1000 ? it.p.small : it.p.tall ? it.p.full : it.p.small; main.v.muted = room.classList.contains("is-muted"); const unlocked = main.v.play().then(() => { main.v.pause(); main.v.currentTime = 0; }).catch(() => {}); // the click unlocks sound
    idle.v.pause(); shown = ""; if (it.bay) await pause(340); const f = flight(it); it.tape.visible = true; f.up(0); setLcd("LOAD"); setOsd();
    zap(1); tween(500, t => { U.blue.value = Math.max(U.blue.value, t); });
    thunk(160, .1, .07, 1.2); await tween(480, f.up, ease.out);
    const cameraMove = tween(1500, t => { view = t; }); await tween(980, f.fly); thunk(120, .18, .09, .9);
    tween(620, t => { it.wheels.forEach(w => { w.rotation.z = -t * 5; }); }); await tween(620, f.push, ease.io); it.tape.visible = false; thunk(62, .34, .22, .6); tween(220, t => { flap.rotation.x = 1.35 * (1 - t); }, ease.in);
    if (it.p.tall) { U.noise.value = 1; await turn(true); }
    await cameraMove; await unlocked; await tween(260, t => { U.noise.value = t; });
    U.b.value = main.t; U.mixB.value = 1; U.blue.value = 0; U.a.value = blank;
    const go = () => { U.aspB.value = main.v.videoWidth / main.v.videoHeight || 1.78; }; main.v.videoWidth ? go() : main.v.addEventListener("loadedmetadata", go, { once: true });
    state = "play"; busy = false; room.dataset.state = "play"; html.classList.remove("room-busy"); main.v.play().catch(() => {}); zap(1.2); paintBar(); if (keys) $("[data-deck=play]")?.focus({ preventScroll: true });
  }
  async function eject() {
    if (busy || !now) return; busy = true; const it = now; state = "eject"; room.dataset.state = "eject"; html.classList.add("room-busy"); main.v.pause(); setLcd("EJECT"); setOsd("EJECT ▲", "", "", "", it.p.tall); await zap(1); U.mixB.value = 0; U.blue.value = 1; setOsd();
    if (it.p.tall) await turn(false);
    const f = flight(it); it.tape.visible = true; f.push(1); thunk(80, .3, .16, .8); tween(1250, t => { view = 1 - t; });
    await tween(460, t => f.push(1 - t), ease.out); tween(240, t => { flap.rotation.x = 1.35 * (1 - t) * .3; }); await tween(820, t => f.fly(1 - t)); await tween(380, t => f.up(1 - t), ease.io); thunk(150, .1, .07, 1); it.tape.visible = false; flap.rotation.x = 0;
    main.v.removeAttribute("src"); main.v.load(); now = null; busy = false; state = "idle"; room.dataset.state = "idle"; html.classList.remove("room-busy"); pick(null);
    if (next) { const n = next; next = null; insert(n); } else { channel(reelSrc); setLcd("12:00"); if (keys) it.button?.focus({ preventScroll: true }); else document.activeElement?.blur(); }
  }
  main.v.addEventListener("ended", () => { if (state === "play") eject(); });

  /* ---------- picking ---------- */
  const say = $("#pick"), card = $("#case"); let lit = null, wait = 0;
  function pick(it, hold) {
    if (lit === it && !hold) return; lit = it; items.forEach(o => { o.want = o === it ? 1 : 0; o.button?.classList.toggle("on", o === it); }); canvas.style.cursor = it && state === "idle" ? "pointer" : "";
    if (it) { say.innerHTML = ""; const b = document.createElement("b"), s = document.createElement("span"); b.textContent = it.p.title; s.textContent = `${it.p.cat}, ${it.p.time}`; say.append(b, s); $("[data-case=title]", card).textContent = it.p.title; $("[data-case=category]", card).textContent = it.p.cat; $("[data-case=description]", card).textContent = it.p.desc; $("[data-case=note]", card).textContent = it.p.note; const o = $("[data-case=order]", card), mail = window.SITE?.email; if (mail) o.href = `mailto:${mail}?subject=${encodeURIComponent(`I want a video like "${it.p.title}"`)}`; }
    else say.innerHTML = say.dataset.idle;
    clearTimeout(wait); if (state === "idle" && !busy) wait = setTimeout(() => channel(it ? it.p.peek : reelSrc), it ? 160 : 700);
  }
  say.dataset.idle = say.innerHTML;
  const ray = new T.Raycaster(), v2 = new T.Vector2(); const under = e => { const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, cam); const k = ray.intersectObjects(items.map(i => i.sleeve))[0]; return k ? items[k.object.userData.i] : null; };
  room.addEventListener("pointermove", e => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; if (state === "idle" && e.pointerType === "mouse" && e.target === canvas) pick(under(e)); });
  canvas.addEventListener("click", e => { if (state === "play") { toggle(); return; } if (state !== "idle") return; const it = under(e); if (it) insert(it); });
  canvas.addEventListener("pointerleave", () => state === "idle" && pick(null));

  /* real buttons for keyboard, screen readers and small thumbs */
  const list = $("#tapes"); items.forEach(it => { const b = document.createElement("button"); b.type = "button"; b.textContent = it.p.label; b.setAttribute("aria-label", `Play ${it.p.title}, ${it.p.cat}, ${it.p.time}`); b.addEventListener("click", () => insert(it)); b.addEventListener("focus", () => state === "idle" && pick(it)); b.addEventListener("pointerenter", () => state === "idle" && pick(it)); b.addEventListener("pointerleave", () => state === "idle" && pick(null)); it.button = b; list.append(b); });

  /* deck buttons */
  const seek = $("#deck-seek"), playB = $("[data-deck=play]"), muteB = $("[data-deck=mute]");
  const toggle = () => (main.v.paused ? main.v.play().catch(() => {}) : main.v.pause());
  function paintBar() { const d = main.v.duration || 0; seek.value = d ? (main.v.currentTime / d) * 1000 : 0; seek.style.setProperty("--p", seek.value / 10 + "%"); room.classList.toggle("is-playing", !main.v.paused); playB.setAttribute("aria-label", main.v.paused ? "Play" : "Pause"); }
  for (const n of ["play", "pause", "timeupdate", "seeked"]) main.v.addEventListener(n, paintBar);
  seek.addEventListener("input", () => { if (main.v.duration) { main.v.currentTime = (seek.value / 1000) * main.v.duration; seek.style.setProperty("--p", seek.value / 10 + "%"); U.tear.value = .5; tween(300, t => { U.tear.value = .5 * (1 - t); }); } });
  playB.addEventListener("click", toggle); $("[data-deck=eject]").addEventListener("click", eject);
  muteB.addEventListener("click", () => { main.v.muted = !main.v.muted; room.classList.toggle("is-muted", main.v.muted); muteB.setAttribute("aria-label", main.v.muted ? "Unmute" : "Mute"); });
  $("[data-deck=full]").addEventListener("click", () => { if (!now) return; const t = main.v.currentTime; main.v.pause(); Viewer.open(now.p.id, { at: t }); });
  $("[data-deck=next]").addEventListener("click", () => { if (now) insert(items[(now.i + 1) % items.length]); });
  addEventListener("keydown", e => { if (state === "play" && !$("#viewer").open && e.key === "Escape") eject(); });

  /* other sections can put a tape in */
  window.Room = { play(id) { const it = items.find(i => i.p.id === id); if (!it) return; room.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); setTimeout(() => insert(it), calm ? 0 : 650); }, get state() { return state; }, debug: { U, cam, items, body, main: main.v, get view() { return view; } } };

  /* ---------- loop, only while visible ---------- */
  let raf = 0, visible = true, t0 = performance.now(), tick = 0; const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); probe.canvas.width = probe.canvas.height = 4; const tint = new T.Color(LOOK.glow), goal = new T.Color(LOOK.glow);
  function frame(ms) {
    raf = visible ? requestAnimationFrame(frame) : 0; const t = (ms - t0) / 1000; tweens.forEach(f => f(ms)); U.time.value = calm ? 0 : t % 1000; ptr.sx += (ptr.x - ptr.sx) * .05; ptr.sy += (ptr.y - ptr.sy) * .05;
    const many = lit && state === "idle";
    items.forEach((it, i) => { it.hover += (it.want - it.hover) * .14; const s = it.home, k = it.hover, off = now === it && state !== "idle" ? 0 : 1, push = many && lit !== it ? Math.sign(i - lit.i) * .022 : 0; it.x += (push - it.x) * .12; const float = calm ? 0 : Math.sin(t * 1.3 + i * 1.7) * .003;
      it.g.position.set(s.x + it.x, s.y + k * (it.bay ? .015 : .05) * off + (it.bay ? 0 : it.in), s.z + k * (it.bay ? .27 : .1) + (it.bay ? it.in : 0)); it.g.rotation.set(-.06 - k * .06, s.r * (1 - k) - (phone ? 0 : ptr.sx * .1 * k), 0); it.g.position.y += float * k; });
    if (!calm) { for (let i = 0; i < N; i++) { const a = ds[i]; dp[i * 3] = a[0] + Math.sin(t * .3 + a[3]) * .08; dp[i * 3 + 1] = (a[1] - t * .012 + 20) % 1.1; dp[i * 3 + 2] = a[2] + Math.cos(t * .25 + a[3]) * .06; } dg.attributes.position.needsUpdate = true; }
    if (tick++ % 8 === 0) { if (U.on.value < .5) goal.set("#000"); else if (U.noise.value > .5) goal.set("#8fa0c8"); else if (U.blue.value > .5) goal.set(LOOK.glow); else { const v = U.mixB.value ? main.v : idle.v; if (v.readyState >= 2) { probe.drawImage(v, 0, 0, 4, 4); try { const d = probe.getImageData(0, 0, 4, 4).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 64; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } goal.setRGB(r / 4080, g / 4080, b / 4080, T.SRGBColorSpace); } catch {} } } deckText(); }
    tint.lerp(goal, .12); const lum = Math.max(tint.r, tint.g, tint.b); glow.color.copy(tint).multiplyScalar(1 / Math.max(lum, .02)); glow.intensity = Math.pow(lum, .6) * 1.5; glow.position.set(body.position.x, body.position.y, .55); halo.material.color.copy(glow.color); halo.material.opacity = Math.pow(lum, .6) * .2; halo.position.y = body.position.y;
    lamp.intensity = 40 * lampK * (1 - view * .55); place(); renderer.render(scene, cam);
  }
  const live = () => { const should = seenRoom && !document.hidden && !$("#viewer").open; if (should && !visible) { visible = true; if (state === "idle") idle.v.play().catch(() => {}); raf = requestAnimationFrame(frame); } else if (!should && visible) { visible = false; idle.v.pause(); if (state === "play") main.v.pause(); } };
  let seenRoom = true, lampK = 0; new IntersectionObserver(([e]) => { seenRoom = e.isIntersecting; live(); }, { threshold: .02 }).observe(room); document.addEventListener("visibilitychange", live); new MutationObserver(live).observe($("#viewer"), { attributes: true, attributeFilter: ["open"] });

  /* ---------- opening: lamp, tapes land, TV comes on ---------- */
  items.forEach(it => { it.in = calm ? 0 : .9; }); setLcd("12:00"); room.dataset.state = "idle"; room.classList.add("ready"); raf = requestAnimationFrame(frame);
  tween(1100, t => { lampK = t; }, ease.out); setOsd("CH 03", "", "", ""); setTimeout(() => tween(900, t => signOn(calm || t > .75 ? 1 : t * (Math.sin(t * 38) > -.2 ? 1 : .15)), x => x), calm ? 0 : 700);
  items.forEach((it, i) => setTimeout(() => tween(900, t => { it.in = .9 * (1 - t); }, bounce), calm ? 0 : 250 + i * 130));
  await pause(700); await tween(420, t => { U.on.value = t; }, ease.out); await tween(500, t => { U.noise.value = 1 - t; }); await pause(500); setOsd("CH 03", "", "", ""); await channel(reelSrc); await pause(1800); if (state === "idle") setOsd();
  if (lean) { U.blue.value = 1; setOsd("", "", "PICK A TAPE"); }
}
const bounce = t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; };

start().catch(err => { console.warn("3D room unavailable, showing the list instead:", err); html.classList.add("no-room"); });
