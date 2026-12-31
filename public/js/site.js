(function () {
  function detectBase() {
    const host = location.hostname || "";
    const first = location.pathname.split("/").filter(Boolean)[0] || "";
    if (/\.github\.io$/i.test(host) && first === "elvan-barbers") return "/elvan-barbers";
    return "";
  }

  const base = detectBase();
  window.ELVAN_BASE = base;

  window.elvanAsset = function (path) {
    if (!path) return path;
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    if (base && path.startsWith(base + "/")) return path;
    if (path.startsWith("/")) return base + path;
    return (base || "") + "/" + String(path).replace(/^\.\//, "");
  };

  window.elvanPageOrigin = function () {
    return location.origin + base;
  };

  window.elvanCutHref = function (id) {
    return "corte.html?id=" + encodeURIComponent(id);
  };

  window.elvanCutUrl = function (id) {
    return window.elvanPageOrigin() + "/corte/" + encodeURIComponent(id);
  };

  window.elvanLoadNegocio = async function () {
    try {
      const response = await fetch(window.elvanAsset("/api/negocio"));
      if (response.ok) return await response.json();
    } catch (_) {}
    const fallback = await fetch(window.elvanAsset("/data/catalogo.json"));
    return await fallback.json();
  };

  function toMinutes(hhmm) {
    const parts = String(hhmm || "00:00").split(":");
    return Number(parts[0]) * 60 + Number(parts[1] || 0);
  }

  function fromMinutes(total) {
    const hours = String(Math.floor(total / 60)).padStart(2, "0");
    const minutes = String(total % 60).padStart(2, "0");
    return hours + ":" + minutes;
  }

  function todayISO() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  window.elvanDefaultSlots = function (fecha, agenda) {
    const info = agenda || {};
    const date = new Date(fecha + "T12:00:00");
    const day = (info.dias || {})[String(date.getDay())] || { abierto: true, inicio: "08:30", fin: "21:30" };
    if (!day.abierto) return [];
    const start = toMinutes(day.inicio || "08:30");
    const end = toMinutes(day.fin || "21:30");
    const step = Number(info.duracionMin) || 40;
    const now = new Date();
    const isToday = fecha === todayISO();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const slots = [];
    for (let time = start; time + step <= end; time += step) {
      if (isToday && time <= nowMin) continue;
      slots.push(fromMinutes(time));
    }
    return slots;
  };

  window.elvanLoadSlots = async function (fecha, agenda) {
    try {
      const response = await fetch(window.elvanAsset("/api/disponibilidad?fecha=" + encodeURIComponent(fecha)));
      if (response.ok) return await response.json();
    } catch (_) {}
    return { ok: true, fecha, slots: window.elvanDefaultSlots(fecha, agenda) };
  };

  window.elvanSendReserva = async function (payload) {
    let apiAnswered = false;
    try {
      const response = await fetch(window.elvanAsset("/api/reserva"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      apiAnswered = true;
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.ok) return data;
      if (response.status !== 404 && response.status !== 405) {
        throw new Error(data.error || "No se pudo crear la reserva.");
      }
    } catch (error) {
      if (apiAnswered && error && error.message && error.message !== "Failed to fetch") throw error;
    }

    const nombre = String(payload.nombre || "").trim();
    const telefono = String(payload.telefono || "").replace(/[^\d+]/g, "");
    if (!nombre || nombre.length < 2) throw new Error("Escribe tu nombre.");
    if (!telefono || telefono.replace(/\D/g, "").length < 9) throw new Error("Escribe un teléfono válido.");
    if (!payload.servicio) throw new Error("Elige un servicio.");
    if (!payload.fecha) throw new Error("Elige una fecha.");
    if (!payload.hora) throw new Error("Elige una hora.");

    const info = payload.negocio || {};
    const phone = info.telefonoIntl || "51918976196";
    const mensaje = [
      "Hola " + (info.nombre || "ELVAN BARBER'S") + ", quiero reservar una cita.",
      "Nombre: " + nombre,
      "Teléfono: " + telefono,
      "Servicio: " + payload.servicio,
      payload.promo ? "Promo: " + payload.promo : null,
      "Fecha: " + payload.fecha,
      "Hora: " + payload.hora,
      payload.nota ? "Nota: " + payload.nota : null,
    ]
      .filter(Boolean)
      .join("\n");

    return {
      ok: true,
      whatsapp: "https://wa.me/" + phone + "?text=" + encodeURIComponent(mensaje),
      meta: { enviado: false },
    };
  };
})();
