"use strict";

const SERVICES = [
  "Customer Service",
  "Order Service",
  "Payment Gateway API",
  "Notification Service",
  "Inventory API",
  "Auth Service"
];

const SEED = [
  { id: 1, service: "Payment Gateway API", title: "Intermittent 502 from downstream", severity: "High", status: "degraded", retries: 3, resolved: false, createdAt: "2026-12-25 17:40" },
  { id: 2, service: "Order Service", title: "Kafka consumer lag rising", severity: "Medium", status: "degraded", retries: 1, resolved: false, createdAt: "2026-12-25 17:52" },
  { id: 3, service: "Customer Service", title: "Health check passing", severity: "Low", status: "up", retries: 0, resolved: false, createdAt: "2026-12-25 18:02" },
  { id: 4, service: "Inventory API", title: "Timeout after 3s on stock lookup", severity: "Critical", status: "down", retries: 5, resolved: false, createdAt: "2026-12-25 18:05" },
  { id: 5, service: "Notification Service", title: "Email queue drained after retry", severity: "Medium", status: "up", retries: 2, resolved: true, createdAt: "2026-12-25 16:30" }
];

const KEY = "api-incident-retry-dashboard-v1";
let incidents = load();
let filter = "all";

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fall through to seed */ }
  return SEED.slice();
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(incidents)); } catch (e) { /* storage unavailable */ }
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function serviceStatus(name) {
  const open = incidents.filter(i => i.service === name && !i.resolved);
  if (open.some(i => i.status === "down")) return "down";
  if (open.some(i => i.status === "degraded")) return "degraded";
  return "up";
}

function renderStats() {
  const open = incidents.filter(i => !i.resolved);
  const stats = [
    [incidents.length, "Total incidents"],
    [open.length, "Open"],
    [incidents.filter(i => i.resolved).length, "Resolved"],
    [incidents.reduce((a, i) => a + i.retries, 0), "Total retries"],
    [SERVICES.filter(s => serviceStatus(s) === "up").length + "/" + SERVICES.length, "Services up"]
  ];
  document.getElementById("stats").innerHTML =
    stats.map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}

function visible() {
  if (filter === "all") return incidents;
  if (filter === "resolved") return incidents.filter(i => i.resolved);
  return incidents.filter(i => !i.resolved && i.status === filter);
}

function renderIncidents() {
  const list = document.getElementById("incident-list");
  const rows = visible();
  document.getElementById("empty").hidden = rows.length > 0;
  list.innerHTML = rows.map(i => `
    <article class="incident">
      <div>
        <h3>${esc(i.title)}</h3>
        <div class="meta">${esc(i.service)} · Severity: ${esc(i.severity)} · Retries: <strong>${i.retries}</strong> · ${esc(i.createdAt)}</div>
      </div>
      <div class="actions">
        <span class="pill ${i.resolved ? "resolved" : i.status}">${i.resolved ? "Resolved" : i.status}</span>
        <button data-action="retry" data-id="${i.id}">Retry +1</button>
        ${i.resolved ? "" : `<button data-action="resolve" data-id="${i.id}">Mark resolved</button>`}
      </div>
    </article>`).join("");
}

function renderServices() {
  document.getElementById("service-list").innerHTML = SERVICES.map(name => {
    const st = serviceStatus(name);
    const open = incidents.filter(i => i.service === name && !i.resolved).length;
    return `<div class="service"><h3>${esc(name)}</h3><span class="pill ${st}">${st}</span>
      <div class="meta" style="margin-top:8px">${open} open incident${open === 1 ? "" : "s"}</div></div>`;
  }).join("");
}

function render() { renderStats(); renderIncidents(); renderServices(); save(); }

document.getElementById("service").innerHTML =
  SERVICES.map(s => `<option>${esc(s)}</option>`).join("");

document.getElementById("incident-form").addEventListener("submit", e => {
  e.preventDefault();
  const now = new Date();
  const stamp = now.toISOString().slice(0, 10) + " " +
    String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  incidents.unshift({
    id: Date.now(),
    service: document.getElementById("service").value,
    title: document.getElementById("title").value.trim(),
    severity: document.getElementById("severity").value,
    status: document.getElementById("status").value,
    retries: 0,
    resolved: false,
    createdAt: stamp
  });
  e.target.reset();
  document.getElementById("severity").value = "Medium";
  document.getElementById("status").value = "degraded";
  render();
});

document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    renderIncidents();
  });
});

document.getElementById("incident-list").addEventListener("click", e => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const item = incidents.find(i => i.id === Number(btn.dataset.id));
  if (!item) return;
  if (btn.dataset.action === "retry") item.retries += 1;
  if (btn.dataset.action === "resolve") { item.resolved = true; item.status = "up"; }
  render();
});

render();
