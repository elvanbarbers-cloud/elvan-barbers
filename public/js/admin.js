const loginView = document.getElementById("loginView");
const panelView = document.getElementById("panelView");
const loginForm = document.getElementById("loginForm");
const loginMsg = document.getElementById("loginMsg");
const dayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "No autorizado");
  return data;
}

function showPanel(email) {
  loginView.hidden = true;
  panelView.hidden = false;
  document.getElementById("adminEmail").textContent = email;
}

function renderStats(stats) {
  document.getElementById("stats").innerHTML = `
    <div><strong>${stats.reservas}</strong><span>Reservas</span></div>
    <div><strong>${stats.hoy}</strong><span>Citas de hoy</span></div>
    <div><strong>${stats.disponiblesHoy}</strong><span>Horarios libres hoy</span></div>
    <div><strong>${stats.pendientes}</strong><span>Pendientes</span></div>
    <div><strong>${stats.confirmadas}</strong><span>Confirmadas</span></div>
    <div><strong>${stats.atendidas}</strong><span>Atendidas</span></div>
    <div><strong>${stats.clientes}</strong><span>Clientes</span></div>
    <div><strong>${stats.promociones}</strong><span>Promos activas</span></div>
  `;
}

function renderReservas(reservas) {
  const body = document.getElementById("reservasBody");
  body.innerHTML = reservas.map((item) => `
    <tr>
      <td>${item.nombre}<br>${item.telefono}</td>
      <td>${item.servicio}${item.promo ? `<br>${item.promo}` : ""}</td>
      <td>${item.fecha} · ${item.hora}</td>
      <td>${item.nota || "—"}</td>
      <td>
        <select data-id="${item.id}">
          ${["pendiente", "confirmada", "atendida", "cancelada"].map((estado) => `
            <option value="${estado}" ${item.estado === estado ? "selected" : ""}>${estado}</option>
          `).join("")}
        </select>
      </td>
      <td><a href="https://wa.me/51${String(item.telefono).replace(/\D/g, "").slice(-9)}" target="_blank" rel="noopener">WhatsApp</a></td>
    </tr>
  `).join("") || `<tr><td colspan="6">Aún no hay reservas.</td></tr>`;
}

function renderClientes(clientes) {
  document.getElementById("clientesBody").innerHTML = clientes.map((item) => `
    <tr>
      <td>${item.nombre}</td>
      <td>${item.telefono}</td>
      <td>${item.citas}</td>
      <td>${item.ultima}</td>
    </tr>
  `).join("") || `<tr><td colspan="4">Aún no hay clientes.</td></tr>`;
}

function renderPromos(promos) {
  document.getElementById("promoList").innerHTML = promos.map((promo) => `
    <div class="promo-item">
      <strong>${promo.titulo}</strong>
      <p>${promo.detalle}</p>
      <button type="button" data-promo="${promo.id}" data-activa="${promo.activa ? "0" : "1"}">
        ${promo.activa ? "Pausar" : "Activar"}
      </button>
    </div>
  `).join("");
}

function renderNegocio(negocio) {
  const form = document.getElementById("negocioForm");
  form.nombre.value = negocio.nombre || "";
  form.slogan.value = negocio.slogan || "";
  form.frase.value = negocio.frase || "";
  form.telefono.value = negocio.telefono || "";
  form.horario.value = negocio.horario || "";
  form.direccion.value = negocio.direccion || "";
  form.direccionLarga.value = negocio.direccionLarga || "";
  form.ciudad.value = negocio.ciudad || "";
  form.instagram.value = negocio.instagram || "";
  form.tiktok.value = negocio.tiktok || "";
}

function renderAgenda(agenda, disponiblesHoy) {
  document.getElementById("slotsHoy").textContent = disponiblesHoy.length
    ? `Hoy quedan libres: ${disponiblesHoy.join(" · ")}`
    : "Hoy no quedan horarios libres.";
  document.querySelector("#agendaForm [name=duracionMin]").value = agenda.duracionMin;
  document.getElementById("diasAgenda").innerHTML = dayNames.map((name, index) => {
    const day = agenda.dias[String(index)] || { abierto: true, inicio: "08:30", fin: "21:30" };
    return `
      <div class="dia-row">
        <span>${name}</span>
        <label><input type="checkbox" data-dia="${index}" ${day.abierto ? "checked" : ""} /> Abierto</label>
        <input type="time" data-inicio="${index}" value="${day.inicio}" />
        <input type="time" data-fin="${index}" value="${day.fin}" />
      </div>
    `;
  }).join("");
  document.getElementById("bloqueoList").innerHTML = (agenda.bloqueos || []).map((item) => `
    <div class="promo-item">
      <strong>${item.fecha} ${item.hora || "todo el día"}</strong>
      <p>${item.motivo}</p>
      <button type="button" data-bloqueo="${item.id}">Quitar bloqueo</button>
    </div>
  `).join("") || `<p class="muted">No hay bloqueos.</p>`;
}

