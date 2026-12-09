/* ============================================================
   Portfolio behaviour: plain JavaScript, no dependencies.
   1. Animated starfield (twinkling stars + shooting stars)
   2. Scroll-reveal for cards
   3. Scroll-spy: shifts the sky tint + nav highlight per panel
   4. Night / Day toggle (choice remembered in localStorage)
   5. Footer year
   All heavy movement is disabled for prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Scroll reveal ---------- */
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("revealed"); });
  }

  /* ---------- Scroll-spy ----------
     The page scrolls continuously through panels. Whichever panel
     crosses the middle band of the viewport lends its tint
     (data-theme) to the page background and lights up its nav link,
     so each panel feels like a different page as you arrive. */
  var navLinks = document.querySelectorAll("[data-nav]");

  function setActivePanel(panel) {
    var theme = panel.getAttribute("data-theme");
    if (theme) document.body.setAttribute("data-page", theme);
    navLinks.forEach(function (link) {
      var on = link.getAttribute("data-nav") === panel.id;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActivePanel(entry.target);
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("[data-theme]").forEach(function (panel) {
      spyObserver.observe(panel);
    });
  } else {
    var homePanel = document.getElementById("home");
    if (homePanel) setActivePanel(homePanel);
  }

  /* ---------- Night / Day toggle ----------
     Day mode is the .day class on <html> (set early by an inline
     script in <head> when a saved choice exists). Toggling pauses
     the starfield in day mode and resumes it at night. */
  var themeToggle = document.getElementById("theme-toggle");

  function syncThemeToggle() {
    if (!themeToggle) return;
    var isDay = document.documentElement.classList.contains("day");
    var label = isDay ? "Switch to night mode" : "Switch to day mode";
    themeToggle.setAttribute("aria-pressed", String(isDay));
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var isDay = document.documentElement.classList.toggle("day");
      try { localStorage.setItem("theme", isDay ? "day" : "night"); } catch (e) {}
      syncThemeToggle();
      if (isDay) {
        cancelAnimationFrame(rafId);
        rafId = null;
        if (ctx) ctx.clearRect(0, 0, width, height);
      } else if (reducedMotion) {
        drawFrame(0);
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    });
  }
  syncThemeToggle();

  /* ---------- Celestial starfield ---------- */
  var canvas = document.getElementById("stars");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  var stars = [];
  var shootingStar = null;
  var nextShootAt = 0;
  var rafId = null;
  var width = 0, height = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedStars();
    if (reducedMotion && !document.documentElement.classList.contains("day")) drawFrame(0);
  }

  function seedStars() {
    var count = Math.min(190, Math.floor((width * height) / 9000));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() < 0.12 ? 1.7 : Math.random() * 1.1 + 0.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.012,
        big: Math.random() < 0.06
      });
    }
  }

  function spawnShootingStar(now) {
    shootingStar = {
      x: Math.random() * width * 0.7 + width * 0.15,
      y: Math.random() * height * 0.3,
      vx: -(5 + Math.random() * 4),
      vy: 2.4 + Math.random() * 1.8,
      life: 1
    };
    nextShootAt = now + 5000 + Math.random() * 7000;
  }

  function drawShootingStar() {
    if (!shootingStar) return;
    var s = shootingStar;
    var tail = 110;
    var grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * tail / 6, s.y - s.vy * tail / 6);
    grad.addColorStop(0, "rgba(255,255,255," + (0.9 * s.life) + ")");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * tail / 6, s.y - s.vy * tail / 6);
    ctx.stroke();
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < stars.length; i++) {
      var star = stars[i];
      var twinkle = reducedMotion ? 0.85 : 0.55 + 0.45 * Math.sin(star.phase + now * star.speed);
      ctx.globalAlpha = Math.max(0.12, twinkle);
      ctx.fillStyle = star.big ? "#dbeafe" : "#ffffff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();

      if (star.big) { // sparkle cross on the brightest stars
        ctx.globalAlpha = Math.max(0.12, twinkle) * 0.7;
        ctx.strokeStyle = "#bfdbfe";
        ctx.lineWidth = 1;
        var len = star.r * 4;
        ctx.beginPath();
        ctx.moveTo(star.x - len, star.y); ctx.lineTo(star.x + len, star.y);
        ctx.moveTo(star.x, star.y - len); ctx.lineTo(star.x, star.y + len);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    if (!reducedMotion) {
      if (!shootingStar && now > nextShootAt) spawnShootingStar(now);
      if (shootingStar) {
        drawShootingStar();
        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.life -= 0.012;
        if (shootingStar.life <= 0 || shootingStar.x < -160 || shootingStar.y > height + 160) {
          shootingStar = null;
        }
      }
    }
  }

  function loop(now) {
    drawFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  resize();
  nextShootAt = 3500; // first shooting star arrives soon after page load
  window.addEventListener("resize", resize);

  if (!reducedMotion && !document.documentElement.classList.contains("day")) {
    rafId = requestAnimationFrame(loop);
    // Pause while the tab is hidden so nothing burns battery off-screen.
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId && !document.documentElement.classList.contains("day")) {
        rafId = requestAnimationFrame(loop);
      }
    });
  }

  /* ---------- Gentle nebula parallax (mouse only, desktop only) ---------- */
  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    var ticking = false;
    window.addEventListener("mousemove", function (e) {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var x = e.clientX / window.innerWidth - 0.5;
        var y = e.clientY / window.innerHeight - 0.5;
        document.documentElement.style.setProperty("--mx", x.toFixed(3));
        document.documentElement.style.setProperty("--my", y.toFixed(3));
        ticking = false;
      });
    }, { passive: true });
  }
})();
