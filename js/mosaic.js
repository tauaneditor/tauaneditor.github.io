/* The first screen, on the GPU: the portrait that opens into cubes where the pointer passes, the living word PORTFOLIO,
   and the television that those same cubes build piece by piece. */
import * as T from "three";
const RATIO = 700 / 1172, CELL = .04; // images/tauan.webp, size of one piece of the TV
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = up => `float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float turnOf(vec3 q){vec3 c=floor(q/${CELL.toFixed(3)}+100.37);return clamp(${up?"(.8-q.x)/1.6":"(q.y+.45)/.9"},0.,1.)*.6+h3(c)*.38;}`;
// which tiles of the portrait are cubes right now: where the pointer passed, while loading, and once the scroll starts
const OPEN = `uniform sampler2D trail;uniform mat4 pv;uniform vec3 O;uniform float K,form,cub;uniform vec2 N;
  float opened(vec2 id){vec2 g=(id+.5)/N;float h=h2(id);vec4 c=pv*vec4(O+vec3((g.x-.5)*${RATIO.toFixed(5)},g.y,0.)*K,1.);
    float a=texture2D(trail,c.xy/c.w*.5+.5).b;float o=smoothstep(0.,.3,a*1.25-h*.5-.06);
    o=max(o,smoothstep(h*.6,h*.6+.4,form));float d=length((g-vec2(.42,.68))*vec2(.6,1.));
    return max(o,smoothstep(0.,.35,cub*1.75-h*.5-d*.9));}`;

/* A small fluid: remembers where the pointer has been and drags it along. */
export function trail(w = 96, h = 54) {
  const n = w * h, a = new Float32Array(n), u = new Float32Array(n), v = new Float32Array(n), A = new Float32Array(n), Uu = new Float32Array(n), V = new Float32Array(n), px = new Uint8Array(n * 4).fill(128);
  const tex = new T.DataTexture(px, w, h, T.RGBAFormat); tex.minFilter = tex.magFilter = T.LinearFilter; let lx = null, ly = 0;
  return { tex, step(dt, x, y, on, aspect) { // x, y from 0 to 1, y pointing up
    const fa = Math.exp(-dt * 1.7), fv = Math.exp(-dt * 2.6);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, sx = clamp(i - u[k] * 60 * dt * .9, 0, w - 1.001), sy = clamp(j - v[k] * 60 * dt * .9, 0, h - 1.001), I = sx | 0, J = sy | 0, p = sx - I, q = sy - J, m = J * w + I, m2 = Math.min(m + w, n - w + I), b = f => (f[m] * (1 - p) + f[m + 1] * p) * (1 - q) + (f[m2] * (1 - p) + f[m2 + 1] * p) * q; A[k] = b(a) * fa; Uu[k] = b(u) * fv; V[k] = b(v) * fv; }
    a.set(A); u.set(Uu); v.set(V);
    if (on) { if (lx === null) { lx = x; ly = y; } const dx = x - lx, dy = y - ly, len = Math.hypot(dx * aspect, dy), st = Math.min(12, 1 + Math.ceil(len / .03)), R = .085, amt = clamp(len * 14 + .06);
      for (let s = 1; s <= st; s++) { const cx = lx + dx * s / st, cy = ly + dy * s / st; for (let j = Math.max(0, (cy - R * 2.2) * h | 0); j < Math.min(h, (cy + R * 2.2) * h); j++) for (let i = Math.max(0, (cx - R * 2.2 / aspect) * w | 0); i < Math.min(w, (cx + R * 2.2 / aspect) * w); i++) { const ex = ((i + .5) / w - cx) * aspect, ey = (j + .5) / h - cy, g = Math.exp(-(ex * ex + ey * ey) / (R * R)), k = j * w + i; a[k] = Math.min(1, a[k] + g * amt * .55); u[k] = clamp(u[k] + dx / dt * .22 * g * .5, -1, 1); v[k] = clamp(v[k] + dy / dt * .22 * g * .5, -1, 1); } }
      lx = x; ly = y; } else lx = null;
    for (let k = 0; k < n; k++) { px[k * 4] = 128 + u[k] * 127; px[k * 4 + 1] = 128 + v[k] * 127; px[k * 4 + 2] = a[k] * 255; } tex.needsUpdate = true;
  } };
}

