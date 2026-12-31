const galeria = [
  { src: "img/work-04.jpg", title: "Diseño en mohicano" },
  { src: "img/work-03.jpg", title: "Med fade comprimido" },
  { src: "img/work-08.jpg", title: "Platinado global" },
  { src: "img/work-05.jpg", title: "Burst fade + mascarilla" },
  { src: "img/work-07.jpg", title: "Low fade con diseño libre" },
  { src: "img/work-06.jpg", title: "Mullet clásico niño" },
  { src: "img/work-10.jpg", title: "Diseños personalizados" },
  { src: "img/work-12.jpg", title: "Mod cut" },
  { src: "img/work-11.jpg", title: "Low fade" },
  { src: "img/work-02.jpg", title: "Mullet" },
];

const state = {
  negocio: null,
  agenda: null,
  cortes: [],
  extras: [],
  servicios: [],
  promociones: [],
  promoFiltro: "Todas",
  servicio: "",
  promo: "",
  fecha: "",
  hora: "",
  nombre: "",
  telefono: "",
  nota: "",
  whatsapp: "",
  cutIndex: 0,
};

const loader = document.getElementById("loader");
const nav = document.getElementById("nav");
const cursor = document.getElementById("cursor");
const cursorDot = document.getElementById("cursorDot");
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
const chatLog = document.getElementById("chatLog");
const chatActions = document.getElementById("chatActions");
const bgVideos = [...document.querySelectorAll(".bg-video")];
let activeBg = "shop";

function playBg(video) {
  if (!video) return;
  video.muted = true;
  video.playsInline = true;
  const attempt = video.play();
  if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
}

function setBackground(name) {
  if (!name || name === activeBg) {
    playBg(bgVideos.find((video) => video.dataset.bg === activeBg));
    return;
  }
  activeBg = name;
  bgVideos.forEach((video) => {
    const on = video.dataset.bg === name;
    video.classList.toggle("on", on);
    if (on) playBg(video);
    else video.pause();
  });
}

function pageOrigin() {
  return typeof elvanPageOrigin === "function" ? elvanPageOrigin() : window.location.origin;
}

function cutPageUrl(id) {
  return typeof elvanCutUrl === "function" ? elvanCutUrl(id) : `${pageOrigin()}/corte/${id}`;
}

function cutPageHref(id) {
  return typeof elvanCutHref === "function" ? elvanCutHref(id) : `corte.html?id=${encodeURIComponent(id)}`;
}

function assetUrl(path) {
  return typeof elvanAsset === "function" ? elvanAsset(path) : path;
}

function paintQr(el, text, size = 140) {
  if (!el || typeof QRCode === "undefined") return;
  el.innerHTML = "";
  new QRCode(el, {
    text,
    width: size,
    height: size,
    colorDark: "#1a1200",
    colorLight: "#fff6d8",
    correctLevel: QRCode.CorrectLevel.H,
  });
}

function bindOrbit() {
  const stage = document.getElementById("orbitStage");
  const ring = document.getElementById("orbitRing");
  if (!stage || !ring) return;
  const cards = [...ring.children];
  cards.forEach((card, index) => card.style.setProperty("--i", String(index)));
  let angle = 0;
  let dragging = false;
  let moved = false;
  let lastX = 0;
  let auto = true;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const featureVideo = document.getElementById("machineFeatureVideo");
  const featureImg = document.getElementById("machineFeatureImg");
  const featureTitle = document.getElementById("machineFeatureTitle");

  function showMachine(card) {
    if (!card || !featureTitle) return;
    const kind = card.dataset.kind;
    const src = card.dataset.src;
    const title = card.dataset.title || "Máquina de corte";
    featureTitle.textContent = title;
    if (kind === "video" && featureVideo) {
      if (featureImg) featureImg.hidden = true;
      featureVideo.hidden = false;
      featureVideo.play().catch(() => {});
      return;
    }
    if (featureVideo) {
      featureVideo.pause();
      featureVideo.hidden = true;
    }
    if (featureImg && src) {
      featureImg.hidden = false;
      featureImg.src = src;
      featureImg.alt = title;
    }
  }

  function render() {
    ring.style.transform = `rotateY(${angle}deg)`;
  }

  function tick() {
    if (!reduce && auto && !dragging) angle -= 0.16;
    render();
    requestAnimationFrame(tick);
  }
  tick();

  stage.addEventListener("pointerdown", (event) => {
    dragging = true;
    moved = false;
    auto = false;
    lastX = event.clientX;
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    if (Math.abs(event.clientX - lastX) > 4) moved = true;
    angle += (event.clientX - lastX) * 0.28;
    lastX = event.clientX;
  });
  stage.addEventListener("click", (event) => {
    if (moved) return;
    const card = event.target.closest(".orbit-card");
    if (card) showMachine(card);
  });
  const stopDrag = () => {
    dragging = false;
    window.setTimeout(() => { auto = true; }, 1600);
  };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
}

