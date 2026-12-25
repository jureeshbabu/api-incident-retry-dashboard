"use strict";
// Shared domain logic: used by browser UI, Node API server, and tests.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.IncidentCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  const SERVICES = ["Customer Service","Order Service","Payment Gateway API","Notification Service","Inventory API","Auth Service"];
  const SEVERITIES = ["Low","Medium","High","Critical"];
  const STATUSES = ["up","degraded","down"];
  const SEED = [
    {id:1,service:"Payment Gateway API",title:"Intermittent 502 from downstream",severity:"High",status:"degraded",retries:3,resolved:false,createdAt:"2026-12-25 17:40"},
    {id:2,service:"Order Service",title:"Kafka consumer lag rising",severity:"Medium",status:"degraded",retries:1,resolved:false,createdAt:"2026-12-25 17:52"},
    {id:3,service:"Customer Service",title:"Health check passing",severity:"Low",status:"up",retries:0,resolved:false,createdAt:"2026-12-25 18:02"},
    {id:4,service:"Inventory API",title:"Timeout after 3s on stock lookup",severity:"Critical",status:"down",retries:5,resolved:false,createdAt:"2026-12-25 18:05"},
    {id:5,service:"Notification Service",title:"Email queue drained after retry",severity:"Medium",status:"up",retries:2,resolved:true,createdAt:"2026-12-25 16:30"}
  ];
  function validateIncident(input) {
    const errors = [];
    if (!input || typeof input !== "object") return ["body must be an object"];
    if (!SERVICES.includes(input.service)) errors.push("service must be one of: " + SERVICES.join(", "));
    if (!input.title || !String(input.title).trim()) errors.push("title is required");
    if (input.title && String(input.title).trim().length > 90) errors.push("title must be <= 90 characters");
    if (!SEVERITIES.includes(input.severity)) errors.push("severity must be Low, Medium, High or Critical");
    if (!STATUSES.includes(input.status)) errors.push("status must be up, degraded or down");
    return errors;
  }
  function createIncident(input, id, createdAt) {
    const errors = validateIncident(input);
    if (errors.length) { const e = new Error(errors.join("; ")); e.errors = errors; throw e; }
    return { id, service: input.service, title: String(input.title).trim(), severity: input.severity,
      status: input.status, retries: 0, resolved: false, createdAt };
  }
  function serviceStatus(incidents, name) {
    const open = incidents.filter(i => i.service === name && !i.resolved);
    if (open.some(i => i.status === "down")) return "down";
    if (open.some(i => i.status === "degraded")) return "degraded";
    return "up";
  }
  function stats(incidents) {
    return { total: incidents.length, open: incidents.filter(i=>!i.resolved).length,
      resolved: incidents.filter(i=>i.resolved).length,
      totalRetries: incidents.reduce((a,i)=>a+(i.retries||0),0),
      servicesUp: SERVICES.filter(s=>serviceStatus(incidents,s)==="up").length,
      servicesTotal: SERVICES.length };
  }
  function filterIncidents(incidents, filter) {
    if (!filter || filter === "all") return incidents.slice();
    if (filter === "resolved") return incidents.filter(i=>i.resolved);
    if (STATUSES.includes(filter)) return incidents.filter(i=>!i.resolved && i.status===filter);
    return [];
  }
  function retry(incident) { incident.retries += 1; return incident; }
  function resolve(incident) { incident.resolved = true; incident.status = "up"; return incident; }
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  return { SERVICES, SEVERITIES, STATUSES, SEED, validateIncident, createIncident, serviceStatus, stats, filterIncidents, retry, resolve, esc };
});
