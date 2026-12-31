/* The stage: a big, thin television in front of the headline. Its menu is real HTML pinned to the glass.
   Pick a cover, it breaks into little squares of video that fly into the screen and build the film; the set turns by itself to fit it.
   Projects are read from the <article data-project> list in index.html; only cover art lives here. */
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mosaic, letters, trail, buildable, eclipse } from "./mosaic.js?v=5";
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
  elbow: { bg: "#1230f0", spine: "#ffc60a", spineInk: "#050a40", draw(x, w, h, im) { fill(x, im, 0, 0, w, h); } },
  "talking-head": { bg: "#14100d", spine: "#ff9d12", spineInk: "#1a0f02", draw(x, w, h, im) {
    fill(x, im, 0, 0, w, h); shade(x, w, h, "rgba(10,7,5,.94)", .48); x.textAlign = "left"; x.fillStyle = "#f6eee2"; x.font = `800 ${w * .27}px "Hanken Grotesk"`; x.fillText("One", w * .06, h * .775); const g = x.createLinearGradient(0, h * .78, 0, h * .93); g.addColorStop(0, "#ffdb57"); g.addColorStop(1, "#ff8f14"); x.fillStyle = g; x.fillText("Watch", w * .055, h * .92); } },
  millionaire: { bg: "#0b0703", spine: "#c9962f", spineInk: "#1a1004", draw(x, w, h, im) {
    x.fillStyle = "#080502"; x.fillRect(0, 0, w, h); const H = w * im.height / im.width; x.drawImage(im, 0, 0, w, H); const g = x.createLinearGradient(0, h * .6, 0, h * .735); g.addColorStop(0, "rgba(8,5,2,0)"); g.addColorStop(1, "#080502"); x.fillStyle = g; x.fillRect(0, h * .6, w, h * .4);
    const k = x.createLinearGradient(0, h * .66, 0, h * .95); k.addColorStop(0, "#ffe9ae"); k.addColorStop(.5, "#d9a441"); k.addColorStop(1, "#f6d98c"); x.fillStyle = k; x.textAlign = "center"; x.font = `600 ${w * .155}px "Playfair Display"`; x.fillText("Millionaire", w / 2, h * .84); x.font = `500 ${w * .115}px "Playfair Display"`; x.fillText("fast track", w / 2, h * .925); } },
  vante: { bg: "#0a1022", spine: "#0f1d46", spineInk: "#e9d9b0", draw(x, w, h, im) {
    x.fillStyle = "#070b16"; x.fillRect(0, 0, w, h); const s = w * 1.42; x.drawImage(im, w * .5 - s * .46, h * .3 - s * .44, s, s);
    const g = x.createLinearGradient(0, h * .5, 0, h * .75); g.addColorStop(0, "rgba(7,11,22,0)"); g.addColorStop(1, "#070b16"); x.fillStyle = g; x.fillRect(0, h * .5, w, h * .5);
    x.fillStyle = "#f1e6cc"; x.textAlign = "center"; x.font = `500 ${w * .17}px "Hanken Grotesk"`; spaced(x, "VANTÉ", w / 2, h * .85, w * .05); x.font = `400 ${w * .062}px "Hanken Grotesk"`; x.fillText("The commercial", w / 2, h * .92); } },
  storytelling: { bg: "#151614", spine: "#dd9c10", spineInk: "#17120a", draw(x, w, h, im) { fill(x, im, 0, 0, w, h); } },
};
const fill = (x, im, a, b, w, h) => { const k = Math.max(w / im.width, h / im.height), W = im.width * k, H = im.height * k; x.drawImage(im, a + (w - W) / 2, b + (h - H) / 2, W, H); };
const shade = (x, w, h, c, from) => { const g = x.createLinearGradient(0, h * from, 0, h); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, h * from, w, h); };
const spaced = (x, s, cx, y, gap) => { const ws = [...s].map(c => x.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (s.length - 1); let p = cx - tot / 2; const al = x.textAlign; x.textAlign = "left"; [...s].forEach((c, i) => { x.fillText(c, p, y); p += ws[i] + gap; }); x.textAlign = al; };
const projects = $$("[data-project]").map(el => { const f = $(".frame", el), im = $("img", f); return { id: el.id, el, title: $("[data-title]", el).dataset.title, short: $("[data-title]", el).dataset.short || $("[data-title]", el).dataset.title, cat: $(".category", el).textContent, desc: $(".description", el).textContent, note: $(".note", el).textContent, time: $("time", el).textContent, tags: (el.dataset.tags || "").split(" "), full: f.getAttribute("href"), small: f.dataset.small, peek: $("video", f).dataset.preview, still: im.getAttribute("srcset")?.split(" ")[0] || im.getAttribute("src"), tall: el.dataset.ratio === "portrait" }; });

async function start() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const upright = matchMedia("(max-width:760px),(max-aspect-ratio:19/20)"), phone = upright.matches; upright.addEventListener("change", () => location.reload()); // the set is built for one of the two shapes
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 30), tan = Math.tan(14 * Math.PI / 180);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .7;
  const key = new T.DirectionalLight("#ffe2d2", 1.6); key.position.set(-1.4, 2, 2.4); scene.add(key);
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const [me, bits, ...arts] = await Promise.all([img("images/tauan.webp?v=4"), img("images/tiles.webp?v=2"), ...projects.map(p => img(`images/tapes/${p.id}.webp?v=3`)),
    ...['100px "Six Caps"', '100px "Instrument Serif"', '600 60px "Playfair Display"', '700 60px "Caveat"', '800 60px "Hanken Grotesk"', '900 60px "Hanken Grotesk"', '100px "League Gothic"'].map(f => document.fonts.load(f, "AÉ"))]);
  const raw = im => { const t = im instanceof HTMLCanvasElement ? new T.CanvasTexture(im) : new T.Texture(im); t.colorSpace = T.NoColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };

  /* ---------- television: a thin metal frame, black edge, flat 16:9 glass ---------- */
  const G = { w: 1.6, h: .9 }, TV = { w: 1.632, h: .932, d: .036 }, body = new T.Group(); scene.add(body);
  { const m = new T.Mesh(new RoundedBoxGeometry(TV.w, TV.h, TV.d, 5, .014), new T.MeshStandardMaterial({ color: "#cfc8c5", metalness: .7, roughness: .34, emissive: "#4a4442" })); body.add(m);
    const b = new T.Mesh(new T.PlaneGeometry(TV.w - .014, TV.h - .014), new T.MeshBasicMaterial({ color: "#040303" })); b.position.z = TV.d / 2 + .0008; body.add(b); }
  const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const FIT = `vec2 fit(vec2 q,float v,float s,float cover){vec2 k=vec2(1.);bool wide=v>s;if(cover>.5)wide=!wide;if(wide)k.y=v/s;else k.x=s/v;return (q-.5)*k+.5;}
    float rnd(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
  const U = { a: { value: blank }, b: { value: blank }, aspA: { value: 1.78 }, aspB: { value: 1.78 }, k: { value: 0 }, on: { value: 0 }, lit: { value: 1 }, side: { value: +phone }, asp: { value: 1.78 }, low: { value: 0 }, film: { value: 0 } };
  const screen = new T.Mesh(new T.PlaneGeometry(G.w, G.h), new T.ShaderMaterial({ uniforms: U, toneMapped: false, fog: false, vertexShader: "varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}",
    // the picture changes square by square; low = the part of an upright menu that stays black under the picture
    fragmentShader: `varying vec2 u;varying vec3 n,e;uniform sampler2D a,b;uniform float aspA,aspB,k,on,lit,side,asp,low,film;${FIT}
      vec3 tap(sampler2D t,vec2 q,float v,float s){q=fit(q,v,s,1.-film);vec2 i=step(vec2(0.),q)*step(q,vec2(1.));return texture2D(t,q).rgb*i.x*i.y;}
      void main(){vec2 q=side>.5?vec2(u.y,1.-u.x):u;vec2 p=vec2(q.x,(q.y-low)/(1.-low));float s=asp/(1.-low);
        vec2 g=side>.5?vec2(9.,16.):vec2(16.,9.);vec2 c=floor(q*g);float w=rnd(c)*.45+(c.x/g.x+1.-c.y/g.y)*.13,m=clamp((k-w)/.28,0.,1.);
        vec3 col=tap(a,p,aspA,s);if(m>0.)col=mix(col,tap(b,(p-.5)*mix(.8,1.,m)+.5,aspB,s),m)+.22*sin(m*3.14159);
        col*=step(0.,p.y)*lit*on;float r=smoothstep(.55,1.15,u.x*.55+u.y)*.035;gl_FragColor=vec4(col+r*vec3(1.,.95,.95),1.);}` }));
  screen.position.z = TV.d / 2 + .0022; body.add(screen);

  /* ---------- the flight: a cover cut in 32 x 18 squares that become the picture ---------- */
  const NX = phone ? 24 : 32, NY = phone ? 14 : 18, F = { k: { value: 0 }, pop: { value: 0 }, tv: { value: new T.Matrix4() }, from: { value: new T.Vector3() }, size: { value: new T.Vector2(.2, .28) }, side: { value: 0 }, asp: { value: 1.78 }, aspV: { value: 1.78 }, cover: { value: blank }, vid: { value: blank }, dim: { value: 1 } };
  const swarm = (() => { const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), n = NX * NY, id = new Float32Array(n * 2), r = new Float32Array(n * 4); for (let i = 0; i < n; i++) { id.set([i % NX, Math.floor(i / NX)], i * 2); r.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); } g.instanceCount = n; g.setAttribute("id", new T.InstancedBufferAttribute(id, 2)); g.setAttribute("r", new T.InstancedBufferAttribute(r, 4));
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: F, side: T.DoubleSide, toneMapped: false, fog: false,
      vertexShader: `attribute vec2 id;attribute vec4 r;uniform float k,pop,side;uniform mat4 tv;uniform vec3 from;uniform vec2 size;varying vec2 v;varying float ve,vl;
        const vec2 N=vec2(${NX}.,${NY}.);vec2 turn(vec2 g){return side>.5?vec2(g.y,1.-g.x):g;}
        mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
        void main(){vec2 g=(id+.5)/N,c=(id+uv)/N,q=turn(g);v=turn(c);
          float at=r.x*.34+(1.-q.y)*.08,e=clamp((k-at)/.56,0.,1.);e=e*e*(3.-2.*e);e=mix(e,1.-pow(1.-e,2.4),.6);float arc=sin(e*3.14159);
          vec3 p0=from+vec3((q-.5)*size*(1.+pop*.45),pop*.16),p1=(tv*vec4((g-.5)*vec2(${G.w},${G.h}),${(TV.d / 2 + .0045).toFixed(4)},1.)).xyz,p=mix(p0,p1,e);
          p+=arc*vec3((r.y-.5)*1.3,(r.z-.35)*.75,r.w*r.w*1.25+.06);
          vec3 o0=vec3((turn(c)-q)*size*(1.+pop*.45),0.),o1=mat3(tv)*vec3((c-g)*vec2(${G.w},${G.h})*1.004,0.),o=mix(o0,o1,e);mat3 M=rot((r.wzy-.5)*arc*vec3(5.,6.,3.));
          o=M*o*(1.+arc*r.w*.5);vl=abs((M*vec3(0.,0.,1.)).z);ve=e;gl_Position=projectionMatrix*viewMatrix*vec4(p+o,1.);}`,
      fragmentShader: `uniform sampler2D cover,vid;uniform float asp,aspV,dim;varying vec2 v;varying float ve,vl;${FIT}
        void main(){vec3 c=mix(texture2D(cover,v).rgb,texture2D(vid,fit(v,aspV,asp,1.)).rgb*dim,smoothstep(.06,.4,ve));gl_FragColor=vec4(c*(.45+.55*vl)+.12*(1.-vl),1.);}` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 8; scene.add(m); return m; })();

  /* ---------- video ---------- */
  const film = (loop, muted) => { const v = document.createElement("video"); v.playsInline = true; v.muted = muted; v.loop = loop; v.preload = "auto"; v.setAttribute("playsinline", ""); const t = new T.VideoTexture(v); t.colorSpace = T.NoColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return { v, t }; };
  const idle = film(true, true), main = film(false, false), ratio = v => v.videoWidth / v.videoHeight || 1.78;

  /* ---------- small tween engine ---------- */
  const tweens = new Set(), flat = t => t;
  const tween = (ms, f, e = ease.io) => new Promise(ok => { if (calm) ms = 1; const t0 = performance.now(), tw = now => { const t = clamp((now - t0) / ms); f(e(t)); if (t >= 1) { tweens.delete(tw); ok(); } }; tweens.add(tw); });
  const pause = ms => new Promise(ok => setTimeout(ok, calm ? 0 : ms));

  /* ---------- a soft rush of air for the squares, only after a click ---------- */
  let ac; const whoosh = (d = 1.1, up = true, v = .1) => { try { ac ||= new AudioContext(); ac.resume(); const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), D = b.getChannelData(0); for (let i = 0; i < D.length; i++) D[i] = Math.random() * 2 - 1; n.buffer = b; const q = ac.createBiquadFilter(), g = ac.createGain(); q.type = "bandpass"; q.Q.value = 1.1; q.frequency.setValueAtTime(up ? 260 : 1900, t); q.frequency.exponentialRampToValueAtTime(up ? 2300 : 240, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .55); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(q).connect(g).connect(ac.destination); n.start(t); } catch {} };

  /* ---------- the menu on the glass ---------- */
  const ui = $(".tvui"), row = $(".tvui-row"), chips = $$(".tvui-tabs button"), playNow = $(".tvui-play"), E = n => $(`[data-ui=${n}]`, ui);
  const items = projects.map((p, i) => { const c = document.createElement("canvas"); c.width = 432; c.height = 600; const x = c.getContext("2d"); (ART[p.id]?.draw || ((x, w, h, im) => fill(x, im, 0, 0, w, h)))(x, 432, 600, arts[i]);
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Play ${p.title}, ${p.cat}, ${p.time}`); b.style.setProperty("--i", i); b.append(c); row.append(b); return { p, i, button: b, tex: raw(c), poster: null }; });
  const poster = it => it.poster ||= img(it.p.still).then(im => ({ t: raw(im), r: im.width / im.height, el: im }));

  /* ---------- layout: everything in pixels, then the 3D is placed to match ---------- */
  let W = 1, H = 1, P = 500, D = 4; const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  const h1 = $(".room h1 .big"), foot = $(".room-foot"), ambi = $(".ambi"), nav = $(".nav"), deck = $(".deck"), card = $("#case"), type = document.createElement("canvas").getContext("2d");
  let home = { cx: 0, cy: 0, long: 1, short: 1, side: +phone }; const pose = { ...home };
  const fitMenu = () => {
    const top = nav.offsetHeight + (phone ? 6 : 10), edge = foot.offsetLeft; type.letterSpacing = "-9px"; type.font = '900 200px "Hanken Grotesk"'; const m = type.measureText("VIDEO EDITING"), capR = type.measureText("E").actualBoundingBoxAscent / 200;
    const fs = Math.min((W - 2 * edge) / (m.width / 200), H * .2 / capR), cap = fs * capR; h1.style.fontSize = fs + "px"; h1.style.top = top - (1 - capR) / 2 * fs + "px"; // line-height 1 and capitals only: centre the capitals
    const y0 = top + cap * (phone ? 1 : .66) + (phone ? 10 : 0), y1 = H - foot.offsetHeight - (phone ? 26 : 40);
    if (phone) { const h = y1 - y0, w = Math.min(W - 16, h * .8); home = { cx: W / 2, cy: (y0 + y1) / 2, long: h, short: w, side: 1 }; }
    else { const w = Math.min((y1 - y0) * 16 / 9, W * .74), h = w * 9 / 16; home = { cx: W / 2, cy: y0 + h / 2 + Math.max(0, y1 - y0 - h) * .4, long: w, short: h, side: 0 }; }
    P = home.long / G.w; D = H / P / 2 / tan; const w = phone ? home.short : home.long, h = phone ? home.long : home.short; ui.style.width = w + "px"; ui.style.height = h + "px";
  };
  const playPose = it => {
    const top = nav.offsetHeight + (phone ? 6 : 8), dh = deck.offsetHeight; let r;
    if (it.p.tall) { const h = H - top - dh - (phone ? 38 + $(".case", room).offsetHeight : 34), s = Math.min(h * 9 / 16, W - 20); r = { cx: W / 2, cy: top + h / 2, long: s * 16 / 9, short: s, side: 1 }; }
    else if (phone) { const w = W - 12, h = w * 9 / 16, free = H - top - dh - card.offsetHeight - 40; r = { cx: W / 2, cy: top + Math.max(h, free) / 2, long: w, short: h, side: 0 }; }
    else { const w = Math.min(W - 48, (H - top - 22) * 16 / 9); r = { cx: W / 2, cy: top + (H - top - 14) / 2, long: w, short: w * 9 / 16, side: 0 }; }
    const w = r.side ? r.short : r.long, h = r.side ? r.long : r.short; for (const [k, v] of [["--tl", r.cx - w / 2], ["--tt", r.cy - h / 2], ["--tw", w], ["--th", h]]) room.style.setProperty(k, v + "px"); return r;
  };
  const go = (to, ms) => { const a = { ...pose }; return tween(ms, t => { for (const k in to) pose[k] = mix(a[k], to[k], t); const m = to.side === a.side ? to.side : t > .5 ? to.side : a.side; U.side.value = m; }); };
  const resize = () => { const r = canvas.parentElement.getBoundingClientRect(); W = r.width; H = r.height; renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 2 : 1.75)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); fitMenu(); if (!busy) Object.assign(pose, state === "play" ? playPose(now) : home); };

  /* where a cover sits on the wall of pixels, measured on the menu at rest */
  const spot = el => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2, e = el; while (e && e !== ui) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } const w = phone ? home.short : home.long, h = phone ? home.long : home.short; return el.offsetWidth ? { x: home.cx - w / 2 + x, y: home.cy - h / 2 + y, w: el.offsetWidth, h: el.offsetHeight } : { x: W / 2, y: H * .9, w: 80, h: 110 }; };
  const origin = s => { F.from.value.set((s.x - W / 2) / P, (H / 2 - s.y) / P, .03); F.size.value.set(s.w / P, s.h / P); };

  /* ---------- the picture ---------- */
  let keys = false; addEventListener("keydown", () => { keys = true; }, true); addEventListener("pointerdown", () => { keys = false; }, true); // focus only follows people who use the keyboard
  let state = "idle", now = null, busy = false, lit = null, showN = 0, chan = 0, onAir = null, source = null, wait = 0, lastPick = 0;
  const show = async (tex, r, ms = 620) => { const n = ++showN; if (U.k.value > .45) { U.a.value = U.b.value; U.aspA.value = U.aspB.value; } U.b.value = tex; U.aspB.value = r; U.k.value = 0; await tween(ms, t => { if (n === showN) U.k.value = t; }, flat); if (n === showN) { U.a.value = tex; U.aspA.value = r; U.k.value = 0; } };
  const cut = (tex, r) => { ++showN; U.a.value = tex; U.aspA.value = r; U.k.value = 0; };
  async function channel(it) { const n = ++chan; const im = await poster(it).catch(() => null); if (!im || n !== chan) return; onAir = null; source = im.el; const s = show(im.t, im.r); if (lean || calm) return; await s; if (n !== chan) return; idle.v.src = it.p.peek; try { await idle.v.play(); if (n !== chan) return; onAir = it; source = idle.v; show(idle.t, ratio(idle.v), 420); } catch {} }
  function pick(it, fast) {
    lastPick = performance.now(); if (!it || lit === it) return; lit = it; items.forEach(o => o.button.classList.toggle("on", o === it));
    E("title").textContent = it.p.short; E("cat").textContent = `${it.p.cat} · ${it.p.time}`; E("desc").textContent = it.p.desc; playNow.setAttribute("aria-label", `Play ${it.p.title}`); const d = $(".tvui-info"); d.classList.remove("in"); void d.offsetWidth; d.classList.add("in");
    clearTimeout(wait); wait = setTimeout(() => { if (state === "idle" && powered) channel(it); }, fast ? 0 : 140); poster(items[(it.i + 1) % items.length]).catch(() => {});
  }
  const caption = it => { const c = n => $(`[data-case=${n}]`, card); c("title").textContent = phone && it.p.tall ? it.p.short : it.p.title; c("category").textContent = it.p.cat; c("description").textContent = it.p.desc; c("note").textContent = it.p.note; const o = c("order"), mail = window.SITE?.email; if (mail) o.href = `mailto:${mail}?subject=${encodeURIComponent(`I want a video like "${it.p.title}"`)}`; };
  const mode = s => { state = s; room.dataset.state = s; ui.inert = s !== "idle"; html.classList.toggle("room-busy", s === "load" || s === "eject"); };

  async function insert(it, el = it?.button) {
    if (busy || !it || now === it) return; busy = true; room.dataset.played = 1; const again = !!now; clearTimeout(wait); ++chan; let s = spot(it.button); if (again) { const r = el.getBoundingClientRect(), o = room.getBoundingClientRect(); s = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: 58, h: 80 }; }
    now = it; caption(it); room.classList.toggle("up", it.p.tall); pick(it); clearTimeout(wait); mode("load"); const to = playPose(it);
    main.v.pause(); main.v.src = phone || lean || innerWidth < 1000 ? it.p.small : it.p.tall || innerWidth * devicePixelRatio > 1500 ? it.p.full : it.p.small; main.v.muted = room.classList.contains("is-muted");
    const unlocked = main.v.play().then(() => { if (state === "load") { main.v.pause(); main.v.currentTime = 0; } }).catch(() => {}); // the click unlocks sound
    const im = await poster(it).catch(() => null), alive = onAir === it && idle.v.readyState >= 2; if (!alive) idle.v.pause();
    F.vid.value = alive ? idle.t : im?.t || it.tex; F.aspV.value = alive ? ratio(idle.v) : im?.r || .72; F.cover.value = it.tex; F.side.value = to.side; F.asp.value = it.p.tall ? 9 / 16 : 16 / 9; F.k.value = F.pop.value = 0; F.dim.value = 1; origin(s); swarm.visible = true; it.button.classList.add("gone"); source = alive ? idle.v : im?.el || null;
    tween(260, t => { U.lit.value = 1 - t; }, flat); await tween(300, t => { F.pop.value = t; }, ease.back); whoosh(1.5);
    const move = go(to, 1250); await tween(1650, t => { F.k.value = t; glowK = clamp(t * 1.4 - .3); }, flat); await move;
    U.low.value = 0; cut(F.vid.value, F.aspV.value); U.lit.value = 1; swarm.visible = false; it.button.classList.remove("gone"); glowK = 1;
    await unlocked; const slow = setTimeout(() => room.classList.add("waits"), 350); for (let i = 0; main.v.readyState < 2 && !main.v.error && i < 200; i++) await new Promise(ok => setTimeout(ok, 60)); clearTimeout(slow); room.classList.remove("waits");
    main.v.play().catch(() => {}); source = main.v; show(main.t, ratio(main.v), 420).then(() => { U.film.value = 1; idle.v.pause(); }); busy = false; mode("play"); awake(); paintBar(); if (keys) $("[data-deck=play]").focus({ preventScroll: true });
  }
  async function eject() {
    if (busy || !now) return; busy = true; const it = now; main.v.pause(); mode("eject"); F.vid.value = main.v.readyState >= 2 ? main.t : F.vid.value; F.aspV.value = ratio(main.v); F.cover.value = it.tex; F.side.value = +it.p.tall; F.asp.value = it.p.tall ? 9 / 16 : 16 / 9; origin(spot(it.button)); F.k.value = F.pop.value = 1; swarm.visible = true; it.button.classList.add("gone"); U.lit.value = 0; U.film.value = 0; whoosh(1.1, false);
    const move = go(home, 1150); await tween(1200, t => { F.k.value = 1 - t; glowK = 1 - t; }, flat); await tween(180, t => { F.pop.value = 1 - t; }, ease.out); await move; swarm.visible = false; it.button.classList.remove("gone");
    cut(blank, 1.78); U.low.value = LOW; U.lit.value = glowK = 1; now = null; busy = false; mode("idle"); room.classList.remove("up"); lit = null; pick(it, true); main.v.removeAttribute("src"); main.v.load(); if (keys) it.button.focus({ preventScroll: true });
  }
  main.v.addEventListener("ended", () => { if (state === "play") eject(); });

  /* ---------- picking ---------- */
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, out = t => 1 - Math.pow(1 - clamp(t), 3);
  let sp = 0, goalP = 0, frozen = false, loadK = 0, lastPtr = -1e5, glowK = 1; const LOW = phone ? .44 : 0; U.low.value = LOW;
  items.forEach(it => { it.button.addEventListener("click", () => insert(it)); it.button.addEventListener("focus", () => pick(it)); it.button.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") pick(it); }); });
  playNow.addEventListener("click", () => insert(lit));
  chips.forEach(b => b.addEventListener("click", () => { chips.forEach(o => o.setAttribute("aria-pressed", o === b)); const tag = b.dataset.tag; let first = null; items.forEach(it => { const yes = !tag || it.p.tags.includes(tag); it.button.hidden = !yes; if (yes) first ||= it; }); row.classList.remove("in"); void row.offsetWidth; row.classList.add("in"); pick(first); }));
  setInterval(() => { if (state !== "idle" || busy || calm || !powered || !visible || performance.now() - lastPick < 7000 || ui.matches(":hover") || ui.contains(document.activeElement)) return; const on = items.filter(i => !i.button.hidden); pick(on[(on.indexOf(lit) + 1) % on.length]); }, 1000);
  const clock = () => { E("clock").textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }; clock(); setInterval(clock, 20000);
  room.addEventListener("pointermove", e => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; lastPtr = performance.now(); awake(); });
  canvas.addEventListener("click", () => { if (state === "play") { if (phone || !room.classList.contains("quiet")) toggle(); awake(); } });
  let quiet = 0; const awake = () => { room.classList.remove("quiet"); clearTimeout(quiet); if (state === "play") quiet = setTimeout(() => { if (state === "play" && !main.v.paused && !deck.matches(":hover") && !(keys && deck.contains(document.activeElement))) room.classList.add("quiet"); }, 2600); };

  /* controls */
  const seek = $("#deck-seek"), playB = $("[data-deck=play]"), muteB = $("[data-deck=mute]"), timeB = $("#deck-time"), mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const toggle = () => (main.v.paused ? main.v.play().catch(() => {}) : main.v.pause());
  function paintBar() { const d = main.v.duration || 0; seek.value = d ? (main.v.currentTime / d) * 1000 : 0; seek.style.setProperty("--p", seek.value / 10 + "%"); timeB.textContent = `${mmss(main.v.currentTime || 0)} / ${mmss(d)}`; room.classList.toggle("is-playing", !main.v.paused); playB.setAttribute("aria-label", main.v.paused ? "Play" : "Pause"); }
  for (const n of ["play", "pause", "timeupdate", "seeked"]) main.v.addEventListener(n, () => { paintBar(); if (n !== "timeupdate") awake(); });
  seek.addEventListener("input", () => { if (main.v.duration) { main.v.currentTime = (seek.value / 1000) * main.v.duration; seek.style.setProperty("--p", seek.value / 10 + "%"); } });
  playB.addEventListener("click", toggle); $("[data-deck=eject]").addEventListener("click", eject);
  muteB.addEventListener("click", () => { main.v.muted = !main.v.muted; room.classList.toggle("is-muted", main.v.muted); muteB.setAttribute("aria-label", main.v.muted ? "Unmute" : "Mute"); });
  $("[data-deck=full]").addEventListener("click", () => { if (!now) return; const t = main.v.currentTime; main.v.pause(); Viewer.open(now.p.id, { at: t }); });
  $("[data-deck=next]").addEventListener("click", e => { if (now) { U.film.value = 0; insert(items[(now.i + 1) % items.length], e.currentTarget); } });
  addEventListener("keydown", e => { if (state === "play" && !$("#viewer").open && e.key === "Escape") eject(); });

  /* other sections can start a video */
  window.Room = { play(id) { const it = items.find(i => i.p.id === id); if (!it) return; const run = () => sp > .985 && !busy ? insert(it, $("[data-deck=next]")) : setTimeout(run, 60); $("#tv").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); run(); }, get state() { return state; }, get sp() { return sp; }, jump(v) { sp = goalP = v; frozen = true; }, debug: { U, F, cam, items, body, pose, eject, main: main.v, renderer } };

  /* ---------- light behind the set: the edges of the picture, spilled on the wall ---------- */
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); probe.canvas.width = 8; probe.canvas.height = 5;
  const AW = 64, AH = 40, ax = ambi.getContext("2d"), aim = ax.createImageData(AW, AH), near = new Float32Array(8 * 5 * 3), PAD = .24, amap = []; ambi.width = AW; ambi.height = AH;
  for (let j = 0; j < AH; j++) for (let i = 0; i < AW; i++) { const x = ((i + .5) / AW - PAD) / (1 - 2 * PAD), y = ((j + .5) / AH - PAD) / (1 - 2 * PAD), cx = clamp(x), cy = clamp(y), d = Math.hypot((x - cx), (y - cy)) / (PAD / (1 - 2 * PAD)); amap.push([clamp(cx * 8 - .5, 0, 6.99), clamp(cy * 5 - .5, 0, 3.99), Math.pow(1 - smooth(d), 1.9)]); }
  function spill() {
    let d = null; if (source && (source.readyState === undefined || source.readyState >= 2)) { try { probe.drawImage(source, 0, 0, 8, 5); d = probe.getImageData(0, 0, 8, 5).data; } catch {} }
    const g = U.on.value * glowK; for (let i = 0; i < 40; i++) for (let c = 0; c < 3; c++) near[i * 3 + c] += ((d ? d[i * 4 + c] * g : 0) - near[i * 3 + c]) * .16;
    amap.forEach(([x, y, f], i) => { const X = x | 0, Y = y | 0, p = x - X, q = y - Y, k = (Y * 8 + X) * 3; let r = 0; for (let c = 0; c < 3; c++) { const v = (near[k + c] * (1 - p) + near[k + 3 + c] * p) * (1 - q) + (near[k + 24 + c] * (1 - p) + near[k + 27 + c] * p) * q; aim.data[i * 4 + c] = v; r = Math.max(r, v); } const s = 255 / Math.max(r, 1); for (let c = 0; c < 3; c++) aim.data[i * 4 + c] *= s; aim.data[i * 4 + 3] = Math.pow(r / 255, .8) * f * 150; }); ax.putImageData(aim, 0, 0);
  }

  /* ---------- the menu follows the glass: four corners to four corners ---------- */
  const v3 = new T.Vector3(), corner = (x, y) => { v3.set(x * G.w / 2, y * G.h / 2, TV.d / 2 + .003).applyMatrix4(body.matrixWorld).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  function pin() { const w = ui.offsetWidth, h = ui.offsetHeight, [a, b, c, d] = phone ? [corner(-1, -1), corner(-1, 1), corner(1, 1), corner(1, -1)] : [corner(-1, 1), corner(1, 1), corner(1, -1), corner(-1, -1)];
    const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], x1 = b[0] - c[0], x2 = d[0] - c[0], y1 = b[1] - c[1], y2 = d[1] - c[1], q = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / q, k = (x1 * sy - sx * y1) / q;
    ui.style.transform = `matrix3d(${[(b[0] - a[0] + g * b[0]) / w, (b[1] - a[1] + g * b[1]) / w, 0, g / w, (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h, 0, 0, 1, 0, a[0], a[1], 0, 1].map(n => +n.toFixed(9)).join()})`; }

  /* ---------- loop, only while visible ---------- */
  let sway = 0, raf = 0, visible = true, t0 = performance.now(), tick = 0, powered = false;
  new ResizeObserver(resize).observe(canvas.parentElement); resize(); Object.assign(pose, home);
  const place = () => { cam.position.set(0, 0, D); cam.lookAt(0, 0, 0); };
  function frame(ms) {
    raf = visible ? requestAnimationFrame(frame) : 0; const t = (ms - t0) / 1000; stageStep(t); tweens.forEach(f => f(ms)); ptr.sx += (ptr.x - ptr.sx) * .05; ptr.sy += (ptr.y - ptr.sy) * .05;
    sway += ((calm ? 0 : state === "idle" && !busy ? 1 : 0) - sway) * .07; const s = pose.side, L = pose.long / P / G.w, S = pose.short / P / G.h;
    body.position.set((pose.cx - W / 2) / P, (H / 2 - pose.cy) / P + Math.sin(t * 1.1) * .004 * sway, 0); body.rotation.set((ptr.sy * .035 + Math.sin(t * .85 + 1) * .008) * sway, (ptr.sx * .07 + Math.sin(t * .62) * .02) * sway, -s * Math.PI / 2, "XYZ"); body.scale.set(L, S, 1); U.asp.value = U.side.value > .5 ? pose.short / pose.long : pose.long / pose.short;
    enter(); place(); cam.updateMatrixWorld(); M.pv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.tv.value.copy(body.matrixWorld); if (sp > .8) { if (state === "idle") pin(); const w = mix(pose.long, pose.short, s) / (1 - 2 * PAD), h = mix(pose.short, pose.long, s) / (1 - 2 * PAD); ambi.style.transform = `translate(${pose.cx - w / 2}px,${pose.cy - h / 2}px) scale(${w / AW},${h / AH})`; if (tick++ % 3 === 0) spill(); }
    renderer.render(scene, cam);
  }
  const live = () => { const should = seenRoom && !document.hidden && !$("#viewer").open; if (should && !visible) { visible = true; if (state === "idle" && powered && idle.v.src) idle.v.play().catch(() => {}); raf = requestAnimationFrame(frame); } else if (!should && visible) { visible = false; idle.v.pause(); if (state === "play") main.v.pause(); } };
  let seenRoom = true; new IntersectionObserver(([e]) => { seenRoom = e.isIntersecting; live(); }, { threshold: .02 }).observe(room); document.addEventListener("visibilitychange", live); new MutationObserver(live).observe($("#viewer"), { attributes: true, attributeFilter: ["open"] });

  /* ---------- the opening, driven by scroll ----------
     0 the portrait, made of video frames   .05 it breaks   .35 the TV arrives spinning   .7 the frames have landed   .8 it turns on   1 pick a video */
  const ink = trail(), pieces = mosaic(me, bits, { cols: phone ? 42 : 50, tv: TV, up: phone, trail: ink.tex, tint: { red: [.5, .47, .46], dark: [.045, .035, .04] } }), M = pieces.U, title = letters(ink.tex, phone), built = buildable(body, phone), dark = eclipse(); scene.add(dark.mesh, pieces.flat, pieces.mesh, title.A, title.B);
  const cover = $(".cover"), words = $(".room-words"), coverFoot = $(".cover-foot"), line = $(".pieces");
  const FACE_AT = { x: .42, y: .72 }, PZ = .3; let hP = 1, headX = 0, topP = 0;
  function dress() { // sizes of the first screen, in pixels, then in the units of the scene
    const nav = $(".nav").offsetHeight, edge = foot.offsetLeft;
    hP = phone ? Math.min(H * .98, W * 1.95) : Math.min(H * 1.36, W * .92); topP = phone ? Math.max(nav + 70, H * .235) : Math.max(nav * .62, H * .075); const wpp = 2 * (D - PZ) * tan / H; headX = (.5 - FACE_AT.x) * hP * pieces.ratio;
    M.K.value = hP * wpp; M.O.value.set(headX * wpp, (H / 2 - topP - hP) * wpp, PZ);
    type.letterSpacing = "0px"; type.font = '200px "League Gothic"'; const wd = s => type.measureText(s).width / 200, cap = type.measureText("P").actualBoundingBoxAscent / 200; let a, b;
    if (phone) { const fa = (W - 2 * edge) / wd("PORT"), fb = (W - 2 * edge) / wd("FOLIO"), top = nav + 4, base = topP + hP * .13; a = { x: edge, base, fs: fa, sy: (base - top) / (fa * cap), cap: fa * cap }; b = { x: edge, base: H - 112, fs: fb, sy: Math.min(1.3, H * .2 / (fb * cap)), cap: fb * cap }; }
    else { const head = hP * .335, side = (W - head) / 2 - edge, fs = side / wd("FOLIO") * 1.05, sy = Math.min(1.9, H * .5 / (fs * cap)), base = H * .43 + fs * cap * sy / 2; a = { x: edge + (side - wd("PORT") * fs) * .5, base, fs, sy, cap: fs * cap }; b = { x: W - edge - wd("FOLIO") * fs, base, fs, sy, cap: fs * cap }; }
    title.layout(W, H, Math.min(devicePixelRatio, 1.5), a, b);
    dark.U.res.value.set(W, H); dark.U.at.value.set(W / 2, topP + hP * .24);
  }
  room.classList.toggle("tall", phone);
  const readScroll = () => { if (!frozen) goalP = clamp(-stage.getBoundingClientRect().top / Math.max(1, stage.offsetHeight - innerHeight)); };
  addEventListener("scroll", readScroll, { passive: true }); addEventListener("resize", readScroll); new ResizeObserver(() => dress()).observe(room); dress(); readScroll(); sp = goalP;
  let lastT = 0;
  function stageStep(t) {
    const dt = Math.min(.05, Math.max(0, t - lastT)); lastT = t; const to = state !== "idle" || busy ? 1 : goalP; sp += (to - sp) * (calm || frozen ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(to - sp) < .0004) sp = to;
    const brk = clamp((sp - .09) / .68), front = sp < .4; M.time.value = title.U.time.value = calm ? 0 : t; M.load.value = clamp(loadK / .62); M.form.value = 1 - clamp((loadK - .62) / .38); M.cub.value = clamp((sp - .012) / .08); M.brk.value = brk; built.built.value = brk >= 1 ? 2 : (brk - .5) / .45;
    pieces.mesh.visible = brk < 1; pieces.flat.visible = brk < .12; title.A.visible = title.B.visible = front; title.U.intro.value = clamp(loadK * 1.15); title.U.out.value = clamp((sp - .03) / .27);
    // the pointer opens the portrait and melts the letters; when nobody is pointing, a slow hand does it from time to time
    if (front && !calm) { const quiet = performance.now() - lastPtr, own = quiet < 260, ghost = quiet > 2400 && loadK >= 1 && t % 6.4 < 3.3 && sp < .02, gx = .5 + (headX * -.0 + Math.cos(t * 1.9) * hP * .15) / W, gy = 1 - (topP + hP * .25 + Math.sin(t * 2.75) * hP * .13) / H; ink.step(Math.max(dt, .008), own ? (ptr.x + 1) / 2 : gx, own ? 1 - (ptr.y + 1) / 2 * innerHeight / H : gy, own || ghost, W / H); }
    // the black circle that eats the red
    const c = clamp((sp - .05) / .3); dark.U.rad.value = (.05 + c * c * 1.05) * Math.hypot(W, H); dark.U.fade.value = 1 - smooth((sp - .36) / .1); dark.mesh.visible = c > 0 && sp < .46; cover.style.visibility = sp > .4 ? "hidden" : ""; cover.classList.toggle("gone", c >= 1); html.classList.toggle("on-cover", c < (phone ? .55 : .5) && stage.getBoundingClientRect().bottom > 80);
    coverFoot.style.opacity = 1 - clamp(sp / .07); coverFoot.style.visibility = sp > .07 ? "hidden" : ""; const l = smooth((sp - .2) / .08) * (1 - smooth((sp - .5) / .07)); line.style.opacity = l; line.style.transform = `translateY(${(1 - smooth((sp - .2) / .12)) * 2.5 - smooth((sp - .5) / .1) * 2.5}rem)`; line.style.visibility = l > .005 ? "visible" : "hidden";
    if (state === "idle" && !busy) { const e = out((sp - .76) / .2), f = smooth((sp - .88) / .1); room.style.setProperty("--e", 1 - e); words.style.opacity = clamp(e * 1.6); foot.style.opacity = f; foot.style.visibility = f > .02 ? "visible" : "hidden"; } else { words.style.opacity = foot.style.opacity = foot.style.visibility = ""; }
    if (sp > .82 && !powered) { powered = true; power(true); } else if (sp < .78 && powered) { powered = false; power(false); }
  }
  let turnNo = 0;
  async function power(on) { const n = ++turnNo; room.classList.toggle("on", on); if (!on) { clearTimeout(wait); ++chan; idle.v.pause(); onAir = null; await tween(220, t => { if (n === turnNo) U.on.value = Math.min(U.on.value, 1 - t); }); return; } cut(blank, 1.78); pick(lit || items.find(i => i.p.id === "horizon") || items[0], true); lastPick = performance.now(); await pause(700); if (n !== turnNo) return; channel(lit); await tween(500, t => { if (n === turnNo) U.on.value = t; }, ease.out); }
  function enter() { // the set is not there until its pieces land: it turns slowly and grows while the cubes build it
    const k = clamp((sp - .42) / .37), back = 1 - smooth(k), idling = state === "idle" && !busy; body.visible = built.built.value > 0;
    if (idling) { body.rotation.z -= back * .16; body.rotation.y += -back * 1.15; body.rotation.x += back * .3; body.position.y += back * .02; } if (idling) body.scale.multiplyScalar(1 - back * .2);
    body.updateMatrixWorld(true); M.tv.value.copy(body.matrixWorld); built.unTv.value.copy(body.matrixWorld).invert();
  }

  /* ---------- first seconds: the frames gather into the portrait ---------- */
  mode("idle");
  { // draw everything once behind the loading text, so the TV and its squares never stall the first scroll
    const seen = []; scene.traverse(o => { seen.push([o, o.visible, o.frustumCulled]); if ([body, pieces.mesh, pieces.flat, title.A, title.B, dark.mesh, swarm].includes(o)) o.visible = true; o.frustumCulled = false; }); place(); renderer.render(scene, cam); seen.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
  }
  room.classList.add("ready"); raf = requestAnimationFrame(frame);
  items.slice(0, 3).forEach(i => poster(i).catch(() => {})); tween(2900, t => { loadK = t; }, t => t);
}

start().catch(err => { console.warn("3D room unavailable, showing the list instead:", err); html.classList.add("no-room"); });
