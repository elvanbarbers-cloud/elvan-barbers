const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

function loadEnvFile() {
  const envFile = path.join(__dirname, ".env");
  if (!fs.existsSync(envFile)) return;
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function resolveDataDir() {
  if (process.env.DATA_DIR) return process.env.DATA_DIR;
  if (process.env.WEBSITE_SITE_NAME) {
    return path.join(process.env.HOME || process.env.USERPROFILE || "/home", "data");
  }
  return path.join(__dirname, "data");
}

loadEnvFile();

const app = express();
const PORT = process.env.PORT || 3000;
const SEED_DIR = path.join(__dirname, "data");
const DATA_DIR = resolveDataDir();
const RESERVAS_FILE = path.join(DATA_DIR, "reservas.json");
const PROMOS_FILE = path.join(DATA_DIR, "promociones.json");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");
const AGENDA_FILE = path.join(DATA_DIR, "agenda.json");
const NEGOCIO_FILE = path.join(DATA_DIR, "negocio.json");
const WHATSAPP_FILE = path.join(DATA_DIR, "whatsapp.json");
const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v21.0";

const ADMIN_EMAIL = "elvanbarbers@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const SESSION_MS = 12 * 60 * 60 * 1000;
const sessions = new Map();

const defaultNegocio = {
  nombre: "ELVAN BARBER'S",
  slogan: "Art & Style",
  frase: "Donde el ritmo se vuelve corte.",
  telefono: "918976196",
  direccion: "Av. La Cultura, paradero San Juan, carril de subida",
  direccionLarga: "Paradero San Juan, Prolongación Av. de la Cultura 197B, San Jerónimo, Cusco",
  ciudad: "Cusco, Perú",
  horario: "Todos los días · 8:30 a.m. – 9:30 p.m.",
  instagram: "https://www.instagram.com/elvanbarbers",
  tiktok: "https://www.tiktok.com/@elvan.barbers",
  coords: { lat: -13.545667, lng: -71.891617 },
};

const cortes = [
  { id: "clasico", nombre: "Corte clásico", detalle: "Tijera, perfil limpio y acabado prolijo.", img: "/img/cortes/corte-clasico.jpg" },
  { id: "low-fade", nombre: "Low fade", detalle: "Degradado bajo, el más pedido en barberías del Perú.", img: "/img/cortes/corte-low-fade.jpg" },
  { id: "mid-fade", nombre: "Mid fade", detalle: "Degradado medio, contraste limpio y moderno.", img: "/img/cortes/corte-mid-fade.jpg" },
  { id: "high-fade", nombre: "High fade", detalle: "Skin fade alto, laterales muy limpios.", img: "/img/cortes/corte-high-fade.jpg" },
  { id: "burst-fade", nombre: "Burst fade", detalle: "Degradado en curva alrededor de la oreja.", img: "/img/cortes/corte-burst-fade.jpg" },
  { id: "mullet", nombre: "Mullet moderno", detalle: "Lados cortos y largo en la nuca.", img: "/img/cortes/corte-mullet.jpg" },
  { id: "mohicano", nombre: "Mohicano", detalle: "Cresta moderna con laterales degradados.", img: "/img/cortes/corte-mohicano.jpg" },
  { id: "crop", nombre: "Crop / mod cut", detalle: "Cerquillo corto, textura y lados limpios.", img: "/img/cortes/corte-crop.jpg" },
  { id: "texturizado", nombre: "Corte texturizado", detalle: "Capas cortas, acabado mate y movimiento.", img: "/img/cortes/corte-texturizado.jpg" },
  { id: "buzz", nombre: "Buzz cut", detalle: "Máquina pareja, rápido y de bajo mantenimiento.", img: "/img/cortes/corte-buzz.jpg" },
  { id: "diseno", nombre: "Fade con diseño", detalle: "Degradado con línea o freestyle en el lateral.", img: "/img/cortes/corte-diseno.jpg" },
];

const extras = [
  { id: "barba", nombre: "Barba y perfilado", detalle: "Forma, líneas y acabado" },
  { id: "combo", nombre: "Corte + barba", detalle: "Look completo en una sola cita" },
  { id: "platinado", nombre: "Platinado / color", detalle: "Platinado global y cambios de look" },
  { id: "nino", nombre: "Corte niño", detalle: "Mullet clásico y estilos kids" },
  { id: "cejas", nombre: "Cejas", detalle: "Perfilado para un acabado nítido" },
];

const defaultAgenda = {
  duracionMin: 40,
  dias: {
    0: { abierto: true, inicio: "08:30", fin: "21:30" },
    1: { abierto: true, inicio: "08:30", fin: "21:30" },
    2: { abierto: true, inicio: "08:30", fin: "21:30" },
    3: { abierto: true, inicio: "08:30", fin: "21:30" },
    4: { abierto: true, inicio: "08:30", fin: "21:30" },
    5: { abierto: true, inicio: "08:30", fin: "21:30" },
    6: { abierto: true, inicio: "08:30", fin: "21:30" },
  },
  bloqueos: [],
};

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJson(file, fallback) {
  ensureDir();
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(fallback, null, 2), "utf8");
    return fallback;
  }
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  ensureDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, hash) {
  const check = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, "hex");
  return stored.length === check.length && crypto.timingSafeEqual(stored, check);
}

