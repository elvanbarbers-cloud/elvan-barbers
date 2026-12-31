const loginView = document.getElementById("loginView");
const panelView = document.getElementById("panelView");
const loginForm = document.getElementById("loginForm");
const loginMsg = document.getElementById("loginMsg");
const dayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const state = { reservas: [], promociones: [], clientes: [], whatsapp: null };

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

function showView(name) {
  document.querySelectorAll(".side nav button").forEach((btn) => btn.classList.toggle("on", btn.dataset.view === name));
  document.querySelectorAll(".view").forEach((panel) => panel.classList.toggle("on", panel.dataset.panel === name));
}

function waLink(telefono, texto) {
  const phone = `51${String(telefono).replace(/\D/g, "").slice(-9)}`;
  return `https://wa.me/${phone}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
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

function filteredReservas() {
  const q = document.getElementById("reservaBuscar").value.trim().toLowerCase();
  const estado = document.getElementById("reservaEstado").value;
  return state.reservas.filter((item) => {
    const hay = `${item.nombre} ${item.telefono} ${item.servicio} ${item.promo || ""}`.toLowerCase();
    return (!q || hay.includes(q)) && (!estado || item.estado === estado);
  });
}

function renderReservas() {
  const body = document.getElementById("reservasBody");
  const reservas = filteredReservas();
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
      <td>
        <a href="${waLink(item.telefono, `Hola ${item.nombre}, te escribimos de ELVAN BARBER'S por tu cita del ${item.fecha} a las ${item.hora}.`)}" target="_blank" rel="noopener">WhatsApp</a>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="6">No hay reservas con ese filtro.</td></tr>`;
}

function renderHoy(lista) {
  document.getElementById("hoyBody").innerHTML = (lista || []).map((item) => `
    <tr>
      <td>${item.hora}</td>
      <td>${item.nombre}<br>${item.telefono}</td>
      <td>${item.servicio}</td>
      <td>${item.estado}</td>
    </tr>
  `).join("") || `<tr><td colspan="4">Hoy no hay citas.</td></tr>`;
}

function renderClientes(clientes) {
  document.getElementById("clientesBody").innerHTML = clientes.map((item) => `
    <tr>
      <td>${item.nombre}</td>
      <td>${item.telefono}</td>
      <td>${item.citas}</td>
      <td>${item.ultima}</td>
      <td><a href="${waLink(item.telefono, `Hola ${item.nombre}, te escribimos de ELVAN BARBER'S.`)}" target="_blank" rel="noopener">WhatsApp</a></td>
    </tr>
  `).join("") || `<tr><td colspan="5">Aún no hay clientes.</td></tr>`;
}

function renderPromos(promos) {
  document.getElementById("promoList").innerHTML = promos.map((promo) => `
    <div class="promo-item">
      <strong>${promo.titulo}</strong>
      <p>${promo.etiqueta || "Promo"} · ${promo.servicio || "Sin servicio"} · ${promo.activa ? "Activa" : "Pausada"}</p>
      <p>${promo.detalle}</p>
      <div class="row">
        <button type="button" data-edit="${promo.id}">Editar</button>
        <button type="button" data-promo="${promo.id}" data-activa="${promo.activa ? "0" : "1"}">${promo.activa ? "Pausar" : "Activar"}</button>
        <button type="button" data-destacar="${promo.id}" data-destacada="${promo.destacada ? "0" : "1"}">${promo.destacada ? "Quitar destaque" : "Destacar"}</button>
        <button type="button" data-borrar="${promo.id}">Eliminar</button>
      </div>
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

function renderWhatsApp(whatsapp) {
  state.whatsapp = whatsapp;
  const form = document.getElementById("whatsappForm");
  form.activo.checked = Boolean(whatsapp.activo);
  form.phoneNumberId.value = whatsapp.phoneNumberId || "";
  form.wabaId.value = whatsapp.wabaId || "";
  form.accessToken.value = "";
  form.accessToken.placeholder = whatsapp.tokenSet ? "Token guardado. Déjalo vacío para no cambiarlo" : "Token de acceso de Meta";
  form.verifyToken.value = whatsapp.verifyToken || "";
  form.webhookUrl.value = whatsapp.webhookUrl || `${location.origin}/api/whatsapp/webhook`;
  form.plantillaConfirmacion.value = whatsapp.plantillaConfirmacion || "";
  form.plantillaRecordatorio.value = whatsapp.plantillaRecordatorio || "";
  form.plantillaPromo.value = whatsapp.plantillaPromo || "";
  document.getElementById("waStatus").textContent = whatsapp.activo ? "WhatsApp Meta: vinculado" : "WhatsApp Meta: pendiente";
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
  const wa = await api("/api/admin/whatsapp");
  state.reservas = data.reservas || [];
  state.promociones = data.promociones || [];
  state.clientes = data.clientes || [];
  renderStats(data.stats);
  renderHoy(data.hoyLista);
  renderReservas();
  renderClientes(state.clientes);
  renderPromos(state.promociones);
  renderAgenda(data.agenda, data.disponiblesHoy);
  renderNegocio(data.negocio);
  renderWhatsApp(wa.whatsapp);
}

document.querySelector(".side nav").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-view]");
  if (btn) showView(btn.dataset.view);
});

