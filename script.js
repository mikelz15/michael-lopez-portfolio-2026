document.getElementById("year").textContent = String(new Date().getFullYear());

const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bar = document.querySelector(".read-progress");

function onScroll() {
  if (!bar) return;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const progress = height > 0 ? window.scrollY / height : 0;
  bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, progress)) + ")";
}

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

document.querySelectorAll("[data-count]").forEach((node) => {
  const target = Number(node.dataset.count);
  const prefix = node.dataset.prefix || "";
  const suffix = node.dataset.suffix || "";
  if (!Number.isFinite(target) || reduce) return;

  const format = (value) => {
    const rounded = target >= 100 ? Math.round(value).toLocaleString("en-US") : String(Math.round(value));
    return prefix + rounded + suffix;
  };

  node.textContent = format(0);
  const start = performance.now();
  const duration = 900;

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = format(target * eased);
    if (t < 1) requestAnimationFrame(tick);
  }

  const stats = node.closest(".hero-stats");
  if (!stats || !("IntersectionObserver" in window)) {
    requestAnimationFrame(tick);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    requestAnimationFrame(tick);
  }, { threshold: 0.4 });
  observer.observe(stats);
});

const stage = document.querySelector("[data-quote-stage]");
if (stage) {
  const quotes = Array.from(stage.querySelectorAll(".quote-card"));
  const count = stage.querySelector("[data-quote-count]");
  let index = 0;
  let timer = 0;

  function show(next) {
    index = (next + quotes.length) % quotes.length;
    quotes.forEach((quote, i) => {
      const on = i === index;
      quote.classList.toggle("is-on", on);
      quote.hidden = !on;
    });
    if (count) count.textContent = (index + 1) + " / " + quotes.length;
  }

  function arm() {
    window.clearInterval(timer);
    if (reduce || quotes.length < 2) return;
    timer = window.setInterval(() => show(index + 1), 8000);
  }

  stage.querySelector("[data-quote='prev']")?.addEventListener("click", () => {
    show(index - 1);
    arm();
  });
  stage.querySelector("[data-quote='next']")?.addEventListener("click", () => {
    show(index + 1);
    arm();
  });
  stage.addEventListener("mouseenter", () => window.clearInterval(timer));
  stage.addEventListener("mouseleave", arm);
  stage.addEventListener("focusin", () => window.clearInterval(timer));
  stage.addEventListener("focusout", arm);

  stage.classList.add("is-ready");
  show(0);
  arm();
}
