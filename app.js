/**
 * app.js — HomeTed Real Estates & Кристиян Узунски · Живо архитектурно кино
 * Управлява 6-те текстови ефекта, архитектурния фон, 3D паралакса,
 * кино режима на цял екран, паузата на видеата и синхронизацията с BgGPT.
 */
(function () {
  "use strict";

  const scenes = Array.from(document.querySelectorAll(".scene"));
  const navDots = Array.from(document.querySelectorAll(".ch-dot"));
  const videos = Array.from(document.querySelectorAll(".scene-video"));
  const liveLabel = document.getElementById("live-scene-label");
  const bgBadge = document.getElementById("bg-scene-badge");
  const progressBar = document.getElementById("scroll-progress");
  const replayBtn = document.getElementById("replay-effect-btn");
  const toggleBtn = document.getElementById("toggle-videos-btn");

  let activeSceneIdx = 0;
  let allPaused = false;
  let twTimer = null;

  /* 1. Prepare 3D word-by-word flip elements in Scene 03 */
  document.querySelectorAll(".flip-words").forEach((el) => {
    const raw = (el.getAttribute("data-flip-text") || el.textContent || "").trim();
    const words = raw.split(/\s+/);
    el.innerHTML = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "flip-word";
      span.style.transitionDelay = (0.06 * i).toFixed(2) + "s";
      span.textContent = word;
      el.appendChild(span);
    });
  });

  /* 2. Typewriter runner for Scene 04 */
  function runTypewriter(sceneEl) {
    const target = sceneEl.querySelector(".tw-target");
    if (!target) return;
    const fullText = target.getAttribute("data-tw-text") || target.textContent || "";
    if (twTimer) {
      clearInterval(twTimer);
      twTimer = null;
    }
    target.textContent = "";
    let idx = 0;
    twTimer = setInterval(() => {
      idx += 1;
      target.textContent = fullText.slice(0, idx);
      if (idx >= fullText.length) {
        clearInterval(twTimer);
        twTimer = null;
      }
    }, 34);
  }

  /* 3. Set active scene & atmosphere */
  function setActiveScene(idx) {
    activeSceneIdx = idx;
    const scene = scenes[idx];
    if (!scene) return;
    const sceneName = scene.getAttribute("data-scene-name") || ("Сцена 0" + (idx + 1));
    document.documentElement.setAttribute("data-theme", String(idx));
    if (liveLabel) liveLabel.textContent = sceneName.split("—")[0].trim();
    if (bgBadge) bgBadge.textContent = sceneName;
    navDots.forEach((dot, i) => dot.classList.toggle("active", i === idx));
  }

  /* 4. IntersectionObserver for scroll reveals & live scene tracking */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        const idx = Number(el.getAttribute("data-scene-index") || 0);
        if (entry.isIntersecting) {
          const wasVisible = el.classList.contains("in-view");
          el.classList.add("in-view");
          if (!wasVisible && el.getAttribute("data-effect") === "typewriter") {
            runTypewriter(el);
          }
          if (entry.intersectionRatio >= 0.4) {
            setActiveScene(idx);
          }
        }
      });
    },
    { threshold: [0.2, 0.45, 0.7] }
  );
  scenes.forEach((s) => io.observe(s));

  // Trigger Scene 01 immediately on load
  if (scenes[0]) {
    requestAnimationFrame(() => {
      scenes[0].classList.add("in-view");
      setActiveScene(0);
    });
  }

  /* 5. Chapter navigation dots */
  navDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetId = dot.getAttribute("data-target");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  /* 6. Replay active scene's kinetic text effect */
  function replayActiveEffect() {
    const scene = scenes[activeSceneIdx];
    if (!scene) return;
    scene.classList.remove("in-view");
    void scene.offsetWidth;
    setTimeout(() => {
      scene.classList.add("in-view");
      if (scene.getAttribute("data-effect") === "typewriter") {
        runTypewriter(scene);
      }
    }, 60);
  }
  if (replayBtn) replayBtn.addEventListener("click", replayActiveEffect);

  /* 7. Play / Pause all videos */
  function ensureVideosPlaying() {
    videos.forEach((v) => {
      v.muted = true;
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    });
  }
  ensureVideosPlaying();

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      allPaused = !allPaused;
      toggleBtn.setAttribute("aria-pressed", String(allPaused));
      toggleBtn.textContent = allPaused ? "▶ Старт" : "❚❚ Пауза";
      videos.forEach((v) => {
        if (allPaused) v.pause();
        else {
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      });
    });
  }

  /* 8. Scroll progress bar */
  window.addEventListener(
    "scroll",
    () => {
      if (!progressBar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + "%";
    },
    { passive: true }
  );

  /* 9. Subtle 3D mouse parallax on video frames */
  document.querySelectorAll(".parallax-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) scale(1.012)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg) scale(1)";
    });
  });

  /* 10. Fullscreen Cinema Lightbox */
  const lb = document.getElementById("cinema-lightbox");
  const lbVideo = document.getElementById("lb-video");
  const lbTitle = document.getElementById("lb-title");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  let lbIdx = 0;

  const sceneCatalog = scenes.map((s, i) => ({
    src: `./scene-${i + 1}.mp4`,
    poster: `./poster-${i + 1}.jpg`,
    title: s.getAttribute("data-scene-name") || `Сцена 0${i + 1}`
  }));

  function openLightbox(idx) {
    if (!lb || !lbVideo) return;
    lbIdx = (idx + sceneCatalog.length) % sceneCatalog.length;
    const item = sceneCatalog[lbIdx];
    lbVideo.src = item.src;
    lbVideo.poster = item.poster;
    if (lbTitle) lbTitle.textContent = item.title;
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    const p = lbVideo.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }
  function closeLightbox() {
    if (!lb || !lbVideo) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    lbVideo.pause();
  }

  document.querySelectorAll(".video-frame").forEach((frame) => {
    frame.addEventListener("click", () => {
      const idx = Number(frame.getAttribute("data-lightbox-index") || 0);
      openLightbox(idx);
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => openLightbox(lbIdx - 1));
  if (lbNext) lbNext.addEventListener("click", () => openLightbox(lbIdx + 1));
  if (lb) {
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (!lb || !lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(lbIdx - 1);
    if (e.key === "ArrowRight") openLightbox(lbIdx + 1);
  });

  /* 11. Subtle Architectural Blueprint & Champagne-Bronze Dust Canvas */
  const canvas = document.getElementById("ambient-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let cw = 0, ch = 0;
    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00012 - Math.random() * 0.00022,
      a: 0.14 + Math.random() * 0.34
    }));

    function resize() {
      cw = canvas.width = window.innerWidth;
      ch = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function drawAmbient() {
      ctx.clearRect(0, 0, cw, ch);
      // Faint architectural grid hairlines
      ctx.strokeStyle = "rgba(207, 163, 107, 0.035)";
      ctx.lineWidth = 1;
      const step = 120;
      for (let x = step; x < cw; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, ch);
        ctx.stroke();
      }
      for (let y = step; y < ch; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(cw, y);
        ctx.stroke();
      }
      // Floating champagne-bronze light motes
      motes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -0.02) m.y = 1.02;
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
        ctx.beginPath();
        ctx.arc(m.x * cw, m.y * ch, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 201, 155, ${m.a})`;
        ctx.fill();
      });
      requestAnimationFrame(drawAmbient);
    }
    requestAnimationFrame(drawAmbient);
  }

  /* 12. Initialize gentle BgGPT Cinema Assistant with live scene awareness */
  if (typeof window.initBgGptHomeTedCinema === "function") {
    window.initBgGptHomeTedCinema({
      getSceneName: () => {
        const s = scenes[activeSceneIdx];
        return s ? (s.getAttribute("data-scene-name") || "01 · Основателят") : "01 · Основателят";
      }
    });
  }
})();