async function loadPanel() {
  const data = await api("/api/admin/resumen");
  renderStats(data.stats);
  renderReservas(data.reservas);
  renderClientes(data.clientes);
  renderPromos(data.promociones);
  renderAgenda(data.agenda, data.disponiblesHoy);
  renderNegocio(data.negocio);
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMsg.textContent = "";
  try {
    const data = await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: loginForm.email.value,
        password: loginForm.password.value,
      }),
    });
    showPanel(data.email);
    await loadPanel();
  } catch (error) {
    loginMsg.textContent = error.message;
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await api("/api/admin/logout", { method: "POST" });
  location.reload();
});

document.getElementById("reservasBody").addEventListener("change", async (event) => {
  const select = event.target.closest("select[data-id]");
  if (!select) return;
  await api(`/api/admin/reservas/${select.dataset.id}`, {
    method: "PATCH",
    body: JSON.stringify({ estado: select.value }),
  });
  await loadPanel();
});

document.getElementById("reservaForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await api("/api/admin/reservas", {
    method: "POST",
    body: JSON.stringify({
      nombre: form.nombre.value,
      telefono: form.telefono.value,
      servicio: form.servicio.value,
      fecha: form.fecha.value,
      hora: form.hora.value,
    }),
  });
  form.reset();
  await loadPanel();
});

document.getElementById("promoForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await api("/api/admin/promociones", {
    method: "POST",
    body: JSON.stringify({
      titulo: form.titulo.value,
      etiqueta: form.etiqueta.value,
      detalle: form.detalle.value,
    }),
  });
  form.reset();
  await loadPanel();
});

document.getElementById("promoList").addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-promo]");
  if (!btn) return;
  await api(`/api/admin/promociones/${btn.dataset.promo}`, {
    method: "PATCH",
    body: JSON.stringify({ activa: btn.dataset.activa === "1" }),
  });
  await loadPanel();
});

document.getElementById("negocioForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const msg = document.getElementById("negocioMsg");
  msg.textContent = "";
  try {
    await api("/api/admin/negocio", {
      method: "PUT",
      body: JSON.stringify({
        nombre: form.nombre.value,
        slogan: form.slogan.value,
        frase: form.frase.value,
        telefono: form.telefono.value,
        horario: form.horario.value,
        direccion: form.direccion.value,
        direccionLarga: form.direccionLarga.value,
        ciudad: form.ciudad.value,
        instagram: form.instagram.value,
        tiktok: form.tiktok.value,
      }),
    });
    msg.style.color = "#b7e0b0";
    msg.textContent = "Datos del local actualizados.";
    await loadPanel();
  } catch (error) {
    msg.style.color = "#f0a3a3";
    msg.textContent = error.message;
  }
});

document.getElementById("agendaForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const dias = {};
  dayNames.forEach((_, index) => {
    dias[String(index)] = {
      abierto: document.querySelector(`[data-dia="${index}"]`).checked,
      inicio: document.querySelector(`[data-inicio="${index}"]`).value,
      fin: document.querySelector(`[data-fin="${index}"]`).value,
    };
  });
  await api("/api/admin/agenda", {
    method: "PUT",
    body: JSON.stringify({
      duracionMin: document.querySelector("#agendaForm [name=duracionMin]").value,
      dias,
    }),
  });
  await loadPanel();
});

document.getElementById("bloqueoForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await api("/api/admin/bloqueos", {
    method: "POST",
    body: JSON.stringify({
      fecha: form.fecha.value,
      hora: form.hora.value,
      motivo: form.motivo.value,
    }),
  });
  form.reset();
  await loadPanel();
});

document.getElementById("bloqueoList").addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-bloqueo]");
  if (!btn) return;
  await api(`/api/admin/bloqueos/${btn.dataset.bloqueo}`, { method: "DELETE" });
  await loadPanel();
});

api("/api/admin/me")
  .then(async (data) => {
    showPanel(data.email);
    await loadPanel();
  })
  .catch(() => {});