function bindBackgroundVideos() {
  bgVideos.forEach((video) => {
    video.muted = true;
    video.setAttribute("playsinline", "");
  });
  playBg(bgVideos.find((video) => video.dataset.bg === "shop"));

  const zones = [...document.querySelectorAll("[data-bg]")];
  const observerBg = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible?.target?.dataset?.bg) setBackground(visible.target.dataset.bg);
  }, { threshold: [0.28, 0.5, 0.72] });
  zones.forEach((zone) => observerBg.observe(zone));

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) bgVideos.forEach((video) => video.pause());
    else playBg(bgVideos.find((video) => video.dataset.bg === activeBg));
  });
}

function hideLoader() { loader.classList.add("hide"); }
window.addEventListener("load", () => setTimeout(hideLoader, 700));
setTimeout(hideLoader, 2400);

window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 20));
document.getElementById("navToggle").addEventListener("click", () => nav.classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => nav.classList.remove("open"));
});

let mouseX = innerWidth / 2;
let mouseY = innerHeight / 2;
let glowX = mouseX;
let glowY = mouseY;
addEventListener("mousemove", (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
  cursorDot.style.left = `${mouseX}px`;
  cursorDot.style.top = `${mouseY}px`;
});
function animateCursor() {
  glowX += (mouseX - glowX) * 0.12;
  glowY += (mouseY - glowY) * 0.12;
  cursor.style.left = `${glowX}px`;
  cursor.style.top = `${glowY}px`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

function bindCursorHover() {
  document.querySelectorAll("a, button, .gallery-item, input, textarea, .choice, .cut-option").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("grow"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("grow"));
  });
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("in");
  });
}, { threshold: 0.16 });

