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
    $$("[data-clip]").forEach(a => a.addEventListener("pointerenter", () => { if (!clipV.src.endsWith(a.dataset.clip)) clipV.src = a.dataset.clip; clipV.play().catch(() => {}); peek.classList.toggle("tall", /talking-head|millionaire/.test(a.dataset.clip)); if (!peek.classList.contains("on")) { px = tx || innerWidth * .84; py = ty || innerHeight / 2; } peek.classList.add("on"); if (!run) follow(); }));
    rows.addEventListener("pointermove", e => { tx = innerWidth * .84 + (e.clientX / innerWidth - .5) * innerWidth * .05; ty = e.clientY; }); rows.addEventListener("pointerleave", () => { peek.classList.remove("on"); clipV.pause(); });
  }

  /* how it works: scrolling winds the cassette from one reel to the other */
  const pin = $(".process"), steps = $$(".process li"), label = $("#tape-label"), A = $("#reel-a"), B = $("#reel-b"), runLine = $("#tape-run"); let step = -1;
  const wind = () => {
    const r = pin.getBoundingClientRect(), t = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    if (r.bottom < 0 || r.top > innerHeight) return;
    A.querySelector(".wound").setAttribute("r", 112 - 60 * t); B.querySelector(".wound").setAttribute("r", 52 + 60 * t);
    for (const g of [A, B]) g.querySelector(".spin").setAttribute("transform", `rotate(${-t * 1080})`);
    runLine.setAttribute("stroke-dashoffset", 1 - t);
    const n = Math.min(3, Math.floor(t * 4)); if (n !== step) { step = n; steps.forEach((li, i) => { li.classList.toggle("on", i === n); li.classList.toggle("done", i < n); }); label.textContent = steps[n].querySelector("h3").textContent; }
  };
  addEventListener("scroll", wind, { passive: true }); addEventListener("resize", wind); wind();

  /* the tape counter on the last screen */
  const counter = $("[data-clock]"), born = Date.now(); setInterval(() => { const s = Math.floor((Date.now() - born) / 1000); counter.textContent = [s / 3600, s / 60 % 60, s % 60].map(n => String(Math.floor(n)).padStart(2, "0")).join(":"); }, 1000);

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
