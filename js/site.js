(() => {
  const WA_NUMBER = "5563999796345";
  const BASE_MSG = "Olá, Equipagri! Gostaria de consultar uma peça.";

  // Links de WhatsApp com mensagem pronta (com nome da peça quando houver)
  document.querySelectorAll("[data-wa]").forEach((a) => {
    const item = a.dataset.item;
    const msg = item
      ? `Olá, Equipagri! Gostaria de consultar a disponibilidade de: ${item}.`
      : a.dataset.msg === "foto" ? "Olá, Equipagri! Vou enviar a foto do produto que estou procurando." : BASE_MSG;
    a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Menu móvel
  const toggle = document.querySelector(".navbar__toggle");
  const menu = document.getElementById("menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
  });

  // Sombra na barra fixa
  const navbar = document.querySelector(".navbar");
  const sentinel = document.querySelector(".brandbar");
  new IntersectionObserver(([entry]) => navbar.classList.toggle("is-stuck", !entry.isIntersecting)).observe(sentinel);

  // Item de menu ativo conforme a seção visível
  const links = [...menu.querySelectorAll("a")];
  const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.toggleAttribute("aria-current", l.getAttribute("href") === `#${entry.target.id}`));
      links.forEach((l) => { if (l.hasAttribute("aria-current")) l.setAttribute("aria-current", "true"); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));

  // Filtro de produtos
  const chips = document.querySelectorAll(".chip");
  const cards = document.querySelectorAll("#grid .card");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    cards.forEach((card) => { card.hidden = f !== "all" && card.dataset.brand !== f; });
  }));

  // Horário: destaca o dia de hoje e mostra "Aberto agora" / "Fechado agora" (fuso de Porto Nacional – TO)
  const HOURS = { // minutos desde 00:00
    0: [], 6: [[450, 720]],
    1: [[450, 720], [810, 1080]], 2: [[450, 720], [810, 1080]], 3: [[450, 720], [810, 1080]], 4: [[450, 720], [810, 1080]],
    5: [[450, 720], [780, 1080]],
  };
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Araguaina", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
    const now = Number(parts.hour) * 60 + Number(parts.minute);
    const row = document.querySelector(`.hours tr[data-day="${day}"]`);
    if (row) row.classList.add("is-today");
    const open = (HOURS[day] || []).some(([a, b]) => now >= a && now < b);
    const status = document.getElementById("status");
    status.textContent = open ? "Aberto agora" : "Fechado agora";
    status.className = `status ${open ? "status--open" : "status--closed"}`;
    status.hidden = false;
  } catch (e) { /* sem Intl: tabela continua visível */ }

  document.getElementById("ano").textContent = new Date().getFullYear();
})();