function observeReveals() {
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

function bindTilt() {
  document.querySelectorAll(".tilt, .promo-card, .service-card, .gallery-item").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function resizeCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
const dots = Array.from({ length: 48 }, () => ({
  x: Math.random() * innerWidth,
  y: Math.random() * innerHeight,
  r: Math.random() * 1.6 + 0.4,
  s: Math.random() * 0.35 + 0.08,
}));
function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  dots.forEach((dot) => {
    dot.y -= dot.s;
    if (dot.y < -4) dot.y = canvas.height + 4;
    ctx.beginPath();
    ctx.fillStyle = "rgba(255,210,74,.55)";
    ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
resizeCanvas();
addEventListener("resize", resizeCanvas);
drawParticles();

function localISO(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatPhone(telefono) {
  const digits = String(telefono || "").replace(/\D/g, "").slice(-9);
  return digits.length === 9 ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` : digits;
}

function handleFromUrl(url, fallback) {
  try {
    const path = new URL(url).pathname.replace(/\/$/, "");
    const handle = path.split("/").filter(Boolean).pop() || fallback;
    return handle.startsWith("@") ? handle : `@${handle.replace(/^@/, "")}`;
  } catch {
    return fallback;
  }
}

function toMinutes(hora) {
  const [h, m] = String(hora || "00:00").split(":").map(Number);
  return h * 60 + m;
}

function applyNegocio(info, agenda) {
  if (!info) return;
  state.negocio = info;
  state.agenda = agenda || state.agenda;
  const phone = formatPhone(info.telefono);
  const today = agenda?.dias?.[String(new Date().getDay())];
  document.title = `${info.nombre} | ${info.slogan} · Cusco`;
  document.getElementById("heroFrase").textContent = `${info.frase} Sin cola. Sin llamada. Solo un look nítido.`;
  document.getElementById("heroHorario").textContent = today ? `${today.inicio} – ${today.fin}` : "Cerrado";
  document.getElementById("heroDias").textContent = info.horario;
  document.getElementById("heroTelefono").textContent = phone;
  document.getElementById("estudioCopy").textContent = `${info.nombre} trabaja fades, diseños, barba, cortes de niño y platinado en ${info.direccion}.`;
  document.getElementById("ubicacionTitulo").textContent = info.direccion;
  document.getElementById("locNombre").textContent = info.nombre;
  document.getElementById("locDireccion").innerHTML = `${info.direccion}<br />${info.ciudad}`;
  document.getElementById("locHorario").textContent = info.horario;
  document.getElementById("locTelefono").textContent = phone;
  document.getElementById("locTelefono").href = `tel:+${info.telefonoIntl}`;
  document.getElementById("locTiktok").href = info.tiktok;
  document.getElementById("locTiktok").textContent = handleFromUrl(info.tiktok, "@elvan.barbers");
  document.getElementById("locInstagram").href = info.instagram;
  document.getElementById("locInstagram").textContent = handleFromUrl(info.instagram, "@elvanbarbers");
  document.getElementById("locMaps").href = info.maps;
  document.getElementById("locMapa").src = `https://maps.google.com/maps?q=${info.coords.lat},${info.coords.lng}&z=16&output=embed`;
  document.getElementById("footerNombre").textContent = info.nombre;
  document.getElementById("footerSlogan").textContent = `${info.slogan} · Cusco`;
  document.getElementById("footerFrase").textContent = info.frase;
  document.getElementById("footerTiktok").href = info.tiktok;
  document.getElementById("footerInstagram").href = info.instagram;
  document.querySelectorAll("[data-wa]").forEach((link) => {
    const text = encodeURIComponent(`Hola ${info.nombre}, quiero reservar una cita.`);
    link.href = `${info.whatsapp}?text=${text}`;
  });
}

function updateEstado() {
  const now = new Date();
  const day = state.agenda?.dias?.[String(now.getDay())];
  if (!day || !day.abierto) {
    document.getElementById("estadoLocal").textContent = "Cerrado hoy";
    return;
  }
  const minutes = now.getHours() * 60 + now.getMinutes();
  const open = minutes >= toMinutes(day.inicio) && minutes < toMinutes(day.fin);
  document.getElementById("estadoLocal").textContent = open ? "Abierto ahora" : "Cerrado ahora";
}

function promoEtiquetas() {
  return ["Todas", ...new Set(state.promociones.map((promo) => promo.etiqueta).filter(Boolean))];
}

function renderPromoFilters() {
  const box = document.getElementById("promoFilters");
  if (!box) return;
  box.innerHTML = promoEtiquetas().map((etiqueta) => `
    <button type="button" data-filtro="${etiqueta}" class="${etiqueta === state.promoFiltro ? "on" : ""}">${etiqueta}</button>
  `).join("");
}

function renderPromos() {
  const grid = document.getElementById("promoGrid");
  const lista = state.promociones.filter((promo) => state.promoFiltro === "Todas" || promo.etiqueta === state.promoFiltro);
  const banner = document.getElementById("promoBannerText");
  const destacadas = state.promociones.filter((promo) => promo.destacada).slice(0, 4).map((promo) => promo.titulo);
  if (banner) {
    banner.textContent = destacadas.length
      ? `${destacadas.join(" · ")}. Confirma precio y vigencia por WhatsApp.`
      : "Cortes, fades, barba, niño, platinado y combos. Confirma por WhatsApp.";
  }
  const trustPromos = document.querySelector(".trust-grid article:nth-child(3) strong");
  if (trustPromos) trustPromos.textContent = String(state.promociones.length);
  grid.innerHTML = lista.map((promo) => `
    <article class="promo-card reveal tilt">
      <div>
        <span>${promo.etiqueta || "Promo"}</span>
        <h3>${promo.titulo}</h3>
        <p>${promo.detalle}</p>
        <small>${promo.vigencia || "Consulta vigencia por WhatsApp"}</small>
      </div>
      <button type="button" data-promo="${promo.titulo}" data-servicio="${promo.servicio || promo.titulo}">Reservar esta promo</button>
    </article>
  `).join("") || `<p class="section-sub">Pronto habrá nuevas promociones.</p>`;
  observeReveals();
  bindTilt();
  bindCursorHover();
}

function renderServices() {
  document.getElementById("serviceGrid").innerHTML = state.servicios.map((item, index) => `
    <article class="service-card reveal tilt">
      <div>
        <span>${String(index + 1).padStart(2, "0")}</span>
        <h3>${item.nombre}</h3>
        <p>${item.detalle}</p>
      </div>
      <a href="#reserva" data-servicio="${item.nombre}">Reservar este servicio</a>
      ${state.promociones.find((promo) => promo.servicio === item.nombre) ? `<small>Promo: ${state.promociones.find((promo) => promo.servicio === item.nombre).titulo}</small>` : ""}
    </article>
  `).join("");
}

function hideCutQr() {
  const box = document.getElementById("cutQrBox");
  const reveal = document.getElementById("cutQrReveal");
  const toggle = document.getElementById("cutQrToggle");
  if (!box || !reveal || !toggle) return;
  box.classList.remove("open");
  reveal.hidden = true;
  toggle.textContent = "Mostrar QR";
}

function showCutQr() {
  const corte = state.cortes[state.cutIndex];
  const box = document.getElementById("cutQrBox");
  const reveal = document.getElementById("cutQrReveal");
  const toggle = document.getElementById("cutQrToggle");
  if (!corte || !box || !reveal || !toggle) return;
  paintQr(document.getElementById("cutQr"), cutPageUrl(corte.id), 128);
  box.classList.add("open");
  reveal.hidden = false;
  toggle.textContent = "Ocultar QR";
}

function toggleQrCard(button) {
  const card = button.closest(".qr-card");
  const reveal = card?.querySelector(".qr-reveal");
  const qrBox = card?.querySelector("[data-qr]");
  if (!card || !reveal || !qrBox) return;
  const opening = reveal.hidden;
  if (opening) {
    paintQr(qrBox, cutPageUrl(qrBox.dataset.qr), 140);
    reveal.hidden = false;
    button.textContent = "Ocultar QR";
  } else {
    reveal.hidden = true;
    button.textContent = "Mostrar QR";
  }
}

function renderQrGrid() {
  const grid = document.getElementById("qrGrid");
  if (!grid) return;
  grid.innerHTML = state.cortes.map((corte) => `
    <article class="qr-card reveal">
      <img class="qr-photo" src="${assetUrl(corte.img)}" alt="${corte.nombre}" />
      <h3>${corte.nombre}</h3>
      <button class="btn btn-gold qr-toggle" type="button" data-qr-toggle="${corte.id}">Mostrar QR</button>
      <div class="qr-reveal" hidden>
        <div class="qr-box" data-qr="${corte.id}"></div>
        <a href="${cutPageHref(corte.id)}">Abrir página del corte</a>
      </div>
    </article>
  `).join("");
}

function renderGallery() {
  document.getElementById("galleryGrid").innerHTML = galeria.map((item) => `
    <figure class="gallery-item reveal tilt" data-src="${item.src}" data-title="${item.title}">
      <img src="${item.src}" alt="${item.title} en ELVAN BARBER'S" loading="lazy" />
      <figcaption>${item.title}</figcaption>
    </figure>
  `).join("");
}

function renderCutMenu() {
  document.getElementById("cutMenu").innerHTML = `
    <p>HAIRCUT SELECT</p>
    ${state.cortes.map((corte, index) => `
      <button class="cut-option ${index === state.cutIndex ? "on" : ""}" type="button" data-cut="${index}">
        <span>${corte.nombre}</span>
        <small>${String(index + 1).padStart(2, "0")}</small>
      </button>
    `).join("")}
  `;
}

function showCut(index) {
  const corte = state.cortes[index];
  if (!corte) return;
  state.cutIndex = index;
  const preview = document.querySelector(".cut-preview");
  preview.classList.add("swap");
  setTimeout(() => {
    document.getElementById("cutImage").src = assetUrl(corte.img);
    document.getElementById("cutImage").alt = `Así queda el ${corte.nombre}`;
    document.getElementById("cutTag").textContent = `${String(index + 1).padStart(2, "0")} · ${index === 0 ? "CLÁSICO" : "PERÚ"}`;
    document.getElementById("cutName").textContent = corte.nombre;
    document.getElementById("cutDetail").textContent = corte.detalle;
    const pageUrl = cutPageUrl(corte.id);
    document.getElementById("cutPageLink").href = cutPageHref(corte.id);
    document.getElementById("cutQrLink").href = cutPageHref(corte.id);
    hideCutQr();
    preview.classList.remove("swap");
    renderCutMenu();
    bindCursorHover();
  }, 220);
}

function addChat(text, who = "bot") {
  const bubble = document.createElement("div");
  bubble.className = `chat-msg ${who}`;
  bubble.textContent = text;
  chatLog.appendChild(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function setActions(html) {
  chatActions.innerHTML = html;
  bindCursorHover();
}

function resetChat() {
  chatLog.innerHTML = "";
  document.getElementById("formMsg").textContent = "";
  addChat(`Hola 👋 Bienvenido a ${state.negocio?.nombre || "ELVAN BARBER'S"}.\nElige en qué te podemos ayudar hoy.`);
  setActions(`
    <button type="button" data-chat="agendar">Agendar cita</button>
    <button type="button" data-chat="cortes">Ver cortes</button>
    <button type="button" data-chat="ubicacion">Ver ubicación</button>
  `);
}

function askService() {
  addChat("Agendar cita", "me");
  addChat("Perfecto. ¿Qué corte o servicio te haces?");
  const options = [
    ...state.promociones.map((promo) => ({ nombre: promo.titulo, promo: promo.titulo })),
    ...state.servicios.map((item) => ({ nombre: item.nombre })),
  ];
  setActions(options.map((item) => `
    <button type="button" data-servicio="${item.nombre}" data-promo="${item.promo || ""}">${item.nombre}</button>
  `).join(""));
}

function askDate() {
  addChat(state.servicio, "me");
  addChat("¿Qué día te queda mejor?");
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    return date;
  });
  setActions(days.map((date) => {
    const iso = localISO(date);
    const label = date.toLocaleDateString("es-PE", { weekday: "short", day: "numeric", month: "short" });
    return `<button type="button" data-fecha="${iso}">${label}</button>`;
  }).join(""));
}

async function askSlots(fecha) {
  state.fecha = fecha;
  addChat(fecha, "me");
  addChat("Estos son los horarios libres:");
  const data = typeof elvanLoadSlots === "function"
    ? await elvanLoadSlots(fecha, state.agenda)
    : await (await fetch(`/api/disponibilidad?fecha=${fecha}`)).json();
  if (!data.slots || !data.slots.length) {
    addChat("Ese día ya no hay cupos. Elige otra fecha.");
    askDate();
    return;
  }
  setActions(`<div class="slot-grid">${data.slots.map((hora) => `<button type="button" data-hora="${hora}">${hora}</button>`).join("")}</div>`);
}

function askDatos() {
  addChat(state.hora, "me");
  addChat("Listo. Déjame tu nombre y WhatsApp para confirmar.");
  setActions(`
    <input id="bookNombre" maxlength="80" placeholder="Tu nombre" />
    <input id="bookTelefono" maxlength="20" placeholder="9XXXXXXXX" />
    <textarea id="bookNota" rows="2" maxlength="240" placeholder="Nota opcional"></textarea>
    <button type="button" id="bookSend">Confirmar y abrir WhatsApp</button>
  `);
}

async function sendReserva() {
  const msg = document.getElementById("formMsg");
  state.nombre = document.getElementById("bookNombre").value;
  state.telefono = document.getElementById("bookTelefono").value;
  state.nota = document.getElementById("bookNota").value;
  msg.classList.remove("error");
  msg.textContent = "Guardando tu cita...";
  try {
    const data = typeof elvanSendReserva === "function"
      ? await elvanSendReserva(state)
      : await (async () => {
          const response = await fetch("/api/reserva", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(state),
          });
          const payload = await response.json();
          if (!response.ok || !payload.ok) throw new Error(payload.error || "No se pudo crear la reserva.");
          return payload;
        })();
    if (!data.ok) throw new Error(data.error || "No se pudo crear la reserva.");
    state.whatsapp = data.whatsapp;
    addChat(`${state.nombre}\n${state.telefono}`, "me");
    addChat(`Listo ${state.nombre}, tu reserva quedó agendada para el ${state.fecha} a las ${state.hora}.\n${state.servicio}\n${state.negocio?.direccion || "Av. La Cultura, paradero San Juan"}.${data.meta?.enviado ? "\nTambién te enviamos la confirmación por WhatsApp Meta." : ""}`);
    setActions(`
      <a class="btn btn-gold" id="waLink" href="${data.whatsapp}" target="_blank" rel="noopener">Abrir WhatsApp y confirmar</a>
      <button type="button" data-chat="reiniciar">Agendar otra cita</button>
    `);
    msg.textContent = "";
    window.open(data.whatsapp, "_blank", "noopener");
  } catch (error) {
    msg.classList.add("error");
    msg.textContent = error.message;
  }
}

function startBooking(servicio, promo = "") {
  state.servicio = servicio;
  state.promo = promo;
  document.getElementById("reserva").scrollIntoView({ behavior: "smooth" });
  chatLog.innerHTML = "";
  addChat(`Hola 👋 Bienvenido a ${state.negocio?.nombre || "ELVAN BARBER'S"}.`);
  askDate();
}

document.getElementById("cutMenu").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-cut]");
  if (!btn) return;
  showCut(Number(btn.dataset.cut));
});

document.getElementById("cutBook").addEventListener("click", () => {
  const corte = state.cortes[state.cutIndex];
  if (corte) startBooking(corte.nombre);
});

document.getElementById("cutQrToggle").addEventListener("click", () => {
  const reveal = document.getElementById("cutQrReveal");
  if (reveal.hidden) showCutQr();
  else hideCutQr();
  bindCursorHover();
});

document.getElementById("qrGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-qr-toggle]");
  if (!button) return;
  toggleQrCard(button);
  bindCursorHover();
});