function seedFile(name) {
  const target = path.join(DATA_DIR, name);
  const source = path.join(SEED_DIR, name);
  if (!fs.existsSync(target) && fs.existsSync(source) && DATA_DIR !== SEED_DIR) {
    fs.copyFileSync(source, target);
  }
}

function ensureAdmin() {
  if (!ADMIN_PASSWORD) {
    const existing = readJson(ADMIN_FILE, null);
    if (existing) return existing;
    throw new Error("Falta ADMIN_PASSWORD para crear el acceso del CRM.");
  }
  const creds = hashPassword(ADMIN_PASSWORD);
  const admin = { email: ADMIN_EMAIL, ...creds };
  writeJson(ADMIN_FILE, admin);
  return admin;
}

function cleanText(value, max = 180) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const idx = part.indexOf("=");
        return [part.slice(0, idx), decodeURIComponent(part.slice(idx + 1))];
      })
  );
}

function getSession(req) {
  const token = parseCookies(req).elvan_session;
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.exp < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

function requireAdmin(req, res, next) {
  const session = getSession(req);
  if (!session) return res.status(401).json({ ok: false, error: "Acceso restringido." });
  req.admin = session;
  next();
}

function setSessionCookie(res, token) {
  res.setHeader(
    "Set-Cookie",
    `elvan_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_MS / 1000)}`
  );
}

function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", "elvan_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
}

function toMinutes(hora) {
  const [h, m] = String(hora || "00:00").split(":").map(Number);
  return h * 60 + m;
}