document.getElementById("togglePass").addEventListener("click", () => {
  const input = document.getElementById("loginPassword");
  input.type = input.type === "password" ? "text" : "password";
});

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

document.getElementById("reservaBuscar").addEventListener("input", renderReservas);
document.getElementById("reservaEstado").addEventListener("change", renderReservas);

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
  const payload = {
    titulo: form.titulo.value,
    etiqueta: form.etiqueta.value,
    servicio: form.servicio.value,
    vigencia: form.vigencia.value,
    detalle: form.detalle.value,
    destacada: form.destacada.checked,
  };
  if (form.id.value) {
    await api(`/api/admin/promociones/${form.id.value}`, { method: "PATCH", body: JSON.stringify(payload) });
  } else {
    await api("/api/admin/promociones", { method: "POST", body: JSON.stringify(payload) });
  }
  form.reset();
  form.id.value = "";
  document.getElementById("promoSubmit").textContent = "Crear promoción";
  await loadPanel();
});

document.getElementById("promoList").addEventListener("click", async (event) => {
  const edit = event.target.closest("[data-edit]");
  if (edit) {
    const promo = state.promociones.find((item) => item.id === edit.dataset.edit);
    if (!promo) return;
    const form = document.getElementById("promoForm");
    form.id.value = promo.id;
    form.titulo.value = promo.titulo || "";
    form.etiqueta.value = promo.etiqueta || "";
    form.servicio.value = promo.servicio || "";
    form.vigencia.value = promo.vigencia || "";
    form.detalle.value = promo.detalle || "";
    form.destacada.checked = Boolean(promo.destacada);
    document.getElementById("promoSubmit").textContent = "Guardar cambios";
    return;
  }
  const pause = event.target.closest("[data-promo]");
  if (pause) {
    await api(`/api/admin/promociones/${pause.dataset.promo}`, {
      method: "PATCH",
      body: JSON.stringify({ activa: pause.dataset.activa === "1" }),
    });
    await loadPanel();
    return;
  }
  const star = event.target.closest("[data-destacar]");
  if (star) {
    await api(`/api/admin/promociones/${star.dataset.destacar}`, {
      method: "PATCH",
      body: JSON.stringify({ destacada: star.dataset.destacada === "1" }),
    });
    await loadPanel();
    return;
  }
  const borrar = event.target.closest("[data-borrar]");
  if (borrar) {
    await api(`/api/admin/promociones/${borrar.dataset.borrar}`, { method: "DELETE" });
    await loadPanel();
  }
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

document.getElementById("whatsappForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const msg = document.getElementById("whatsappMsg");
  msg.textContent = "";
  try {
    await api("/api/admin/whatsapp", {
      method: "PUT",
      body: JSON.stringify({
        activo: form.activo.checked,
        phoneNumberId: form.phoneNumberId.value,
        wabaId: form.wabaId.value,
        accessToken: form.accessToken.value,
        verifyToken: form.verifyToken.value,
        plantillaConfirmacion: form.plantillaConfirmacion.value,
        plantillaRecordatorio: form.plantillaRecordatorio.value,
        plantillaPromo: form.plantillaPromo.value,
      }),
    });
    msg.style.color = "#b7e0b0";
    msg.textContent = "Vínculo de WhatsApp Meta guardado.";
    await loadPanel();
  } catch (error) {
    msg.style.color = "#f0a3a3";
    msg.textContent = error.message;
  }
});

document.getElementById("probarMeta").addEventListener("click", async () => {
  const msg = document.getElementById("whatsappMsg");
  msg.textContent = "Probando conexión con Meta...";
  try {
    const data = await api("/api/admin/whatsapp/probar", { method: "POST", body: "{}" });
    msg.style.color = "#b7e0b0";
    msg.textContent = `Conectado: ${data.nombre || "WhatsApp"} · ${data.numero || ""}`;
  } catch (error) {
    msg.style.color = "#f0a3a3";
    msg.textContent = error.message;
  }
});

document.getElementById("enviarForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const msg = document.getElementById("whatsappMsg");
  try {
    await api("/api/admin/whatsapp/enviar", {
      method: "POST",
      body: JSON.stringify({ telefono: form.telefono.value, texto: form.texto.value }),
    });
    msg.style.color = "#b7e0b0";
    msg.textContent = "Mensaje enviado por WhatsApp Meta.";
    form.reset();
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
