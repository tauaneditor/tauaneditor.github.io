(() => {
  const $$ = s => [...document.querySelectorAll(s)], $ = s => document.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, lean = navigator.connection?.saveData;
  const hover = matchMedia("(hover: hover)").matches;

  /* reveals */
  const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  $$("[data-reveal]").forEach(el => { el.style.setProperty("--i", [...el.parentElement.children].filter(c => c.matches("[data-reveal]")).indexOf(el)); seen.observe(el); });

  /* navigation: mark the section in view */
  const links = $$(".nav nav a");
  const where = new IntersectionObserver(list => list.forEach(e => {
    const link = links.find(a => a.hash === "#" + e.target.id);
    if (link) e.isIntersecting ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
  }), { rootMargin: "-50% 0px -50% 0px" });
  $$("main > section").forEach(s => where.observe(s));

  /* the bar steps aside while reading down and returns on the way up */
  const bar = $(".nav"); let last = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY, stage = $(".opening"), end = stage ? stage.offsetHeight - innerHeight + 160 : 160; if (Math.abs(y - last) < 6) return;
    bar.classList.toggle("away", y > last && y > end); bar.classList.toggle("solid", y > end); last = y;
  }, { passive: true });

  /* silent previews: on hover with a mouse, when centred on touch screens */
  $$(".frame").forEach(frame => {
    const clip = frame.querySelector("video");
    const on = () => { if (calm || lean) return; if (!clip.src) clip.src = clip.dataset.preview; clip.play().then(() => frame.classList.add("is-previewing")).catch(() => {}); };
    const off = () => { frame.classList.remove("is-previewing"); clip.pause(); };
    if (hover) { frame.addEventListener("pointerenter", on); frame.addEventListener("pointerleave", off); frame.addEventListener("focus", on); frame.addEventListener("blur", off); }
    else new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off()), { rootMargin: "-45% 0px -45% 0px" }).observe(frame);
    frame.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); off(); Viewer.open(frame.closest("[data-project]").id, { from: frame }); });
  });
  $$("[data-open]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); Viewer.open(a.dataset.open); }));
  $$("[data-tape]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); window.Room ? Room.play(a.dataset.tape) : Viewer.open(a.dataset.tape); }));

  /* services: a clip follows the pointer */
  const peek = $(".peek"), clipV = peek.querySelector("video"), rows = $(".services ul"); let px = 0, py = 0, tx = 0, ty = 0, run = 0;
  const follow = () => { const dx = tx - px; px += dx * .14; py += (ty - py) * .14; peek.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%) rotate(${Math.max(-9, Math.min(9, dx * .06))}deg)`; run = peek.classList.contains("on") ? requestAnimationFrame(follow) : 0; };
  if (hover && !calm && !lean) {
    $$("[data-clip]").forEach(a => a.addEventListener("pointerenter", () => { if (!clipV.src.endsWith(a.dataset.clip)) clipV.src = a.dataset.clip; clipV.play().catch(() => {}); peek.classList.toggle("tall", /millionaire/.test(a.dataset.clip)); if (!peek.classList.contains("on")) { px = tx || innerWidth * .84; py = ty || innerHeight / 2; } peek.classList.add("on"); if (!run) follow(); }));
    rows.addEventListener("pointermove", e => { tx = innerWidth * .84 + (e.clientX / innerWidth - .5) * innerWidth * .05; ty = e.clientY; }); rows.addEventListener("pointerleave", () => { peek.classList.remove("on"); clipV.pause(); });
  }

  /* how it works: scrolling fills an editing timeline, from the empty brief to the finished cut */
  const pin = $(".process"), steps = $$(".process li"), edit = $("#edit"); let step = -1;
  const RAW = [[2, 168], [5, 150], [9, 176], [12, 142], [15, 160]], CUT = [104, 70, 128, 84, 96, 118, 92, 108], PIC = [2, 5, 9, 12, 15, 7, 17, 19], X0 = 40, still = n => `images/cuts/${String(n).padStart(2, "0")}.webp`;
  const clip = (i, n, x, y, w, h) => `<clipPath id="k${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/></clipPath><g class="c${i}"><g clip-path="url(#k${i})"><image href="${still(n)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></g></g>`;
  { let x = X0, a = "", b = "", wave = ""; RAW.forEach(([n, w], i) => { a += clip("r" + i, n, x, 332, w, 74); x += w + 5; }); x = X0; CUT.forEach((w, i) => { b += clip("e" + i, PIC[i], x, 332, w, 74); x += w + 3; });
    for (let i = 0; i < 164; i++) { const h = 5 + 24 * Math.abs(Math.sin(i * .37) * Math.sin(i * .11 + 1)) + (i % 8 === 0 ? 11 : 0); wave += `M${X0 + i * 5} ${474 - h}V${474 + h}`; }
    edit.innerHTML = `<rect x="4" y="4" width="892" height="552" rx="10" fill="var(--deck)" stroke="var(--deck-line)" stroke-width="2"/>
      <clipPath id="scr"><rect x="238" y="28" width="424" height="238" rx="4"/></clipPath><rect x="232" y="22" width="436" height="250" rx="8" fill="#000" stroke="#8d8481" stroke-width="2"/><g clip-path="url(#scr)"><g id="ed-pics">${PIC.map(n => `<image href="${still(n)}" x="238" y="28" width="424" height="238" opacity="0"/>`).join("")}</g><rect id="ed-veil" x="238" y="28" width="424" height="238"/></g>
      <text id="ed-say" x="450" y="164" text-anchor="middle" fill="#fff"></text><path d="M40 294H860" stroke="var(--deck-line)" stroke-width="2"/><path d="${Array.from({ length: 42 }, (_, i) => `M${40 + i * 20} 294v${i % 5 ? 5 : 11}`).join("")}" stroke="var(--dim)" stroke-width="2"/>
      <g fill="none" stroke="var(--track)" stroke-width="2" stroke-dasharray="6 7"><rect x="40" y="332" width="820" height="74" rx="4"/><rect x="40" y="436" width="820" height="76" rx="4"/></g><g id="ed-raw">${a}</g><g id="ed-cut">${b}</g>
      <g id="ed-type">${[[40, 150, "HOOK"], [350, 170, "TITLES"], [676, 184, "END CARD"]].map(([x, w, s]) => `<rect x="${x}" y="308" width="${w}" height="22" rx="3" fill="var(--blue)"/><text x="${x + 9}" y="324" fill="#fff" class="ed-tag">${s}</text>`).join("")}</g>
      <clipPath id="ed-in"><rect id="ed-inr" x="40" y="430" width="0" height="90"/></clipPath><path d="${wave}" stroke="#ff8a80" stroke-width="2.6" clip-path="url(#ed-in)"/><g id="ed-notes">${[212, 498].map(x => `<g transform="translate(${x} 294)"><circle r="13" fill="#fff"/><path d="M-6 0l4 5 8-10" fill="none" stroke="var(--deep)" stroke-width="3.4"/></g>`).join("")}</g>
      <g id="ed-head"><path d="M0 290V520" stroke="#fff" stroke-width="3"/><path d="M-9 280h18v9l-9 9-9-9z" fill="#fff"/></g>`; }
  const cl = v => Math.min(1, Math.max(0, v)), go = v => 1 - Math.pow(1 - cl(v), 3), q = s => edit.querySelector(s), pics = [...edit.querySelectorAll("#ed-pics image")], raws = RAW.map((_, i) => q(".cr" + i)), cutsG = CUT.map((_, i) => q(".ce" + i)), say = q("#ed-say");
  const wind = () => {
    const r = pin.getBoundingClientRect(), t = cl(-r.top / Math.max(1, r.height - innerHeight)); if (r.bottom < 0 || r.top > innerHeight) return;
    const raw = (t - .22) / .2, ed = (t - .47) / .2, end = cl((t - .72) / .24);
    raws.forEach((g, i) => { const e = go(raw * 1.7 - i * .17); g.setAttribute("transform", `translate(${(i - 2) * 26 * (1 - e)} ${(1 - e) * 260 + cl(ed * 2.4) * 40}) rotate(${(1 - e) * (i % 2 ? 14 : -12)} ${120 + i * 165} 370)`); g.style.opacity = Math.min(e, 1 - cl(ed * 2.4)); });
    cutsG.forEach((g, i) => { const e = go(ed * 1.9 - .3 - i * .1); g.setAttribute("transform", `translate(0 ${(1 - e) * -54})`); g.style.opacity = e; });
    q("#ed-type").style.opacity = go(ed * 1.6 - .8); q("#ed-inr").setAttribute("width", 820 * go(ed * 1.3 - .3)); q("#ed-notes").style.opacity = cl(end * 4); q("#ed-notes").querySelectorAll("g").forEach((g, i) => { g.style.opacity = cl((end - (i ? .55 : .2)) * 12); });
    const head = t < .72 ? cl(t / .72) * .0 : end; q("#ed-head").setAttribute("transform", `translate(${X0 + 820 * head} 0)`);
    let on = -1, x = 0; if (end > 0) { CUT.forEach((w, i) => { if (head * 820 >= x) on = i; x += w + 3; }); } else if (raw > .3) on = Math.min(4, Math.floor(cl((t - .26) / .46) * 15) % 5); pics.forEach((p, i) => p.setAttribute("opacity", i === on ? 1 : 0)); q("#ed-veil").setAttribute("opacity", on < 0 ? 0 : end > 0 ? .12 : .4);
    const n = Math.min(3, Math.floor(t * 4)); if (n !== step) { step = n; steps.forEach((li, i) => { li.classList.toggle("on", i === n); li.classList.toggle("done", i < n); }); say.textContent = ["Your goal", "Raw footage", "First cut", "Ready to post"][n]; }
  };
  addEventListener("scroll", wind, { passive: true }); addEventListener("resize", wind); wind();

  /* the real cut list of the VANTÉ commercial, in seconds */
  const cuts = [0, 2, 3, 4, 5, 7, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 30], time = $("#shot-time"), row = $("#shots");
  const stamp = s => "0:" + String(s).padStart(2, "0");
  cuts.slice(0, -1).forEach((from, i) => {
    const b = document.createElement("button"), img = new Image(640, 360);
    b.type = "button"; b.className = "shot"; b.style.setProperty("--len", cuts[i + 1] - from);
    b.setAttribute("aria-label", `Watch from shot ${i + 1}, ${stamp(from)}`);
    img.loading = "lazy"; img.alt = ""; img.src = `images/cuts/${String(i + 1).padStart(2, "0")}.webp`;
    b.append(img); row.append(b);
    const tell = () => { time.textContent = `${stamp(from)} to ${stamp(cuts[i + 1])}`; };
    b.addEventListener("pointerenter", tell); b.addEventListener("focus", tell);
    b.addEventListener("click", () => Viewer.open("vante", { at: from, from: b }));
  });
  row.addEventListener("pointerleave", () => { time.textContent = ""; });

  /* contact: links come from js/config.js */
  const { email = "", instagram = "", whatsapp = "" } = window.SITE || {}, status = $(".contact-status");
  const mail = email && `mailto:${email}?subject=${encodeURIComponent("New project")}`, insta = instagram && `https://www.instagram.com/${instagram.replace(/^@/, "")}/`;
  const hello = "Hello, Tauan! I found your portfolio and would like to discuss a video editing project.", chat = whatsapp && "https://wa.me/" + whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(hello).replace(/!/g, "%21");
  if (chat) $$("[data-chat]").forEach(a => { a.href = chat; });
  const wire = { email: [mail, email], instagram: [insta, "@" + instagram.replace(/^@/, "")], whatsapp: [chat, whatsapp], start: [mail || insta] };
  $$("[data-contact]").forEach(a => {
    const [href, label] = wire[a.dataset.contact];
    if (href) { a.href = href; if (label) (a.querySelector("[data-value]") || a).textContent = label; if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; } }
    else a.addEventListener("click", e => { e.preventDefault(); status.textContent = "Contact details are coming soon."; });
  });

})();