function fromMinutes(total) {
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function weekdayOf(fecha) {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

function socialUrl(value, fallback, kind) {
  const text = cleanText(value || fallback, 180);
  if (/^https?:\/\//i.test(text)) return text;
  const handle = text.replace(/^@/, "");
  if (kind === "tiktok") return `https://www.tiktok.com/@${handle}`;
  return `https://www.instagram.com/${handle}`;
}

function normalizeNegocio(raw = {}) {
  const telefono = cleanText(raw.telefono || defaultNegocio.telefono, 20).replace(/\D/g, "").slice(-9) || defaultNegocio.telefono;
  const lat = Number(raw.coords?.lat ?? raw.lat ?? defaultNegocio.coords.lat) || defaultNegocio.coords.lat;
  const lng = Number(raw.coords?.lng ?? raw.lng ?? defaultNegocio.coords.lng) || defaultNegocio.coords.lng;
  return {
    nombre: cleanText(raw.nombre || defaultNegocio.nombre, 80),
    slogan: cleanText(raw.slogan || defaultNegocio.slogan, 80),
    frase: cleanText(raw.frase || defaultNegocio.frase, 160),
    telefono,
    telefonoIntl: `51${telefono}`,
    whatsapp: `https://wa.me/51${telefono}`,
    direccion: cleanText(raw.direccion || defaultNegocio.direccion, 180),
    direccionLarga: cleanText(raw.direccionLarga || defaultNegocio.direccionLarga, 220),
    ciudad: cleanText(raw.ciudad || defaultNegocio.ciudad, 80),
    horario: cleanText(raw.horario || defaultNegocio.horario, 80),
    instagram: socialUrl(raw.instagram, defaultNegocio.instagram, "instagram"),
    tiktok: socialUrl(raw.tiktok, defaultNegocio.tiktok, "tiktok"),
    maps: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    email: ADMIN_EMAIL,
    coords: { lat, lng },
  };
}

function getNegocio() {
  return normalizeNegocio(readJson(NEGOCIO_FILE, defaultNegocio));
}

function getAgenda() {
  const agenda = readJson(AGENDA_FILE, defaultAgenda);
  return {
    duracionMin: Number(agenda.duracionMin) || 40,
    dias: { ...defaultAgenda.dias, ...(agenda.dias || {}) },
    bloqueos: Array.isArray(agenda.bloqueos) ? agenda.bloqueos : [],
  };
}

function defaultPromos() {
  try {
    return JSON.parse(fs.readFileSync(path.join(SEED_DIR, "promociones.json"), "utf8"));
  } catch {
    return [];
  }
}

function ensurePromos() {
  const defaults = defaultPromos();
  const current = readJson(PROMOS_FILE, defaults);
  if (!Array.isArray(current) || !current.length) {
    writeJson(PROMOS_FILE, defaults);
    return defaults;
  }
  const ids = new Set(current.map((item) => item.id));
  let changed = false;
  defaults.forEach((promo) => {
    if (!ids.has(promo.id)) {
      current.push(promo);
      changed = true;
    }
  });
  if (changed) writeJson(PROMOS_FILE, current);
  return current;
}

function defaultWhatsApp() {
  return {
    activo: false,
    phoneNumberId: "",
    wabaId: "",
    accessToken: process.env.META_WA_TOKEN || "",
    verifyToken: process.env.META_WA_VERIFY || crypto.randomBytes(12).toString("hex"),
    plantillaConfirmacion: "Hola {nombre}, tu cita en ELVAN BARBER'S quedó para el {fecha} a las {hora}. Servicio: {servicio}. Te esperamos en Av. La Cultura, paradero San Juan.",
    plantillaRecordatorio: "Hola {nombre}, te recordamos tu cita en ELVAN BARBER'S hoy a las {hora}. Servicio: {servicio}.",
    plantillaPromo: "Hola {nombre}, en ELVAN BARBER'S hay promo de {promo}. Reserva por WhatsApp y te confirmamos el horario.",
  };
}

function getWhatsApp() {
  const stored = readJson(WHATSAPP_FILE, defaultWhatsApp());
  const base = defaultWhatsApp();
  return {
    ...base,
    ...stored,
    accessToken: stored.accessToken || process.env.META_WA_TOKEN || "",
    phoneNumberId: stored.phoneNumberId || process.env.META_WA_PHONE_ID || "",
    verifyToken: stored.verifyToken || base.verifyToken,
  };
}

function publicWhatsApp(cfg = getWhatsApp()) {
  return {
    activo: Boolean(cfg.activo && cfg.phoneNumberId && cfg.accessToken),
    phoneNumberId: cfg.phoneNumberId || "",
    wabaId: cfg.wabaId || "",
    verifyToken: cfg.verifyToken || "",
    tokenSet: Boolean(cfg.accessToken),
    plantillaConfirmacion: cfg.plantillaConfirmacion,
    plantillaRecordatorio: cfg.plantillaRecordatorio,
    plantillaPromo: cfg.plantillaPromo,
  };
}

function fillTemplate(template, data) {
  return String(template || "").replace(/\{(\w+)\}/g, (_, key) => data[key] || "");
}

function peruPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 9) return `51${digits}`;
  if (digits.startsWith("51") && digits.length >= 11) return digits.slice(0, 11);
  return digits;
}

async function graphWhatsApp(pathname, options = {}) {
  const cfg = getWhatsApp();
  if (!cfg.accessToken) throw new Error("Falta el token de Meta.");
  const response = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${pathname}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${cfg.accessToken}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error?.message || "Meta no aceptó la solicitud de WhatsApp.");
  }
  return data;
}

async function sendWhatsAppText(to, body) {
  const cfg = getWhatsApp();
  if (!cfg.activo || !cfg.phoneNumberId || !cfg.accessToken) {
    return { enviado: false, motivo: "WhatsApp Meta no está vinculado." };
  }
  const data = await graphWhatsApp(`${cfg.phoneNumberId}/messages`, {
    method: "POST",
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: peruPhone(to),
      type: "text",
      text: { preview_url: false, body: String(body || "").slice(0, 4096) },
    }),
  });
  return { enviado: true, id: data.messages?.[0]?.id || "" };
}

