function paintQr(el, text, size = 160) {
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

function cutIdFromLocation() {
  const params = new URLSearchParams(location.search);
  if (params.get("id")) return params.get("id");
  const parts = location.pathname.split("/").filter(Boolean);
  const corteIndex = parts.lastIndexOf("corte");
  if (corteIndex >= 0 && parts[corteIndex + 1]) return parts[corteIndex + 1];
  return parts[parts.length - 1] || "";
}

async function bootCutPage() {
  const id = cutIdFromLocation();
  const data = typeof elvanLoadNegocio === "function"
    ? await elvanLoadNegocio()
    : await (await fetch("/api/negocio")).json();
  const cortes = data.cortes || [];
  const index = cortes.findIndex((item) => item.id === id);
  const corte = cortes[index];
  if (!corte) {
    location.replace("./#cortes");
    return;
  }

  const pageUrl = typeof elvanCutUrl === "function" ? elvanCutUrl(corte.id) : `${location.origin}/corte/${corte.id}`;
  const asset = typeof elvanAsset === "function" ? elvanAsset : (path) => path;
  document.title = `${corte.nombre} · ELVAN BARBER'S`;
  document.getElementById("pageCutImg").src = asset(corte.img);
  document.getElementById("pageCutImg").alt = corte.nombre;
  document.getElementById("pageCutTag").textContent = `${String(index + 1).padStart(2, "0")} · ${index === 0 ? "CLÁSICO" : "PERÚ"}`;
  document.getElementById("pageCutName").textContent = corte.nombre;
  document.getElementById("pageCutDetail").textContent = corte.detalle;
  document.getElementById("pageCutBook").href = `./?corte=${encodeURIComponent(corte.id)}&reservar=1#reserva`;
  document.getElementById("pageCutUrl").textContent = pageUrl;
  document.getElementById("pageQrToggle").addEventListener("click", () => {
    const reveal = document.getElementById("pageQrReveal");
    const toggle = document.getElementById("pageQrToggle");
    const opening = reveal.hidden;
    if (opening) paintQr(document.getElementById("pageCutQr"), pageUrl, 168);
    reveal.hidden = !opening;
    toggle.textContent = opening ? "Ocultar QR" : "Mostrar QR";
  });

  document.getElementById("pageCutList").innerHTML = cortes.map((item) => `
    <a class="cut-page-chip ${item.id === corte.id ? "on" : ""}" href="${typeof elvanCutHref === "function" ? elvanCutHref(item.id) : `corte.html?id=${item.id}`}">${item.nombre}</a>
  `).join("");

  const video = document.querySelector(".bg-video");
  if (video) {
    video.muted = true;
    video.play().catch(() => {});
  }
}

bootCutPage();