document.getElementById("promoFilters").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-filtro]");
  if (!btn) return;
  state.promoFiltro = btn.dataset.filtro;
  renderPromoFilters();
  renderPromos();
});

document.getElementById("promoGrid").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-promo]");
  if (!btn) return;
  startBooking(btn.dataset.servicio || btn.dataset.promo, btn.dataset.promo);
});

document.getElementById("serviceGrid").addEventListener("click", (event) => {
  const link = event.target.closest("[data-servicio]");
  if (!link) return;
  event.preventDefault();
  startBooking(link.dataset.servicio);
});

chatActions.addEventListener("click", async (event) => {
  const chatBtn = event.target.closest("[data-chat]");
  if (chatBtn) {
    if (chatBtn.dataset.chat === "agendar") askService();
    if (chatBtn.dataset.chat === "cortes") {
      addChat("Ver cortes", "me");
      document.getElementById("cortes").scrollIntoView({ behavior: "smooth" });
    }
    if (chatBtn.dataset.chat === "ubicacion") {
      addChat("Ver ubicación", "me");
      addChat(`Estamos en ${state.negocio?.direccion || "Av. La Cultura, paradero San Juan"}, ${state.negocio?.ciudad || "Cusco"}.`);
      document.getElementById("ubicacion").scrollIntoView({ behavior: "smooth" });
    }
    if (chatBtn.dataset.chat === "reiniciar") resetChat();
    return;
  }
  const serviceBtn = event.target.closest("[data-servicio]");
  if (serviceBtn) {
    state.servicio = serviceBtn.dataset.servicio;
    state.promo = serviceBtn.dataset.promo || "";
    askDate();
    return;
  }
  const dateBtn = event.target.closest("[data-fecha]");
  if (dateBtn) {
    await askSlots(dateBtn.dataset.fecha);
    return;
  }
  const hourBtn = event.target.closest("[data-hora]");
  if (hourBtn) {
    state.hora = hourBtn.dataset.hora;
    askDatos();
    return;
  }
  if (event.target.id === "bookSend") await sendReserva();
});