async function notifyReservaMeta(reserva, info) {
  const cfg = getWhatsApp();
  if (!cfg.activo) return { enviado: false };
  const texto = fillTemplate(cfg.plantillaConfirmacion, {
    nombre: reserva.nombre,
    fecha: reserva.fecha,
    hora: reserva.hora,
    servicio: reserva.servicio,
    promo: reserva.promo || reserva.servicio,
    local: info.nombre,
  });
  try {
    return await sendWhatsAppText(reserva.telefono, texto);
  } catch (error) {
    return { enviado: false, motivo: error.message };
  }
}

function occupiedSlots(fecha) {
  const reservas = readJson(RESERVAS_FILE, []);
  const agenda = getAgenda();
  const taken = new Set(
    reservas
      .filter((item) => item.fecha === fecha && item.estado !== "cancelada")
      .map((item) => item.hora)
  );
  agenda.bloqueos
    .filter((item) => item.fecha === fecha)
    .forEach((item) => {
      if (item.hora) taken.add(item.hora);
      else taken.add("*");
    });
  return taken;
}

function slotsForDate(fecha) {
  const agenda = getAgenda();
  const day = agenda.dias[String(weekdayOf(fecha))];
  if (!day || !day.abierto) return [];
  const taken = occupiedSlots(fecha);
  if (taken.has("*")) return [];

  const start = toMinutes(day.inicio);
  const end = toMinutes(day.fin);
  const step = agenda.duracionMin;
  const now = new Date();
  const isToday = fecha === todayISO();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const slots = [];

  for (let time = start; time + step <= end; time += step) {
    const hora = fromMinutes(time);
    if (taken.has(hora)) continue;
    if (isToday && time <= nowMin) continue;
    slots.push(hora);
  }
  return slots;
}

function serviciosPublicos() {
  return [
    ...cortes.map((item) => ({ id: item.id, nombre: item.nombre, detalle: item.detalle })),
    ...extras,
  ];
}

app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/negocio", (_req, res) => {
  const promociones = readJson(PROMOS_FILE, []).filter((item) => item.activa);
  res.json({
    ok: true,
    negocio: getNegocio(),
    cortes,
    extras,
    servicios: serviciosPublicos(),
    promociones,
    agenda: getAgenda(),
  });
});

app.get("/api/disponibilidad", (req, res) => {
  const fecha = cleanText(req.query.fecha, 20);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ ok: false, error: "Fecha no válida." });
  }
  res.json({ ok: true, fecha, slots: slotsForDate(fecha) });
});

app.post("/api/reserva", async (req, res) => {
  const nombre = cleanText(req.body.nombre, 80);
  const telefono = cleanText(req.body.telefono, 20).replace(/[^\d+]/g, "");
  const servicio = cleanText(req.body.servicio, 80);
  const fecha = cleanText(req.body.fecha, 20);
  const hora = cleanText(req.body.hora, 10);
  const nota = cleanText(req.body.nota, 240);
  const promo = cleanText(req.body.promo, 80);

  if (!nombre || nombre.length < 2) {
    return res.status(400).json({ ok: false, error: "Escribe tu nombre." });
  }
  if (!telefono || telefono.replace(/\D/g, "").length < 9) {
    return res.status(400).json({ ok: false, error: "Escribe un teléfono válido." });
  }
  if (!servicio) {
    return res.status(400).json({ ok: false, error: "Elige un servicio." });
  }
  if (!fecha) {
    return res.status(400).json({ ok: false, error: "Elige una fecha." });
  }
  if (!hora) {
    return res.status(400).json({ ok: false, error: "Elige una hora." });
  }
  if (!slotsForDate(fecha).includes(hora)) {
    return res.status(409).json({ ok: false, error: "Ese horario ya no está disponible." });
  }

  const reserva = {
    id: Date.now().toString(36),
    nombre,
    telefono,
    servicio,
    fecha,
    hora,
    nota,
    promo,
    estado: "pendiente",
    creado: new Date().toISOString(),
  };

  const lista = readJson(RESERVAS_FILE, []);
  lista.push(reserva);
  writeJson(RESERVAS_FILE, lista);

  const info = getNegocio();
  const mensaje = [
    `Hola ${info.nombre}, quiero reservar una cita.`,
    `Nombre: ${nombre}`,
    `Teléfono: ${telefono}`,
    `Servicio: ${servicio}`,
    promo ? `Promo: ${promo}` : null,
    `Fecha: ${fecha}`,
    `Hora: ${hora}`,
    nota ? `Nota: ${nota}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const meta = await notifyReservaMeta(reserva, info);

  res.json({
    ok: true,
    reserva,
    whatsapp: `https://wa.me/${info.telefonoIntl}?text=${encodeURIComponent(mensaje)}`,
    meta,
  });
});