export function mosaic(photo, atlas, { cols, tv, tint, trail, up }) {
  const HASH = hash(up);
  const rows = Math.round(cols / RATIO), c = document.createElement("canvas"); c.width = cols; c.height = rows;
  const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(photo, 0, 0, cols, rows);
  const d = x.getImageData(0, 0, cols, rows).data, cells = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = (j * cols + i) * 4, a = d[k + 3] / 255; if (a > .3) cells.push([i, rows - 1 - j, d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]); }
  const n = cells.length, F = s => new Float32Array(n * s), id = F(2), r = F(4), q = F(3), qc = F(3), pc = F(3), cell = F(1);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, snap = v => (Math.floor(v / CELL + 100.37) - 99.87) * CELL;
  // every visible piece of the set gets at least one cube; the rest land on the front
  const spots = [], hx = tv.w / 2, hy = tv.h / 2, hz = tv.d / 2, each = (a, b, f) => { for (let i = -a + CELL / 2; i < a; i += CELL) for (let j = -b + CELL / 2; j < b; j += CELL) f(snap(i), snap(j)); };
  each(hx, hy, (u, v) => { const dark = Math.abs(u) < hx - .02 && Math.abs(v) < hy - .02; spots.push([u, v, hz, dark ? tint.dark : tint.red]); }); each(hx, hz, (u, v) => { spots.push([u, hy, v, tint.red], [u, -hy, v, tint.red]); }); each(hz, hy, (u, v) => { spots.push([-hx, v, u, tint.red], [hx, v, u, tint.red]); });
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  cells.forEach(([i, j, R, G, B], k) => { id.set([i, j], k * 2); r.set([rnd(), rnd(), rnd(), rnd()], k * 4); pc.set([R, G, B], k * 3); cell[k] = Math.floor(rnd() * 64); const s = spots[k % spots.length]; q.set(s.slice(0, 3), k * 3); qc.set(s[3], k * 3); });
  const geo = new T.InstancedBufferGeometry().copy(new T.BoxGeometry(1, 1, 1)); geo.instanceCount = n;
  for (const [name, arr, s] of [["id", id, 2], ["r", r, 4], ["q", q, 3], ["qc", qc, 3], ["pc", pc, 3], ["cell", cell, 1]]) geo.setAttribute(name, new T.InstancedBufferAttribute(arr, s));
  const tex = (im, mip) => { const t = new T.Texture(im); t.colorSpace = T.NoColorSpace; t.premultiplyAlpha = false; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const U = { photo: { value: tex(photo, true) }, atlas: { value: tex(atlas, false) }, trail: { value: trail }, pv: { value: new T.Matrix4() }, load: { value: 0 }, form: { value: 1 }, cub: { value: 0 }, brk: { value: 0 }, time: { value: 0 }, O: { value: new T.Vector3() }, K: { value: 1 }, N: { value: new T.Vector2(cols, rows) }, tv: { value: new T.Matrix4() } };
  const base = { uniforms: U, transparent: true, toneMapped: false, fog: false };
  const mat = new T.ShaderMaterial({ ...base,
    vertexShader: `${HASH}${OPEN}attribute vec2 id;attribute vec4 r;attribute vec3 q,qc,pc;attribute float cell;uniform float load,brk,time;uniform mat4 tv;
      varying vec2 vu,vg;varying vec3 vn,vq,vc;varying vec4 vr;varying float vo,ve,vf,vcell,vl;
      mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
      void main(){
        vec2 g=(id+.5)/N;vec3 p0=O+vec3((g.x-.5)*${RATIO.toFixed(5)},g.y,0.)*K;float o=opened(id),w1=K/N.y;
        float L=smoothstep(r.y*.55,r.y*.55+.45,load);L=1.-pow(1.-L,3.);
        // leave from the top of the head, arrive when it is this piece's turn in the set
        float te=.5+.45*turnOf(q),dl=(1.-g.y)*.2+r.x*.16,e=clamp((brk-dl)/(te-dl),0.,1.);e=e*e*(3.-2.*e);
        vec3 p3=(tv*vec4(q,1.)).xyz,mid=(tv*vec4(0.,0.,0.,1.)).xyz;
        vec3 c1=p0+vec3((g.x-.5)*2.2+(r.x-.5)*1.1,(g.y-.55)*1.4+(r.y-.5)*.9,.1+r.z*1.1);
        float w=r.w*6.2832+e*4.2+time*.16,R=.6+r.z*.7;
        vec3 c2=mid+vec3(cos(w)*R*1.25,sin(w)*R*.62+(r.y-.5)*.3,sin(w*1.3+r.x*3.)*.5);
        float i=1.-e;vec3 pos=i*i*i*p0+3.*i*i*e*c1+3.*i*e*e*c2+e*e*e*p3;float fly=e*(1.-e)*4.;
        pos+=vec3((r.x-.5)*.6,(r.y-.5)*.6,r.z*r.z*3.6-.2)*w1*o*i;
        pos+=(1.-L)*vec3((g.x-.5)*1.6+(r.x-.5),(r.y-.5)*1.4+.3,-.7+r.z*1.4)*K*.6;
        float s=w1*mix(1.,.62+.62*r.w,o);s=mix(s,${CELL.toFixed(3)}*1.04,smoothstep(.5,1.,e));s*=1.+fly*.5*r.w*r.w;
        s*=step(.015,o)*mix(.15,1.,L)*step(.002,L)*(1.-smoothstep(te,te+.03,brk));
        mat3 M=rot((r.xyz-.5)*(o*i*vec3(.75,.95,.5)+fly*vec3(9.,12.,7.)+(1.-L)*8.));
        vec3 l=M*position*s,n=M*normal;float t=smoothstep(.72,1.,e);mat3 V=mat3(tv);l=mix(l,V*position*s,t);n=normalize(mix(n,V*normal,t));
        vu=uv;vg=(id+uv)/N;vn=n;vq=qc;vc=pc;vr=r;vo=o;ve=e;vf=fly;vcell=cell;vl=normal.z;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos+l,1.);
      }`,
    fragmentShader: `uniform sampler2D photo,atlas;varying vec2 vu,vg;varying vec3 vn,vq,vc;varying vec4 vr;varying float vo,ve,vf,vcell,vl;
      void main(){
        vec2 k=vec2(mod(vcell,8.),floor(vcell/8.));vec3 at=texture2D(atlas,(k+.04+vu*.92)/8.).rgb;float la=dot(at,vec3(.3,.59,.11));
        vec3 t=vc*1.2+.03,mo=mix(t*(.35+1.4*la),at*(dot(t,vec3(.3,.59,.11))*1.3+.16),.5);
        if(vr.w>.86)mo=at*1.1+.06;if(vr.w<.06)mo=vec3(.93,.9,.88);if(vr.w>.06&&vr.w<.1)mo=vec3(.86,.07,.09);
        mo=mix(mo,at*1.05+.03,min(1.,vf*.9));if(vl<.5)mo=mix(mo,vc*.6+.05,.55);
        float lam=.42+.72*max(dot(vn,normalize(vec3(-.45,.65,.62))),0.);
        vec3 c=mix(mo,vq*(.75+.5*la),smoothstep(.7,.97,ve))*lam*1.08;
        if(vl>.5)c=mix(texture2D(photo,vg).rgb,c,smoothstep(0.,.4,vo));
        gl_FragColor=vec4(c,1.);
      }` });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 4;
  // the photo itself: one clean picture, with a dark hollow wherever its tiles have come loose
  const flat = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...base, depthWrite: false,
    vertexShader: `uniform vec3 O;uniform float K;varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(O+vec3(position.x*${RATIO.toFixed(5)},uv.y,-.002)*K,1.);}`,
    fragmentShader: `${HASH}${OPEN}uniform sampler2D photo;uniform float brk,load;varying vec2 v;void main(){vec4 p=texture2D(photo,v);float o=opened(floor(v*N));if(o>.015){p.rgb=p.rgb*.1+vec3(.02,.004,.006);p.a*=(1.-smoothstep(0.,.1,brk))*smoothstep(.6,1.,load);}gl_FragColor=p;}` }));
  flat.frustumCulled = false; flat.renderOrder = 3;
  return { mesh, flat, U, count: n, ratio: RATIO };
}