document.getElementById("galleryGrid").addEventListener("click", (event) => {
  const item = event.target.closest(".gallery-item");
  if (!item) return;
  const lightbox = document.getElementById("lightbox");
  lightbox.hidden = false;
  document.getElementById("lightboxImg").src = item.dataset.src;
  document.getElementById("lightboxCap").textContent = item.dataset.title;
});
document.getElementById("lightboxClose").addEventListener("click", () => {
  document.getElementById("lightbox").hidden = true;
});
document.getElementById("lightbox").addEventListener("click", (event) => {
  if (event.target.id === "lightbox") event.currentTarget.hidden = true;
});

async function boot() {
  bindBackgroundVideos();
  const data = typeof elvanLoadNegocio === "function"
    ? await elvanLoadNegocio()
    : await (await fetch("/api/negocio")).json();
  state.cortes = data.cortes || [];
  state.extras = data.extras || [];
  state.servicios = data.servicios || [];
  state.promociones = data.promociones || [];
  applyNegocio(data.negocio, data.agenda);
  renderCutMenu();
  const params = new URLSearchParams(location.search);
  const wanted = params.get("corte");
  const wantedIndex = Math.max(0, state.cortes.findIndex((corte) => corte.id === wanted));
  showCut(wantedIndex);
  renderQrGrid();
  renderPromoFilters();
  renderPromos();
  renderServices();
  renderGallery();
  resetChat();
  bindOrbit();
  observeReveals();
  bindTilt();
  bindCursorHover();
  updateEstado();
  if (wanted && params.get("reservar") === "1" && state.cortes[wantedIndex]) {
    startBooking(state.cortes[wantedIndex].nombre);
  }
}

boot();
