/* The stage: a red television with a built-in tape slot floats in front of the headline, one VHS box per project below it.
   Pick a box, the tape flies into the TV and plays.
   Projects are read from the <article data-project> list in index.html; only cover art lives here. */
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mosaic, letters, trail, buildable, eclipse } from "./mosaic.js?v=4";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, lean = navigator.connection?.saveData;
const stage = $("#top"), room = $(".room"), canvas = $("#room"), html = document.documentElement;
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
  "talking-head": { bg: "#14100d", spine: "#ff9d12", spineInk: "#1a0f02", draw(x, w, h, im) {
    fill(x, im, 0, 0, w, h); shade(x, w, h, "rgba(10,7,5,.94)", .48); x.textAlign = "left"; x.fillStyle = "#f6eee2"; x.font = `800 ${w * .27}px "Hanken Grotesk"`; x.fillText("One", w * .06, h * .775); const g = x.createLinearGradient(0, h * .78, 0, h * .93); g.addColorStop(0, "#ffdb57"); g.addColorStop(1, "#ff8f14"); x.fillStyle = g; x.fillText("Watch", w * .055, h * .92); } },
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
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const phone = matchMedia("(max-width: 760px)").matches || innerWidth < innerHeight * .8;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = LOOK.light || 1.28; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 20);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42; // the canvas is transparent: the headline is real text behind it
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const [me, bits, ...arts] = await Promise.all([img("images/tauan.webp?v=4"), img("images/tiles.webp"), ...projects.map(p => img(`images/tapes/${p.id}.webp?v=2`)),
    ...['100px "Six Caps"', '100px "Instrument Serif"', '600 60px "Playfair Display"', '700 60px "Caveat"', '60px "VT323"', '800 60px "Hanken Grotesk"', '900 60px "Hanken Grotesk"'].map(f => document.fonts.load(f, "AÉ")), document.fonts.load('100px "League Gothic"', "PORT")]);

  const std = (color, rough = .7, more = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...more });
  const box = (w, h, d, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  /* ---------- the shelves: one row on wide screens, two on phones ---------- */
  const n = projects.length, COLS = phone ? 4 : n, ROWS = Math.ceil(n / COLS), S = phone ? 1 : .72, TH = .278 * S, STEP = TH + .055, PITCH = phone ? .2 : .143, ROW_W = COLS * PITCH + .03;
  const shelfM = std("#151012", .22, { metalness: .3 }), edgeM = new T.MeshBasicMaterial({ color: "#e0121c", toneMapped: false });
  if (false) for (let r = 0; r < ROWS; r++) { box(ROW_W, .014, .16, shelfM, 0, r * STEP - .007, 0); const e = new T.Mesh(new T.BoxGeometry(ROW_W, .0035, .002), edgeM); e.position.set(0, r * STEP - .0115, .081); scene.add(e); }

  const lamp = new T.SpotLight(LOOK.lamp || "#ffb873", 16, 6, .58, .85, 1.5);  lamp.castShadow = true; lamp.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); lamp.shadow.bias = -.0006; lamp.shadow.radius = 5; lamp.shadow.camera.near = .4; lamp.shadow.camera.far = 5; scene.add(lamp, lamp.target);
  const cool = new T.DirectionalLight(LOOK.cool, LOOK.fill || .7); cool.position.set(2.2, 1.6, 1.6); scene.add(cool);
  const glow = new T.PointLight(LOOK.glow, 0, 2.6, 1.5); scene.add(glow);

  /* ---------- television: red shell, black face, tape slot in the chin; turns on its side for vertical video ---------- */
  const TV = { w: .8, h: .56, d: .36 }, TVZ = -.2, SLOT = { x: -.1, y: -.216 }, FACE = TV.d / 2, body = new T.Group(); let TVY = .7; scene.add(body);
  const red = new T.MeshPhysicalMaterial({ color: "#7c0009", roughness: .34, clearcoat: .8, clearcoatRoughness: .1 }), black = new T.MeshPhysicalMaterial({ color: "#060506", roughness: .3, clearcoat: .35, clearcoatRoughness: .15 }), pit = std("#030304", .8), chrome = std("#d9dadd", .16, { metalness: 1 });
  const add = (g, m, x, y, z, parent = body) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const rounded = (w, h, r) => { const p = new T.Shape(), a = w / 2, b = h / 2; p.moveTo(-a + r, -b); p.lineTo(a - r, -b); p.quadraticCurveTo(a, -b, a, -b + r); p.lineTo(a, b - r); p.quadraticCurveTo(a, b, a - r, b); p.lineTo(-a + r, b); p.quadraticCurveTo(-a, b, -a, b - r); p.lineTo(-a, -b + r); p.quadraticCurveTo(-a, -b, -a + r, -b); return p; };
  const oval = (w, h, e = 5.5) => [...Array(96)].map((_, i) => { const t = i / 96 * Math.PI * 2, c = Math.cos(t), q = Math.sin(t); return new T.Vector2(Math.sign(c) * Math.abs(c) ** (2 / e) * w / 2, Math.sign(q) * Math.abs(q) ** (2 / e) * h / 2); });
  const slab = (shape, depth, bevel) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14 });
  add(new RoundedBoxGeometry(TV.w, TV.h, TV.d, 8, .062), red, 0, 0, 0);
  add(new RoundedBoxGeometry(TV.w * .88, .09, TV.d * .8, 5, .02), red, 0, -TV.h / 2 - .008, -.01);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) add(new T.BoxGeometry(.006, .022, .004), pit, s * .23 + (i - 2) * .013, -TV.h / 2 - .03, TV.d * .4 - .0105);
  add(slab(rounded(.7, .4, .035), .05, .006), black, 0, .048, FACE - .052);
  const SC = { x: -.1, y: .048, w: .445, h: .3376 };
  { const f = rounded(.485, .378, .05); f.holes.push(new T.Path(oval(SC.w + .004, SC.h + .004).reverse())); add(slab(f, .012, .006), black, SC.x, SC.y, FACE + .003); }
  // dials, speaker and buttons
  { const line = new T.LineLoop(new T.BufferGeometry().setFromPoints(rounded(.168, .366, .014).getPoints(8).map(p => new T.Vector3(p.x, p.y, 0))), new T.LineBasicMaterial({ color: "#6d6669" })); line.position.set(.25, .048, FACE + .0055); body.add(line); }
  const dialFace = paint(256, 256, x => { x.translate(128, 128); x.fillStyle = "#0a0a0b"; x.beginPath(); x.arc(0, 0, 126, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = "#f3eeea"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = '700 24px "Hanken Grotesk"'; for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * Math.PI / 6); x.fillText(String(i + 2), 0, -106); x.restore(); } });
  const dials = [.166, .066].map((y, i) => { const g = new T.Group(); g.position.set(.25, y, FACE + .006); body.add(g); const f = new T.Mesh(new T.CircleGeometry(.044, 48), new T.MeshStandardMaterial({ map: dialFace, roughness: .5 })); g.add(f); const k = new T.Group(); k.position.z = .001; g.add(k);
    const c = new T.Mesh(new T.CylinderGeometry(.0275, .031, .02, 40), chrome); c.rotation.x = Math.PI / 2; c.position.z = .01; c.castShadow = true; k.add(c); const h = new T.Mesh(new RoundedBoxGeometry(.012, .054, .014, 3, .004), chrome); h.position.z = .026; h.castShadow = true; k.add(h); k.rotation.z = i ? .5 : -.7; return k; });
  { const holes = new T.InstancedMesh(new T.CircleGeometry(.0046, 14), new T.MeshBasicMaterial({ color: "#000" }), 56), rims = new T.InstancedMesh(new T.RingGeometry(.0046, .006, 16), std("#5a5456", .3, { metalness: .8 }), 56), m = new T.Matrix4(); for (let i = 0; i < 56; i++) { m.setPosition(.25 + (i % 8 - 3.5) * .0178, -.012 - Math.floor(i / 8) * .0165, FACE + .0052); holes.setMatrixAt(i, m); rims.setMatrixAt(i, m); } body.add(holes, rims); }
  // aerial, folds away when the set lies on its side
  const aerial = new T.Group(); aerial.position.set(.06, TV.h / 2 - .004, -.06); body.add(aerial);
  { const b = new T.Mesh(new T.SphereGeometry(.03, 24, 12, 0, 7, 0, Math.PI / 2), black); aerial.add(b); for (const [a, l] of [[.98, .4], [-.5, .24]]) { const g = new T.Group(); g.rotation.z = a; g.position.y = .02; aerial.add(g); const rod = new T.Mesh(new T.CylinderGeometry(.0022, .0036, l, 10), chrome); rod.position.y = l / 2; g.add(rod); const tip = new T.Mesh(new T.SphereGeometry(.0065, 14, 10), chrome); tip.position.y = l; g.add(tip); } }
  // the tape slot
  add(new T.BoxGeometry(.31, .056, .01), black, SLOT.x, SLOT.y, FACE - .0015); add(new T.BoxGeometry(.29, .044, .01), pit, SLOT.x, SLOT.y, FACE - .0005);
  const flap = new T.Group(); flap.position.set(SLOT.x, SLOT.y + .022, FACE + .0065); body.add(flap); { const f = new T.Mesh(new T.BoxGeometry(.286, .042, .003), std("#17151a", .3, { metalness: .4 })); f.position.y = -.022; flap.add(f); }
  const lcdC = document.createElement("canvas"); lcdC.width = 512; lcdC.height = 128; const lcdT = new T.CanvasTexture(lcdC); lcdT.colorSpace = T.SRGBColorSpace;
  add(new T.BoxGeometry(.156, .046, .01), black, .25, SLOT.y, FACE - .0015); const lcd = new T.Mesh(new T.PlaneGeometry(.146, .0365), new T.MeshBasicMaterial({ map: lcdT, toneMapped: false })); lcd.position.set(.25, SLOT.y, FACE + .0045); body.add(lcd);
  let lcdNow = ""; const setLcd = s => { if (s === lcdNow) return; lcdNow = s; const x = lcdC.getContext("2d"); x.fillStyle = "#03060c"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#ff6a5c"; x.shadowColor = "#ff2a1a"; x.shadowBlur = 16; x.font = '104px "VT323"'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 256, 68); lcdT.needsUpdate = true; };

  // the picture tube: a sheet that swells towards the middle
  const glass = new T.PlaneGeometry(1, 1, 24, 18); { const p = glass.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, SC.x + x * SC.w, SC.y + y * SC.h, FACE + .0065 + .02 * (1 - 2 * (x * x + y * y))); } glass.computeVertexNormals(); }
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
      float rim=pow(v.x,5.5)+pow(v.y,5.5);col*=smoothstep(1.03,.93,rim);if(rim>1.06)discard;
      float fr=pow(1.-max(dot(normalize(n),normalize(e)),0.),3.);col+=vec3(.05,.07,.13)*fr+vec3(.012,.014,.02);
      gl_FragColor=vec4(col,1.);}` }));
  body.add(screen);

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
  items.forEach((it, i) => { const c = i % COLS, r = Math.floor(i / COLS); it.home = { x: (c - (COLS - 1) / 2) * PITCH, y: (ROWS - 1 - r) * STEP, z: 0, r: phone ? .08 : 0 }; const u = COLS > 1 ? (c - (COLS - 1) / 2) / ((COLS - 1) / 2) : 0; it.home.y += u * u * (phone ? .012 : .05); it.home.z += u * u * (phone ? .03 : .09); it.home.r -= u * (phone ? .16 : .42); it.home.t = -u * (phone ? .03 : .05); });
  // dust in the lamp light
  const N = phone ? 60 : 130, dp = new Float32Array(N * 3), ds = [...Array(N)].map(() => [Math.random() * 2.6 - 1.3, Math.random() * 1.1, Math.random() * .9, Math.random() * 6]), dg = new T.BufferGeometry(); dg.setAttribute("position", new T.BufferAttribute(dp, 3));
  const dust = new T.Points(dg, new T.PointsMaterial({ color: "#ffd9a8", size: .007, transparent: true, opacity: .5, depthWrite: false, map: paint(32, 32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }) })); dust.frustumCulled = false; scene.add(dust);

  /* ---------- video ---------- */
  const film = (loop, muted) => { const v = document.createElement("video"); v.playsInline = true; v.muted = muted; v.loop = loop; v.preload = "auto"; v.setAttribute("playsinline", ""); const t = new T.VideoTexture(v); t.colorSpace = T.NoColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return { v, t }; };
  const idle = film(true, true), main = film(false, false);
  const reelSrc = room.dataset[phone ? "reelSmall" : "reel"]; let shown = "";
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
  const watchView = (h, w) => { const top = $(".nav").offsetHeight + 4, c = $("#case"), room = Math.max(120, c.offsetTop - top - 8), px = Math.min(room / (h * 1.12), W / ((w + .04) * 1.06)); return { x: 0, y: TVY + (top + room / 2 - H / 2) / px, d: H / px / 2 / tan }; };
  const shots = () => { const side = body.userData.side || 0, sw = mix(TV.w, TV.h, side), sh = mix(TV.h + .06, TV.w, side); return phone ? [fitted, watchView(sh, sw)] : [fitted, shot(0, TVY, sw / .55, sh * 1.3, .185, .035)]; };
  /* the poster: word, television, word, shelf. Measured in pixels, then the 3D is placed to match */
  let fitted = { x: 0, y: 0, d: 4 };
  const w1 = $(".w1"), w2 = $(".w2"), tag = $(".tag-line"), foot = $(".room-foot"), shade3 = $(".tv-shade"), type = document.createElement("canvas").getContext("2d");
  const fitView = () => {
    const side = W >= 1120 && W / H > 1.2; room.classList.toggle("wide", side); type.font = '900 200px "Hanken Grotesk"'; type.letterSpacing = "-6px"; const m = type.measureText("EDITING"), capR = type.measureText("E").actualBoundingBoxAscent / 200, up = (1 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 200) / 2 + m.fontBoundingBoxAscent / 200;
    const nav = $(".nav").offsetHeight + (phone ? 8 : 14), edge = foot.offsetLeft, tagH = side ? 0 : tag.offsetHeight + 8, low = side ? 26 : foot.offsetHeight + (phone ? 20 : 30), avail = H - nav - low - tagH, HIDE = .3, LOW = .17, k = 2 - HIDE - LOW;
    const cap = Math.min((W - 2 * edge) / (m.width / 200) * capR, H * .185), rows = (ROWS - 1) * STEP + TH, tvH = TV.h + .045, gap = .06;
    const px = Math.min((avail - k * cap) / (rows + gap + tvH), W * (phone ? .92 : .93) / ROW_W), spare = Math.max(0, avail - k * cap - px * (rows + gap + tvH));
    const y0 = nav + spare * .35, tvTop = y0 + cap * (1 - HIDE), tvEnd = tvTop + tvH * px, base2 = tvEnd - LOW * cap + cap, floor = H - low - spare * .25, fs = cap / capR;
    for (const [el, b] of [[w1, y0 + cap], [w2, base2]]) { el.style.fontSize = fs + "px"; el.style.top = b - up * fs + "px"; }
    tag.style.top = side ? "" : base2 + 8 + "px"; TVY = (floor - (tvTop + TV.h * px / 2)) / px; shade3.style.cssText = `top:${tvTop - .1 * px}px;height:${(tvH + .2) * px}px;width:${1.12 * px}px`;
    fitted = { x: 0, y: (floor - H / 2) / px, d: H / px / 2 / tan }; lamp.position.set(-1.1, TVY + 1.15, 1.7); lamp.target.position.set(0, TVY - .3, 0);
  };
  const aim = new T.Vector3();
  const place = () => { const [a, b] = shots(), x = mix(a.x, b.x, view), y = mix(a.y, b.y, view), d = mix(a.d, b.d, view), k = calm ? 0 : mix(1, .35, view); cam.position.set(x + ptr.sx * .16 * k, y + .03 - ptr.sy * .07 * k, d + .15); aim.set(x + ptr.sx * .02 * k, y, 0); cam.lookAt(aim); };
  const resize = () => { const r = canvas.parentElement.getBoundingClientRect(); W = r.width; H = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.6 : 1.75)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); fitView(); };
  new ResizeObserver(resize).observe(canvas.parentElement); resize();

  /* ---------- the deck: insert, play, eject ---------- */
  let keys = false; addEventListener("keydown", () => { keys = true; }, true); addEventListener("pointerdown", () => { keys = false; }, true); // focus only follows people who use the keyboard
  let state = "idle", now = null, busy = false, next = null;
  const flatQ = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)));
  const mouth = d => new T.Vector3(SLOT.x, TVY + SLOT.y, TVZ + FACE + d);
  function flight(it) { // four stops: inside the box, above it, in front of the slot, swallowed
    it.g.updateMatrixWorld(true); const q0 = it.g.getWorldQuaternion(new T.Quaternion()), p0 = it.g.localToWorld(new T.Vector3(0, B.h / 2, 0)), p1 = it.g.localToWorld(new T.Vector3(0, B.h * 1.6, .02)), p2 = mouth(C.w / 2 + .05), p3 = mouth(-C.w / 2 - .02);
    const c1 = p1.clone().add(new T.Vector3(0, .16, .22)), c2 = p2.clone().add(new T.Vector3(phone ? .1 : -.12, .12, .32)), curve = new T.CubicBezierCurve3(p1, c1, c2, p2);
    return { up: t => { it.tape.scale.setScalar(S); it.tape.position.lerpVectors(p0, p1, t); it.tape.quaternion.copy(q0); }, fly: t => { it.tape.scale.setScalar(mix(S, 1, t)); curve.getPoint(t, it.tape.position); it.tape.quaternion.slerpQuaternions(q0, flatQ, ease.io(clamp(t * 1.15))); if (!calm) it.tape.rotateY(Math.sin(t * Math.PI) * .5); }, push: t => { it.tape.position.lerpVectors(p2, p3, t); it.tape.quaternion.copy(flatQ); flap.rotation.x = clamp(t * 3) * 1.35; } };
  }
  const turn = async on => { const from = body.userData.side || 0; if (from === +on) return; if (calm) { set(+on); return; } let flipped = false; await tween(900, t => { const s = mix(from, +on, t); set(s, Math.sin(t * Math.PI) * .1); if (!flipped && t > .5) { flipped = true; U.side.value = +on; } }); thunk(70, .25, .2, .3); await tween(260, t => { body.rotation.z = (body.userData.side ? -Math.PI / 2 : 0) + Math.sin(t * Math.PI * 2) * .012 * (1 - t); }, ease.out);
    function set(s, lift = 0) { body.userData.side = s; body.rotation.z = -s * Math.PI / 2; body.userData.lift = lift; if (calm) U.side.value = on ? 1 : 0; } };
  const deckText = () => { if (state === "play") { const t = main.v.currentTime || 0, s = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`; setLcd(main.v.paused ? "PAUSE" : "▶ " + s); setOsd(t < 3.2 || main.v.paused ? (main.v.paused ? "PAUSE" : "PLAY ►") : "", t < 3.2 || main.v.paused ? "SP " + s : "", "", "", now.p.tall); } };

  async function insert(it) {
    if (busy || !it) return; if (now) { if (now === it) return; next = it; return eject(); }
    busy = true; now = it; state = "load"; pick(it, true); room.dataset.state = "load"; html.classList.add("room-busy");
    main.v.src = phone || lean || innerWidth < 1000 ? it.p.small : it.p.tall ? it.p.full : it.p.small; main.v.muted = room.classList.contains("is-muted"); const unlocked = main.v.play().then(() => { main.v.pause(); main.v.currentTime = 0; }).catch(() => {}); // the click unlocks sound
    idle.v.pause(); shown = ""; dials.forEach((k, i) => { const a = k.rotation.z; tween(500, t => { k.rotation.z = a - t * (i ? .52 : 1.05); }, ease.back); }); const f = flight(it); it.tape.visible = true; f.up(0); setLcd("LOAD"); setOsd();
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
  let sp = 0, goalP = 0, frozen = false, loadK = 0, lastPtr = -1e5; const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, out = t => 1 - Math.pow(1 - clamp(t), 3), inn = t => Math.pow(clamp(t), 2.2);
  const say = $("#pick"), card = $("#case"); let lit = null, wait = 0;
  function pick(it, hold) {
    if (lit === it && !hold) return; lit = it; items.forEach(o => { o.want = o === it ? 1 : 0; o.button?.classList.toggle("on", o === it); }); canvas.style.cursor = it && state === "idle" ? "pointer" : "";
    if (it) { say.innerHTML = ""; const b = document.createElement("b"), s = document.createElement("span"); b.textContent = it.p.title; s.textContent = `${it.p.cat}, ${it.p.time}`; say.append(b, s); $("[data-case=title]", card).textContent = it.p.title; $("[data-case=category]", card).textContent = it.p.cat; $("[data-case=description]", card).textContent = it.p.desc; $("[data-case=note]", card).textContent = it.p.note; const o = $("[data-case=order]", card), mail = window.SITE?.email; if (mail) o.href = `mailto:${mail}?subject=${encodeURIComponent(`I want a video like "${it.p.title}"`)}`; }
    else say.innerHTML = say.dataset.idle;
    clearTimeout(wait); if (state === "idle" && !busy) wait = setTimeout(() => channel(it ? it.p.peek : reelSrc), it ? 160 : 700);
  }
  say.dataset.idle = say.innerHTML;
  const ray = new T.Raycaster(), v2 = new T.Vector2(); const under = e => { const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, cam); const k = ray.intersectObjects(items.map(i => i.sleeve))[0]; return k ? items[k.object.userData.i] : null; };
  room.addEventListener("pointermove", e => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; lastPtr = performance.now(); if (state === "idle" && sp > .97 && e.pointerType === "mouse" && e.target === canvas) pick(under(e)); });
  canvas.addEventListener("click", e => { if (state === "play") { toggle(); return; } if (state !== "idle" || sp < .97) return; const it = under(e); if (it) insert(it); });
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
  window.Room = { play(id) { const it = items.find(i => i.p.id === id); if (!it) return; const go = () => sp > .985 ? insert(it) : setTimeout(go, 60); $("#tv").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); go(); }, get state() { return state; }, get sp() { return sp; }, jump(v) { sp = goalP = v; frozen = true; }, debug: { U, cam, items, body, main: main.v, get view() { return view; } } };

  /* ---------- loop, only while visible ---------- */
  let sway = 0, lampK = 0, raf = 0, visible = true, t0 = performance.now(), tick = 0; const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); probe.canvas.width = probe.canvas.height = 4; const tint = new T.Color(LOOK.glow), goal = new T.Color(LOOK.glow);
  function frame(ms) {
    raf = visible ? requestAnimationFrame(frame) : 0; const t = (ms - t0) / 1000; stageStep(t); tweens.forEach(f => f(ms)); U.time.value = calm ? 0 : t % 1000; ptr.sx += (ptr.x - ptr.sx) * .05; ptr.sy += (ptr.y - ptr.sy) * .05;
    const many = lit && state === "idle";
    items.forEach((it, i) => { it.hover += (it.want - it.hover) * .14; const s = it.home, k = it.hover, off = now === it && state !== "idle" ? 0 : 1, push = many && lit !== it ? Math.sign(i - lit.i) * .022 : 0; it.x += (push - it.x) * .12; const float = calm ? 0 : Math.sin(t * .95 + i * 1.7) * (phone ? .006 : .011), en = out((sp - .72 - i * .016) / .17);
      const still = now === it && state !== "idle" ? 0 : 1 - k * .7; it.g.visible = en > .001; it.g.position.set(s.x + it.x, s.y + k * .035 * off + float * still - (1 - en) * 1.15, s.z + k * .14 + (1 - en) * .5); it.g.rotation.set(-.03 - k * .06 + Math.sin(t * .7 + i) * .035 * still * (calm ? 0 : 1), s.r * (1 - k) + Math.sin(t * .55 + i * 2.1) * .09 * still * (calm ? 0 : 1) - (phone ? 0 : ptr.sx * .1 * k) + (1 - en) * 3.4, (s.t + Math.sin(t * .8 + i * 1.3) * .02 * (calm ? 0 : 1)) * still); });
    if (!calm) { for (let i = 0; i < N; i++) { const a = ds[i]; dp[i * 3] = a[0] + Math.sin(t * .3 + a[3]) * .08; dp[i * 3 + 1] = (a[1] - t * .012 + 20) % 1.1; dp[i * 3 + 2] = a[2] + Math.cos(t * .25 + a[3]) * .06; } dg.attributes.position.needsUpdate = true; }
    if (tick++ % 8 === 0) { if (U.on.value < .5) goal.set("#000"); else if (U.noise.value > .5) goal.set("#8fa0c8"); else if (U.blue.value > .5) goal.set(LOOK.glow); else { const v = U.mixB.value ? main.v : idle.v; if (v.readyState >= 2) { probe.drawImage(v, 0, 0, 4, 4); try { const d = probe.getImageData(0, 0, 4, 4).data; let r = 0, g = 0, b = 0; for (let i = 0; i < 64; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } goal.setRGB(r / 4080, g / 4080, b / 4080, T.SRGBColorSpace); } catch {} } } deckText(); }
    tint.lerp(goal, .12); const lum = Math.max(tint.r, tint.g, tint.b); glow.color.copy(tint).multiplyScalar(1 / Math.max(lum, .02)); glow.intensity = Math.pow(lum, .6) * 1.5; glow.position.set(0, TVY, .45);
    { const f = (1 - (body.userData.side || 0)) * (1 - .72 * view); aerial.visible = f > .02; aerial.scale.setScalar(Math.max(.001, f)); }
    // it floats while it waits, and holds still while a tape goes in or out
    sway += ((calm ? 0 : state === "idle" && !busy ? 1 : state === "play" ? .45 : 0) - sway) * .07; const lean3 = state === "idle" ? 1 : .35;
    body.position.set(0, TVY + (body.userData.lift || 0) + Math.sin(t * 1.15) * .013 * sway, TVZ); body.rotation.y = (ptr.sx * .2 * lean3 + Math.sin(t * .62) * .06) * sway; body.rotation.x = (ptr.sy * .1 * lean3 + Math.sin(t * .85 + 1) * .022) * sway;
    enter();
    lamp.intensity = 30 * lampK * smooth((sp - .3) / .3) * (1 - view * .55); place(); cam.updateMatrixWorld(); M.pv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); renderer.render(scene, cam);
  }
  const live = () => { const should = seenRoom && !document.hidden && !$("#viewer").open; if (should && !visible) { visible = true; if (state === "idle" && idle.v.src) idle.v.play().catch(() => {}); raf = requestAnimationFrame(frame); } else if (!should && visible) { visible = false; idle.v.pause(); if (state === "play") main.v.pause(); } };
  let seenRoom = true; new IntersectionObserver(([e]) => { seenRoom = e.isIntersecting; live(); }, { threshold: .02 }).observe(room); document.addEventListener("visibilitychange", live); new MutationObserver(live).observe($("#viewer"), { attributes: true, attributeFilter: ["open"] });

  /* ---------- the opening, driven by scroll ----------
     0 the portrait, made of video frames   .05 it breaks   .35 the TV arrives spinning   .7 the frames have landed   .8 it turns on   1 pick a tape */
  const ink = trail(), pieces = mosaic(me, bits, { cols: phone ? 42 : 50, tv: TV, trail: ink.tex, tint: { red: [.72, .035, .065], dark: [.09, .075, .08] } }), M = pieces.U, title = letters(ink.tex, phone), built = buildable(body), dark = eclipse(); scene.add(dark.mesh, pieces.flat, pieces.mesh, title.A, title.B);
  const cover = $(".cover"), words = $(".room-words"), roomFoot = $(".room-foot"), coverFoot = $(".cover-foot"), line = $(".pieces");
  const FACE_AT = { x: .42, y: .72 }, PZ = .3; let hP = 1, headX = 0, topP = 0;
  function dress() { // sizes of the first screen, in pixels, then in the units of the scene
    const nav = $(".nav").offsetHeight, edge = foot.offsetLeft;
    hP = phone ? Math.min(H * .98, W * 1.95) : Math.min(H * 1.36, W * .92); topP = phone ? Math.max(nav + 70, H * .235) : Math.max(nav * .62, H * .075); const wpp = 2 * (fitted.d + .15 - PZ) * tan / H; headX = (.5 - FACE_AT.x) * hP * pieces.ratio;
    M.K.value = hP * wpp; M.O.value.set(headX * wpp, fitted.y + (H / 2 - topP - hP) * wpp, PZ);
    type.letterSpacing = "0px"; type.font = '200px "League Gothic"'; const wd = s => type.measureText(s).width / 200, cap = type.measureText("P").actualBoundingBoxAscent / 200; let a, b;
    if (phone) { const fa = (W - 2 * edge) / wd("PORT"), fb = (W - 2 * edge) / wd("FOLIO"), top = nav + 4, base = topP + hP * .13; a = { x: edge, base, fs: fa, sy: (base - top) / (fa * cap), cap: fa * cap }; b = { x: edge, base: H - 112, fs: fb, sy: Math.min(1.3, H * .2 / (fb * cap)), cap: fb * cap }; }
    else { const head = hP * .335, side = (W - head) / 2 - edge, fs = side / wd("FOLIO") * 1.05, sy = Math.min(1.9, H * .5 / (fs * cap)), base = H * .43 + fs * cap * sy / 2; a = { x: edge + (side - wd("PORT") * fs) * .5, base, fs, sy, cap: fs * cap }; b = { x: W - edge - wd("FOLIO") * fs, base, fs, sy, cap: fs * cap }; }
    title.layout(W, H, Math.min(devicePixelRatio, 1.5), a, b);
    dark.U.res.value.set(W, H); dark.U.at.value.set(W / 2, topP + hP * .24);
  }
  room.classList.toggle("tall", phone);
  const readScroll = () => { if (!frozen) goalP = clamp(-stage.getBoundingClientRect().top / Math.max(1, stage.offsetHeight - innerHeight)); };
  addEventListener("scroll", readScroll, { passive: true }); addEventListener("resize", readScroll); new ResizeObserver(() => dress()).observe(room); dress(); readScroll(); sp = goalP;
  let lastT = 0, powered = false;
  function stageStep(t) {
    const dt = Math.min(.05, Math.max(0, t - lastT)); lastT = t; const to = state !== "idle" || busy ? 1 : goalP; sp += (to - sp) * (calm || frozen ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(to - sp) < .0004) sp = to;
    const brk = clamp((sp - .09) / .68), front = sp < .4; M.time.value = title.U.time.value = calm ? 0 : t; M.load.value = clamp(loadK / .62); M.form.value = 1 - clamp((loadK - .62) / .38); M.cub.value = clamp((sp - .012) / .08); M.brk.value = brk; built.built.value = brk >= 1 ? 2 : (brk - .5) / .45;
    pieces.mesh.visible = brk < 1; pieces.flat.visible = brk < .12; title.A.visible = title.B.visible = front; title.U.intro.value = clamp(loadK * 1.15); title.U.out.value = clamp((sp - .03) / .27);
    // the pointer opens the portrait and melts the letters; when nobody is pointing, a slow hand does it from time to time
    if (front && !calm) { const quiet = performance.now() - lastPtr, own = quiet < 260, ghost = quiet > 2400 && loadK >= 1 && t % 6.4 < 3.3 && sp < .02, gx = .5 + (headX * -.0 + Math.cos(t * 1.9) * hP * .15) / W, gy = 1 - (topP + hP * .25 + Math.sin(t * 2.75) * hP * .13) / H; ink.step(Math.max(dt, .008), own ? (ptr.x + 1) / 2 : gx, own ? 1 - (ptr.y + 1) / 2 * innerHeight / H : gy, own || ghost, W / H); }
    // the black circle that eats the red
    const c = clamp((sp - .05) / .3); dark.U.rad.value = (.05 + c * c * 1.05) * Math.hypot(W, H); dark.U.fade.value = 1 - smooth((sp - .36) / .1); dark.mesh.visible = c > 0 && sp < .46; cover.style.visibility = sp > .4 ? "hidden" : ""; cover.classList.toggle("gone", c >= 1); html.classList.toggle("on-cover", c < (phone ? .55 : .5) && stage.getBoundingClientRect().bottom > 80);
    coverFoot.style.opacity = 1 - clamp(sp / .07); coverFoot.style.visibility = sp > .07 ? "hidden" : ""; const l = smooth((sp - .2) / .08) * (1 - smooth((sp - .5) / .07)); line.style.opacity = l; line.style.transform = `translateY(${(1 - smooth((sp - .2) / .12)) * 2.5 - smooth((sp - .5) / .1) * 2.5}rem)`; line.style.visibility = l > .005 ? "visible" : "hidden";
    if (state === "idle" && !busy) { const e = out((sp - .76) / .2), f = smooth((sp - .88) / .1); room.style.setProperty("--e", 1 - e); words.style.opacity = clamp(e * 1.6); roomFoot.style.opacity = f; roomFoot.style.visibility = f > .02 ? "visible" : "hidden"; } else { words.style.opacity = roomFoot.style.opacity = roomFoot.style.visibility = ""; }
    dust.material.opacity = .5 * smooth((sp - .4) / .3);
    if (sp > .82 && !powered) { powered = true; power(true); } else if (sp < .78 && powered) { powered = false; power(false); }
  }
  let turnNo = 0;
  async function power(on) { const me = ++turnNo; if (!on) { pick(null); idle.v.pause(); shown = ""; clearTimeout(wait); await tween(260, t => { U.on.value = 1 - t; }); return; } U.blue.value = 1; U.noise.value = 1; setOsd("CH 03"); await tween(420, t => { if (me === turnNo) U.on.value = t; }, ease.out); if (me !== turnNo) return; await tween(500, t => { if (me === turnNo) U.noise.value = 1 - t; }); if (me !== turnNo) return; channel(reelSrc); await pause(1500); if (me === turnNo && state === "idle") setOsd(); if (lean) { U.blue.value = 1; setOsd("", "", "PICK A TAPE"); } }
  function enter() { // the set is not there until its pieces land: it turns slowly and grows while the cubes build it
    const k = clamp((sp - .42) / .37), back = 1 - smooth(k), idling = state === "idle" && !busy; body.visible = built.built.value > 0;
    if (idling) { body.rotation.z = -back * .16; body.rotation.y += -back * 1.15; body.rotation.x += back * .3; body.position.y += back * .02; } body.scale.setScalar(idling ? 1 - back * .2 : 1);
    body.updateMatrixWorld(true); M.tv.value.copy(body.matrixWorld); built.unTv.value.copy(body.matrixWorld).invert();
  }

  /* ---------- first seconds: the frames gather into the portrait ---------- */
  setLcd("12:00"); room.dataset.state = "idle";
  { // draw everything once behind the loading text, so the TV and the tapes never stall the first scroll
    const seen = []; scene.traverse(o => { seen.push([o, o.visible, o.frustumCulled]); if (o === body || o === pieces.mesh || o === pieces.flat || o === title.A || o === dark.mesh || o === title.B || items.some(i => i.g === o)) o.visible = true; o.frustumCulled = false; }); lamp.intensity = 30; place(); renderer.render(scene, cam); seen.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
  }
  room.classList.add("ready"); raf = requestAnimationFrame(frame);
  lampK = 1; setOsd("CH 03", "", "", ""); tween(2900, t => { loadK = t; }, t => t);
}

start().catch(err => { console.warn("3D room unavailable, showing the list instead:", err); html.classList.add("no-room"); });