app.post("/api/admin/login", (req, res) => {
  const email = cleanText(req.body.email, 120).toLowerCase();
  const password = String(req.body.password || "");
  const admin = readJson(ADMIN_FILE, null) || ensureAdmin();

  if (email !== ADMIN_EMAIL || email !== admin.email || !verifyPassword(password, admin.salt, admin.hash)) {
    return res.status(401).json({ ok: false, error: "Correo o clave incorrectos." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { email: admin.email, exp: Date.now() + SESSION_MS });
  setSessionCookie(res, token);
  res.json({ ok: true, email: admin.email });
});

app.post("/api/admin/logout", (req, res) => {
  const token = parseCookies(req).elvan_session;
  if (token) sessions.delete(token);
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get("/api/admin/me", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ ok: false });
  res.json({ ok: true, email: session.email });
});

app.get("/api/admin/resumen", requireAdmin, (_req, res) => {
  const reservas = readJson(RESERVAS_FILE, []);
  const promociones = readJson(PROMOS_FILE, []);
  const agenda = getAgenda();
  const hoy = todayISO();
  const clientesMap = new Map();
  reservas.forEach((item) => {
    const key = item.telefono;
    const current = clientesMap.get(key) || { nombre: item.nombre, telefono: item.telefono, citas: 0, ultima: "" };
    current.citas += 1;
    current.nombre = item.nombre;
    current.ultima = item.fecha;
    clientesMap.set(key, current);
  });

  res.json({
    ok: true,
    negocio: getNegocio(),
    stats: {
      reservas: reservas.length,
      pendientes: reservas.filter((item) => item.estado === "pendiente").length,
      confirmadas: reservas.filter((item) => item.estado === "confirmada").length,
      atendidas: reservas.filter((item) => item.estado === "atendida").length,
      clientes: clientesMap.size,
      promociones: promociones.filter((item) => item.activa).length,
      disponiblesHoy: slotsForDate(hoy).length,
      hoy: reservas.filter((item) => item.fecha === hoy && item.estado !== "cancelada").length,
    },
    reservas: reservas.slice().reverse(),
    promociones,
    agenda,
    clientes: Array.from(clientesMap.values()),
    disponiblesHoy: slotsForDate(hoy),
    whatsapp: publicWhatsApp(),
    hoyLista: reservas.filter((item) => item.fecha === hoy && item.estado !== "cancelada"),
  });
});

app.patch("/api/admin/reservas/:id", requireAdmin, (req, res) => {
  const estado = cleanText(req.body.estado, 20);
  const permitidos = ["pendiente", "confirmada", "atendida", "cancelada"];
  if (!permitidos.includes(estado)) {
    return res.status(400).json({ ok: false, error: "Estado no válido." });
  }
  const reservas = readJson(RESERVAS_FILE, []);
  const index = reservas.findIndex((item) => item.id === req.params.id);
  if (index < 0) return res.status(404).json({ ok: false, error: "Reserva no encontrada." });
  reservas[index].estado = estado;
  writeJson(RESERVAS_FILE, reservas);
  res.json({ ok: true, reserva: reservas[index] });
});

app.post("/api/admin/reservas", requireAdmin, (req, res) => {
  req.body = req.body || {};
  const nombre = cleanText(req.body.nombre, 80);
  const telefono = cleanText(req.body.telefono, 20).replace(/[^\d+]/g, "");
  const servicio = cleanText(req.body.servicio, 80);
  const fecha = cleanText(req.body.fecha, 20);
  const hora = cleanText(req.body.hora, 10);
  const nota = cleanText(req.body.nota, 240);
  if (!nombre || !telefono || !servicio || !fecha || !hora) {
    return res.status(400).json({ ok: false, error: "Completa la reserva manual." });
  }
  const reserva = {
    id: Date.now().toString(36),
    nombre,
    telefono,
    servicio,
    fecha,
    hora,
    nota,
    promo: "",
    estado: "confirmada",
    creado: new Date().toISOString(),
  };
  const lista = readJson(RESERVAS_FILE, []);
  lista.push(reserva);
  writeJson(RESERVAS_FILE, lista);
  res.json({ ok: true, reserva });
});

app.post("/api/admin/promociones", requireAdmin, (req, res) => {
  const titulo = cleanText(req.body.titulo, 80);
  const detalle = cleanText(req.body.detalle, 220);
  const etiqueta = cleanText(req.body.etiqueta, 40) || "Promo";
  const servicio = cleanText(req.body.servicio, 80);
  const vigencia = cleanText(req.body.vigencia, 80) || "Consulta vigencia por WhatsApp";
  if (!titulo || !detalle) {
    return res.status(400).json({ ok: false, error: "Completa título y detalle." });
  }
  const promociones = readJson(PROMOS_FILE, []);
  const promo = {
    id: Date.now().toString(36),
    titulo,
    detalle,
    etiqueta,
    servicio,
    vigencia,
    destacada: Boolean(req.body.destacada),
    activa: true,
  };
  promociones.push(promo);
  writeJson(PROMOS_FILE, promociones);
  res.json({ ok: true, promo });
});

app.patch("/api/admin/promociones/:id", requireAdmin, (req, res) => {
  const promociones = readJson(PROMOS_FILE, []);
  const index = promociones.findIndex((item) => item.id === req.params.id);
  if (index < 0) return res.status(404).json({ ok: false, error: "Promoción no encontrada." });
  if (typeof req.body.activa === "boolean") promociones[index].activa = req.body.activa;
  if (typeof req.body.destacada === "boolean") promociones[index].destacada = req.body.destacada;
  if (req.body.titulo) promociones[index].titulo = cleanText(req.body.titulo, 80);
  if (req.body.detalle) promociones[index].detalle = cleanText(req.body.detalle, 220);
  if (req.body.etiqueta) promociones[index].etiqueta = cleanText(req.body.etiqueta, 40);
  if (req.body.servicio !== undefined) promociones[index].servicio = cleanText(req.body.servicio, 80);
  if (req.body.vigencia !== undefined) promociones[index].vigencia = cleanText(req.body.vigencia, 80);
  writeJson(PROMOS_FILE, promociones);
  res.json({ ok: true, promo: promociones[index] });
});

app.delete("/api/admin/promociones/:id", requireAdmin, (req, res) => {
  const promociones = readJson(PROMOS_FILE, []);
  const next = promociones.filter((item) => item.id !== req.params.id);
  if (next.length === promociones.length) {
    return res.status(404).json({ ok: false, error: "Promoción no encontrada." });
  }
  writeJson(PROMOS_FILE, next);
  res.json({ ok: true });
});

app.get("/api/admin/whatsapp", requireAdmin, (req, res) => {
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  res.json({
    ok: true,
    whatsapp: {
      ...publicWhatsApp(),
      webhookUrl: `${proto}://${host}/api/whatsapp/webhook`,
    },
  });
});

app.put("/api/admin/whatsapp", requireAdmin, (req, res) => {
  const current = getWhatsApp();
  const next = {
    ...current,
    activo: Boolean(req.body.activo),
    phoneNumberId: cleanText(req.body.phoneNumberId, 40),
    wabaId: cleanText(req.body.wabaId, 40),
    verifyToken: cleanText(req.body.verifyToken, 80) || current.verifyToken,
    plantillaConfirmacion: cleanText(req.body.plantillaConfirmacion, 500) || current.plantillaConfirmacion,
    plantillaRecordatorio: cleanText(req.body.plantillaRecordatorio, 500) || current.plantillaRecordatorio,
    plantillaPromo: cleanText(req.body.plantillaPromo, 500) || current.plantillaPromo,
  };
  const token = String(req.body.accessToken || "").trim();
  if (token) next.accessToken = token;
  writeJson(WHATSAPP_FILE, next);
  res.json({ ok: true, whatsapp: publicWhatsApp(next) });
});

app.post("/api/admin/whatsapp/probar", requireAdmin, async (_req, res) => {
  try {
    const cfg = getWhatsApp();
    if (!cfg.phoneNumberId || !cfg.accessToken) {
      return res.status(400).json({ ok: false, error: "Guarda el Phone Number ID y el token de Meta." });
    }
    const data = await graphWhatsApp(`${cfg.phoneNumberId}?fields=display_phone_number,verified_name,quality_rating`);
    res.json({
      ok: true,
      numero: data.display_phone_number || "",
      nombre: data.verified_name || "",
      calidad: data.quality_rating || "",
    });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

app.post("/api/admin/whatsapp/enviar", requireAdmin, async (req, res) => {
  const telefono = cleanText(req.body.telefono, 20);
  const texto = cleanText(req.body.texto, 1000);
  if (!telefono || !texto) {
    return res.status(400).json({ ok: false, error: "Escribe teléfono y mensaje." });
  }
  try {
    const result = await sendWhatsAppText(telefono, texto);
    if (!result.enviado) return res.status(400).json({ ok: false, error: result.motivo });
    res.json({ ok: true, ...result });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

app.get("/api/whatsapp/webhook", (req, res) => {
  const cfg = getWhatsApp();
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token && token === cfg.verifyToken) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

app.post("/api/whatsapp/webhook", (_req, res) => {
  res.sendStatus(200);
});

app.put("/api/admin/negocio", requireAdmin, (req, res) => {
  const telefono = cleanText(req.body.telefono, 20).replace(/\D/g, "").slice(-9);
  if (telefono.length !== 9) {
    return res.status(400).json({ ok: false, error: "El teléfono debe tener 9 dígitos." });
  }
  const negocio = normalizeNegocio({ ...getNegocio(), ...req.body, telefono, email: ADMIN_EMAIL });
  writeJson(NEGOCIO_FILE, negocio);
  res.json({ ok: true, negocio });
});

app.put("/api/admin/agenda", requireAdmin, (req, res) => {
  const current = getAgenda();
  const duracionMin = Math.min(90, Math.max(20, Number(req.body.duracionMin) || current.duracionMin));
  const dias = { ...current.dias };
  if (req.body.dias && typeof req.body.dias === "object") {
    Object.keys(dias).forEach((key) => {
      const next = req.body.dias[key] || {};
      dias[key] = {
        abierto: Boolean(next.abierto),
        inicio: cleanText(next.inicio || dias[key].inicio, 5),
        fin: cleanText(next.fin || dias[key].fin, 5),
      };
    });
  }
  const agenda = { duracionMin, dias, bloqueos: current.bloqueos };
  writeJson(AGENDA_FILE, agenda);
  res.json({ ok: true, agenda });
});

app.post("/api/admin/bloqueos", requireAdmin, (req, res) => {
  const fecha = cleanText(req.body.fecha, 20);
  const hora = cleanText(req.body.hora, 10);
  const motivo = cleanText(req.body.motivo, 80) || "Bloqueado";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ ok: false, error: "Fecha no válida." });
  }
  const agenda = getAgenda();
  agenda.bloqueos.push({ id: Date.now().toString(36), fecha, hora, motivo });
  writeJson(AGENDA_FILE, agenda);
  res.json({ ok: true, agenda });
});

app.delete("/api/admin/bloqueos/:id", requireAdmin, (req, res) => {
  const agenda = getAgenda();
  agenda.bloqueos = agenda.bloqueos.filter((item) => item.id !== req.params.id);
  writeJson(AGENDA_FILE, agenda);
  res.json({ ok: true, agenda });
});

app.get("/admin", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("/qr", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "qr.html"));
});

app.get("/corte/:id", (req, res) => {
  const corte = cortes.find((item) => item.id === req.params.id);
  if (!corte) return res.redirect("/#cortes");
  res.sendFile(path.join(__dirname, "public", "corte.html"));
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

ensureDir();
seedFile("promociones.json");
seedFile("negocio.json");
ensurePromos();
ensureAdmin();
getWhatsApp();
readJson(RESERVAS_FILE, []);
readJson(PROMOS_FILE, []);
readJson(AGENDA_FILE, defaultAgenda);
readJson(NEGOCIO_FILE, defaultNegocio);

app.listen(PORT, () => {
  console.log(`ELVAN BARBER'S listo en http://localhost:${PORT}`);
  console.log(`CRM privado: http://localhost:${PORT}/admin`);
});
