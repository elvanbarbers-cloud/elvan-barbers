const galeria = [
  { src: "/img/work-04.jpg", title: "Diseño en mohicano" },
  { src: "/img/work-03.jpg", title: "Med fade comprimido" },
  { src: "/img/work-08.jpg", title: "Platinado global" },
  { src: "/img/work-05.jpg", title: "Burst fade + mascarilla" },
  { src: "/img/work-07.jpg", title: "Low fade con diseño libre" },
  { src: "/img/work-06.jpg", title: "Mullet clásico niño" },
  { src: "/img/work-10.jpg", title: "Diseños personalizados" },
  { src: "/img/work-12.jpg", title: "Mod cut" },
  { src: "/img/work-11.jpg", title: "Low fade" },
  { src: "/img/work-02.jpg", title: "Mullet" },
];

const state = {
  negocio: null,
  agenda: null,
  cortes: [],
  extras: [],
  servicios: [],
  promociones: [],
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
  document.getElementById("heroFrase").textContent = `${info.frase} Video, precisión y un look que se nota desde la primera toma.`;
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
    link.href = info.whatsapp;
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

function renderPromos() {
  const grid = document.getElementById("promoGrid");
  grid.innerHTML = state.promociones.map((promo) => `
    <article class="promo-card reveal tilt">
      <div>
        <span>${promo.etiqueta}</span>
        <h3>${promo.titulo}</h3>
        <p>${promo.detalle}</p>
      </div>
      <button type="button" data-promo="${promo.titulo}">Reservar esta promo</button>
    </article>
  `).join("") || `<p class="section-sub">Pronto habrá nuevas promociones.</p>`;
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
    document.getElementById("cutImage").src = corte.img;
    document.getElementById("cutImage").alt = `Así queda el ${corte.nombre}`;
    document.getElementById("cutTag").textContent = `${String(index + 1).padStart(2, "0")} · ${index === 0 ? "CLÁSICO" : "PERÚ"}`;
    document.getElementById("cutName").textContent = corte.nombre;
    document.getElementById("cutDetail").textContent = corte.detalle;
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
  const response = await fetch(`/api/disponibilidad?fecha=${fecha}`);
  const data = await response.json();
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
    const response = await fetch("/api/reserva", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "No se pudo crear la reserva.");
    state.whatsapp = data.whatsapp;
    addChat(`${state.nombre}\n${state.telefono}`, "me");
    addChat(`Listo ${state.nombre}, tu reserva quedó agendada para el ${state.fecha} a las ${state.hora}.\n${state.servicio}\n${state.negocio?.direccion || "Av. La Cultura, paradero San Juan"}.`);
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

document.getElementById("promoGrid").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-promo]");
  if (!btn) return;
  startBooking(btn.dataset.promo, btn.dataset.promo);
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
  const response = await fetch("/api/negocio");
  const data = await response.json();
  state.cortes = data.cortes || [];
  state.extras = data.extras || [];
  state.servicios = data.servicios || [];
  state.promociones = data.promociones || [];
  applyNegocio(data.negocio, data.agenda);
  renderCutMenu();
  showCut(0);
  renderPromos();
  renderServices();
  renderGallery();
  resetChat();
  observeReveals();
  bindTilt();
  bindCursorHover();
  updateEstado();
}

boot();
