/* Project viewer: one dialog, one <video>. Everything it shows is read from the project's <article>. */
window.Viewer = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const dialog = $("#viewer"), video = $("#player"), stage = $(".viewer-stage"), seek = $("#seek"), error = $(".viewer-error");
  const projects = [...document.querySelectorAll("[data-project]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let current = null, pushed = false, idle = 0, scrubbing = false;

  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const small = () => Math.min(innerWidth, innerHeight) < 600 || navigator.connection?.saveData;

  function fill(project, at = 0) {
    current = project;
    const frame = $(".frame", project), text = s => $(s, project).textContent.trim();
    dialog.dataset.ratio = project.dataset.ratio;
    $("#viewer-title").textContent = $("[data-title]", project).dataset.title;
    $("#viewer-category").textContent = text(".category");
    $("#viewer-description").textContent = text(".description");
    $("#viewer-note").textContent = text(".note");
    error.hidden = true;
    video.poster = $("img", frame).currentSrc || $("img", frame).src;
    video.src = small() ? frame.dataset.small : frame.getAttribute("href");
    if (at) video.addEventListener("loadedmetadata", () => { video.currentTime = at; }, { once: true });
    paint();
  }
  const start = () => video.play().catch(() => {}); // if the browser refuses, the play button is right there

  // the clicked frame grows into the player where the browser supports it
  function morph(from, to, change) {
    if (!document.startViewTransition || calm.matches || !from || !to) return change();
    from.style.viewTransitionName = "film";
    const t = document.startViewTransition(() => { from.style.viewTransitionName = ""; change(); to.style.viewTransitionName = "film"; });
    t.finished.finally(() => { to.style.viewTransitionName = from.style.viewTransitionName = ""; });
  }

  function open(id, { at = 0, from, history: write = true } = {}) {
    const project = document.getElementById(id);
    if (!project || dialog.open) return;
    if (write) { history.pushState({ film: id }, "", "#" + id); pushed = true; }
    morph(from, stage, () => { fill(project, at); dialog.showModal(); document.body.classList.add("locked"); start(); });
    wake();
  }
  function hide() {
    if (!dialog.open) return;
    const frame = $(".frame", current), box = frame.getBoundingClientRect(), seen = box.bottom > 0 && box.top < innerHeight;
    video.pause();
    morph(stage, seen ? frame : null, () => {
      dialog.close(); document.body.classList.remove("locked");
      video.removeAttribute("src"); video.load(); // stop downloading
    });
  }
  function close() { if (pushed) { pushed = false; history.back(); } else { hide(); history.replaceState(null, "", location.pathname + location.search); } }
  function step(n) {
    const next = projects[(projects.indexOf(current) + n + projects.length) % projects.length];
    history.replaceState({ film: next.id }, "", "#" + next.id);
    fill(next); start();
  }
  addEventListener("popstate", e => { pushed = false; if (dialog.open) hide(); else if (e.state?.film) open(e.state.film, { history: false }); });

  const toggle = () => (video.paused ? start() : video.pause());
  const actions = {
    close, play: toggle, prev: () => step(-1), next: () => step(1),
    mute: () => { video.muted = !video.muted; },
    retry: () => { error.hidden = true; video.load(); start(); },
    full: () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
      else video.webkitEnterFullscreen?.(); // iPhone
    },
  };
  dialog.addEventListener("click", e => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act) actions[act](); else if (e.target === video) toggle();
  });
  dialog.addEventListener("cancel", e => { e.preventDefault(); close(); });
  dialog.addEventListener("keydown", e => {
    wake();
    if (e.target.closest("button,input") && e.key === " ") return;
    if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
    else if (e.key === "m") actions.mute();
    else if (e.key === "f") actions.full();
    else if (e.target !== seek && e.key === "ArrowRight") video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
    else if (e.target !== seek && e.key === "ArrowLeft") video.currentTime = Math.max(0, video.currentTime - 5);
  });

  function paint() {
    const d = video.duration || 0, t = video.currentTime || 0;
    if (!scrubbing) seek.value = d ? (t / d) * 1000 : 0;
    seek.style.setProperty("--p", seek.value / 10 + "%");
    seek.setAttribute("aria-valuetext", `${clock(t)} of ${clock(d)}`);
    $("#now").textContent = clock(t); $("#total").textContent = clock(d);
    dialog.classList.toggle("is-playing", !video.paused);
    dialog.classList.toggle("is-muted", video.muted);
    $("[data-act=play]").setAttribute("aria-label", video.paused ? "Play" : "Pause");
    $("[data-act=mute]").setAttribute("aria-label", video.muted ? "Unmute" : "Mute");
  }
  for (const ev of ["timeupdate", "loadedmetadata", "play", "pause", "ended", "volumechange", "seeked"]) video.addEventListener(ev, paint);
  video.addEventListener("error", () => { if (video.getAttribute("src")) error.hidden = false; });
  seek.addEventListener("input", () => { scrubbing = true; if (video.duration) video.currentTime = (seek.value / 1000) * video.duration; seek.style.setProperty("--p", seek.value / 10 + "%"); });
  seek.addEventListener("change", () => { scrubbing = false; });

  function wake() { stage.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => { if (!video.paused) stage.classList.add("idle"); }, 2400); }
  stage.addEventListener("pointermove", wake); stage.addEventListener("pointerdown", wake);
  video.addEventListener("play", wake); video.addEventListener("pause", wake);

  return { open, ids: projects.map(p => p.id) };
})();
