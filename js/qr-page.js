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

async function bootQrPage() {
  const data = typeof elvanLoadNegocio === "function"
    ? await elvanLoadNegocio()
    : await (await fetch("/api/negocio")).json();
  const cortes = data.cortes || [];
  const siteUrl = `${typeof elvanPageOrigin === "function" ? elvanPageOrigin() : location.origin}/`;
  const asset = typeof elvanAsset === "function" ? elvanAsset : (path) => path;
  const cutHref = typeof elvanCutHref === "function" ? elvanCutHref : (id) => `corte.html?id=${id}`;
  const cutUrl = typeof elvanCutUrl === "function" ? elvanCutUrl : (id) => `${location.origin}/corte/${id}`;
  document.getElementById("siteUrl").textContent = siteUrl;
  document.getElementById("siteQrToggle").addEventListener("click", () => {
    const reveal = document.getElementById("siteQrReveal");
    const toggle = document.getElementById("siteQrToggle");
    const opening = reveal.hidden;
    if (opening) paintQr(document.getElementById("siteQr"), siteUrl, 196);
    reveal.hidden = !opening;
    toggle.textContent = opening ? "Ocultar QR" : "Mostrar QR";
  });

  document.getElementById("qrPageGrid").innerHTML = cortes.map((corte) => `
    <article class="qr-card">
      <img class="qr-photo" src="${asset(corte.img)}" alt="${corte.nombre}" />
      <h3>${corte.nombre}</h3>
      <button class="btn btn-gold qr-toggle" type="button" data-qr-toggle="${corte.id}">Mostrar QR</button>
      <div class="qr-reveal" hidden>
        <div class="qr-box" data-qr="${corte.id}"></div>
        <a href="${cutHref(corte.id)}">Abrir página del corte</a>
      </div>
    </article>
  `).join("");

  document.getElementById("qrPageGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-qr-toggle]");
    if (!button) return;
    const card = button.closest(".qr-card");
    const reveal = card.querySelector(".qr-reveal");
    const box = card.querySelector("[data-qr]");
    const opening = reveal.hidden;
    if (opening) paintQr(box, cutUrl(box.dataset.qr), 140);
    reveal.hidden = !opening;
    button.textContent = opening ? "Ocultar QR" : "Mostrar QR";
  });

  const video = document.querySelector(".bg-video");
  if (video) {
    video.muted = true;
    video.play().catch(() => {});
  }
}

function preparePrintQr() {
  const siteReveal = document.getElementById("siteQrReveal");
  if (siteReveal) {
    paintQr(document.getElementById("siteQr"), `${typeof elvanPageOrigin === "function" ? elvanPageOrigin() : location.origin}/`, 196);
    siteReveal.hidden = false;
  }
  document.querySelectorAll("#qrPageGrid .qr-card").forEach((card) => {
    const box = card.querySelector("[data-qr]");
    const reveal = card.querySelector(".qr-reveal");
    if (!box || !reveal) return;
    paintQr(box, (typeof elvanCutUrl === "function" ? elvanCutUrl(box.dataset.qr) : `${location.origin}/corte/${box.dataset.qr}`), 140);
    reveal.hidden = false;
  });
}

document.getElementById("printQr").addEventListener("click", () => {
  preparePrintQr();
  window.print();
});
window.addEventListener("beforeprint", preparePrintQr);
bootQrPage();