/* PORT and FOLIO as nine living letters: they spring up, breathe in a wave, turn liquid under the pointer and leave one by one. */
export function letters(trailTex, front) {
  const c = document.createElement("canvas"), c2 = document.createElement("canvas"), x = c.getContext("2d"), y = c2.getContext("2d");
  let tex = null; const U = { t: { value: null }, trail: { value: trailTex }, res: { value: new T.Vector2(1, 1) }, time: { value: 0 }, intro: { value: 0 }, out: { value: 0 } };
  const make = (word, dir) => { const n = word.length, g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); g.instanceCount = n; g.setAttribute("box", new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute("who", new T.InstancedBufferAttribute(new Float32Array(n * 3), 3));
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false,
      vertexShader: `attribute vec4 box;attribute vec3 who;uniform vec2 res;uniform float time,intro,out_;varying vec2 v,s;varying float side;
        void main(){vec2 p=mix(box.xy,box.zw,vec2(uv.x,1.-uv.y));v=p/res;float i=who.x,l=clamp((intro-i*.055)/.56,0.,1.);
          float k=l<=0.?0.:1.+pow(2.,-9.*l)*sin((l*7.-.75)*2.0944);float w=(fract(time/5.5)*16.-3.-i);k*=1.+.13*exp(-w*w*.7)*step(1.,intro);
          float o=clamp(out_*1.55-who.y*.11,0.,1.);o=o*o;k*=1.+o*.55;p.y=who.z+(p.y-who.z)*k;p.x+=(i<3.5?-1.:1.)*o*res.x*1.05;
          s=p/res;side=i<3.5?0.:1.;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}`.replaceAll("out_", "gone"),
      fragmentShader: `uniform sampler2D t,trail;uniform float time;varying vec2 v,s;varying float side;
        void main(){vec4 f=texture2D(trail,vec2(s.x,1.-s.y));vec2 d=(f.rg-.502)*2.;float a=f.b;
          vec2 u=v-vec2(d.x,-d.y)*a*.042+vec2(sin(s.y*46.+time*2.6),cos(s.x*60.+time*2.1))*a*.0075;vec3 m=texture2D(t,vec2(u.x,1.-u.y)).rgb;
          if(side<.5){float b=.5+.5*sin(a*11.+s.x*34.+s.y*13.+d.x*5.);vec3 c=mix(vec3(1.,.985,.97),vec3(.2,.0,.015),smoothstep(.35,1.,b)*smoothstep(.06,.7,a)*.6);gl_FragColor=vec4(c,m.r);}
          else gl_FragColor=vec4(1.,.985,.97,clamp(m.g+m.b*(.34+a*.9),0.,1.));}` })); U.gone = U.out; m.frustumCulled = false; m.userData = { word, dir }; return m; };
  const A = make("PORT", -1), B = make("FOLIO", 1); A.renderOrder = 2; B.renderOrder = front ? 6 : 2;
  function layout(W, H, dpr, a, b) { // a, b: { x, base, fs, sy, cap } in screen pixels
    c.width = c2.width = Math.round(W * dpr); c.height = c2.height = Math.round(H * dpr); x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); U.res.value.set(W, H);
    const text = (k, p, how) => { k.save(); k.setTransform(dpr, 0, 0, dpr * p.sy, p.x * dpr, p.base * dpr); k.font = `${p.fs}px "League Gothic"`; how(k); k.restore(); };
    text(x, a, k => { k.fillStyle = "#f00"; k.fillText("PORT", 0, 0); });
    y.clearRect(0, 0, c2.width, c2.height); y.strokeStyle = "#00f"; y.lineWidth = Math.max(1, dpr * .9); y.beginPath(); const g = Math.max(9, b.fs * .036) * dpr; for (let i = b.x * dpr; i < W * dpr; i += g) { y.moveTo(i, 0); y.lineTo(i, H * dpr); } for (let j = b.base * dpr; j > 0; j -= g) { y.moveTo(0, j); y.lineTo(W * dpr, j); } y.stroke(); y.globalCompositeOperation = "destination-in"; text(y, b, k => { k.fillStyle = "#fff"; k.fillText("FOLIO", 0, 0); }); y.globalCompositeOperation = "source-over";
    x.globalCompositeOperation = "lighter"; x.drawImage(c2, 0, 0); text(x, b, k => { k.strokeStyle = "#0f0"; k.lineJoin = "round"; k.lineWidth = Math.max(2 / Math.sqrt(b.sy), b.fs * .011); k.strokeText("FOLIO", 0, 0); }); x.globalCompositeOperation = "source-over";
    for (const [m, p, from] of [[A, a, 0], [B, b, 4]]) { const w = m.userData.word, bx = m.geometry.attributes.box, wh = m.geometry.attributes.who; x.font = `${p.fs}px "League Gothic"`; const pen = [...w].map((l, i) => x.measureText(w.slice(0, i + 1)).width - x.measureText(l).width), ink = [...w].map((l, i) => { const m = x.measureText(l); return [pen[i] - m.actualBoundingBoxLeft, pen[i] + m.actualBoundingBoxRight]; }), at = [ink[0][0], ...ink.slice(1).map((k, i) => (ink[i][1] + k[0]) / 2), ink.at(-1)[1]], pad = p.fs * .08; [...w].forEach((_, i) => { bx.setXYZW(i, p.x + at[i] - (i ? 0 : pad), p.base - p.cap * p.sy - pad * p.sy, p.x + at[i + 1] + (i === w.length - 1 ? pad : 0), p.base + pad * p.sy); wh.setXYZ(i, from + i, from ? w.length - 1 - i : i, p.base); }); bx.needsUpdate = wh.needsUpdate = true; }
    tex?.dispose(); tex = new T.CanvasTexture(c); tex.colorSpace = T.NoColorSpace; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter; U.t.value = tex;
  }
  return { A, B, U, layout };
}

