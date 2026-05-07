const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const imageExtensions = ["webp", "png", "jpg", "jpeg"];

const assetCandidates = {
  portrait: ["davi-bandeira", "davi", "retrato", "perfil", "portrait", "profile", "avatar"],
  stranded: ["header_stranded", "stranded-header", "header-stranded", "stranded"],
  work: ["header_work_adventure", "work-adventure-header", "header-work-adventure", "work-adventure", "work"],
  nomads: [
    "header_nomads_descent",
    "nomads-descent-header",
    "nomads-descent-last-stand-header",
    "header-nomads-descent",
    "nomads-descent",
    "nomads",
  ],
  windowed: ["header_windowed_realms", "windowed-realms-header", "header-windowed-realms", "windowed-realms", "windowed"],
};

function resolveImage(candidates) {
  const paths = candidates.flatMap((name) =>
    imageExtensions.map((extension) => `./assets/${name}.${extension}`)
  );

  return new Promise((resolve) => {
    let index = 0;

    const tryNext = () => {
      if (index >= paths.length) {
        resolve("");
        return;
      }

      const path = paths[index];
      index += 1;

      const image = new Image();
      image.onload = () => resolve(path);
      image.onerror = tryNext;
      image.src = path;
    };

    tryNext();
  });
}

async function setupAssets() {
  const targets = $$("[data-asset]");
  if (!targets.length) return;

  const cache = new Map();

  await Promise.all(
    targets.map(async (target) => {
      const key = target.dataset.asset;
      const candidates = assetCandidates[key];
      if (!candidates) return;

      if (!cache.has(key)) {
        cache.set(key, resolveImage(candidates));
      }

      const path = await cache.get(key);
      if (!path) return;

      target.style.setProperty("--asset-url", `url("${path}")`);
      target.classList.add("has-image");
    })
  );
}

function setupMobileNav() {
  const toggle = $("[data-nav-toggle]");
  const links = $("[data-nav-links]");
  if (!toggle || !links) return;

  const setOpen = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    links.setAttribute("data-open", String(open));
  };

  setOpen(false);

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  links.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-nav-links]")) return;
    if (event.target.closest("[data-nav-toggle]")) return;
    setOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) setOpen(false);
  });
}

function setupProjectFilters() {
  const filterButtons = $$("[data-filter]");
  const projectCards = $$("[data-project]");
  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((item) => item.setAttribute("aria-selected", "false"));
      button.setAttribute("aria-selected", "true");

      projectCards.forEach((card) => {
        const shouldShow = filter === "all" || card.dataset.project === filter;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });
}

function setupReveal() {
  const items = $$(".reveal");
  if (!items.length) return;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-in"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((item) => observer.observe(item));
}

function setupScrollButtons() {
  const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");

  $$("[data-scroll-to-top]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault?.();
      window.scrollTo({ top: 0, left: 0, behavior: scrollBehavior() });
    });
  });

  $$("[data-scroll]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.getAttribute("data-scroll");
      const element = target ? $(target) : null;
      if (element) element.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    });
  });
}

function setupParallax() {
  const root = $("[data-parallax]");
  const layers = root ? $$("[data-parallax-layer]", root) : [];
  if (!root || !layers.length || prefersReducedMotion()) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let raf = 0;

  const start = () => {
    if (!raf) raf = window.requestAnimationFrame(tick);
  };

  const tick = () => {
    raf = 0;
    const scroll = window.scrollY || 0;

    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;

    layers.forEach((layer) => {
      const speed = Number(layer.getAttribute("data-speed") || "0.2");
      const moveX = currentX * 14 * speed;
      const moveY = currentY * 10 * speed - scroll * speed * 0.06;
      layer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
    });

    if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
      start();
    }
  };

  window.addEventListener(
    "mousemove",
    (event) => {
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      targetX = (event.clientX / width) * 2 - 1;
      targetY = (event.clientY / height) * 2 - 1;
      start();
    },
    { passive: true }
  );

  window.addEventListener("scroll", start, { passive: true });
  start();
}

setupMobileNav();
setupProjectFilters();
setupReveal();
setupScrollButtons();
setupParallax();
setupAssets();
