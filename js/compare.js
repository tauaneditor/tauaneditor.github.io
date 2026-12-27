/* Raw / edited slider. One file holds both halves (left as filmed, right edited), so they can never drift apart. */
(() => {
  const box = document.getElementById("slider"), canvas = box.querySelector("canvas"), g = canvas.getContext("2d"), range = box.querySelector("input");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, W = canvas.width, H = canvas.height;
  const video = document.createElement("video"), still = new Image();
  video.muted = video.loop = video.playsInline = true; video.preload = "none";
  let p = 50, raf = 0, touched = false, visible = false;

  function draw() {
    const src = video.readyState >= 2 ? video : still, w = src.videoWidth || src.naturalWidth, h = src.videoHeight || src.naturalHeight;
    if (!w) return;
    const half = w / 2, x = (p / 100) * W, cut = (p / 100) * half;
    if (cut > 0.5) g.drawImage(src, 0, 0, cut, h, 0, 0, x, H);
    if (half - cut > 0.5) g.drawImage(src, half + cut, 0, half - cut, h, x, 0, W - x, H);
  }
  function set(v) {
    p = Math.max(0, Math.min(100, v)); box.style.setProperty("--p", p + "%"); range.value = Math.round(p);
    range.setAttribute("aria-valuetext", Math.round(100 - p) + "% edited");
    box.classList.toggle("at-start", p < 26); box.classList.toggle("at-end", p > 78); draw();
  }
  const loop = () => { draw(); raf = visible ? requestAnimationFrame(loop) : 0; };

  still.onload = draw; still.src = box.dataset.poster;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) { video.pause(); return; }
    if (!calm && !navigator.connection?.saveData) { if (!video.src) video.src = box.dataset.src; video.play().catch(() => {}); }
    if (!raf) loop();
    if (!touched && !calm) sweep();
  }, { threshold: 0.35 }).observe(box);

  /* one slow sweep the first time it is seen, to show that it moves */
  let swept = false;
  function sweep() {
    if (swept) return; swept = true; const t0 = performance.now();
    (function step(t) { const u = Math.min(1, (t - t0) / 2600); if (touched) return; set(50 + Math.sin(u * Math.PI * 2) * 30 * (1 - u * 0.35)); if (u < 1) requestAnimationFrame(step); else set(50); })(t0);
  }

  const at = e => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  box.addEventListener("pointerdown", e => { touched = true; box.setPointerCapture(e.pointerId); at(e); });
  box.addEventListener("pointermove", e => { if (box.hasPointerCapture(e.pointerId)) at(e); });
  range.addEventListener("input", () => { touched = true; set(+range.value); });
  set(50);
})();