/* Lets the set exist only where its pieces have already landed, with a short glow on each new piece. */
export function buildable(group, up) {
  const HASH = hash(up);
  const U = { built: { value: 0 }, unTv: { value: new T.Matrix4() } }, seen = new Set();
  group.traverse(o => { for (const m of [].concat(o.material || [])) { if (seen.has(m)) continue; seen.add(m); const old = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => { old?.call(m, s, r); s.uniforms.built = U.built; s.uniforms.unTv = U.unTv;
      const tail = (src, add) => { const i = src.lastIndexOf("}"); return src.slice(0, i) + add + src.slice(i); }, head = (src, pre, add) => src.replace(/void\s+main\s*\(\s*\)\s*\{/, f => pre + f + add);
      s.vertexShader = tail(head(s.vertexShader, "uniform mat4 unTv;varying vec3 vBuilt;\n", ""), "\n{vec4 b=vec4(position,1.);\n#ifdef USE_INSTANCING\nb=instanceMatrix*b;\n#endif\nvBuilt=(unTv*modelMatrix*b).xyz;}\n");
      s.fragmentShader = tail(head(s.fragmentShader, `uniform float built;varying vec3 vBuilt;\n${HASH}\n`, "\nfloat myTurn=turnOf(vBuilt);if(myTurn>built)discard;\n"), "\nif(built<1.2)gl_FragColor.rgb+=vec3(1.,.55,.45)*(1.-smoothstep(0.,.07,built-myTurn))*.75;\n"); }; m.customProgramCacheKey = () => "built" + (old ? m.uuid : ""); m.needsUpdate = true; } });
  return U;
}

/* The black circle, with its softer ring, that opens behind the head and swallows the red. */
export function eclipse() {
  const U = { res: { value: new T.Vector2(1, 1) }, at: { value: new T.Vector2() }, rad: { value: 0 }, fade: { value: 1 } };
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: "uniform vec2 res,at;uniform float rad,fade;varying vec2 v;void main(){float d=length(vec2(v.x,1.-v.y)*res-at),a=1.-smoothstep(rad-1.,rad+1.,d),b=(1.-smoothstep(rad*1.15-1.,rad*1.15+1.,d))*.42;gl_FragColor=vec4(mix(vec3(.07,.016,.022),vec3(.024,.016,.018),smoothstep(0.,res.y*.75,d)),max(a,b)*fade);}" }));
  m.frustumCulled = false; m.renderOrder = 1; return { mesh: m, U };
}
