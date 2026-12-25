"use strict";
// Zero-dependency Node server: static UI + JSON REST API (in-memory store).
const http = require("http"), fs = require("fs"), path = require("path");
const core = require("./lib/core");
const PORT = process.env.PORT || 8000;
let incidents = core.SEED.map(i => ({...i}));
let nextId = Math.max(...incidents.map(i=>i.id)) + 1;
const TYPES = {".html":"text/html",".css":"text/css",".js":"text/javascript",".md":"text/markdown",".png":"image/png"};
function send(res, code, body, type="application/json") {
  const data = type==="application/json" ? JSON.stringify(body) : body;
  res.writeHead(code, {"Content-Type": type, "X-Content-Type-Options":"nosniff"});
  res.end(data);
}
function readBody(req){return new Promise((resolve,reject)=>{let b="";req.on("data",c=>{b+=c;if(b.length>65536)reject(new Error("body too large"));});req.on("end",()=>{try{resolve(b?JSON.parse(b):{});}catch(e){reject(new Error("invalid JSON"));}});});}
const server = http.createServer(async (req,res)=>{
  const url = new URL(req.url, "http://localhost");
  try {
    if (url.pathname === "/api/health") return send(res,200,{status:"UP"});
    if (url.pathname === "/api/services" && req.method==="GET")
      return send(res,200, core.SERVICES.map(name=>({name,status:core.serviceStatus(incidents,name),
        openIncidents: incidents.filter(i=>i.service===name&&!i.resolved).length})));
    if (url.pathname === "/api/stats" && req.method==="GET") return send(res,200,core.stats(incidents));
    if (url.pathname === "/api/incidents" && req.method==="GET")
      return send(res,200, core.filterIncidents(incidents, url.searchParams.get("filter")||"all"));
    if (url.pathname === "/api/incidents" && req.method==="POST") {
      const body = await readBody(req);
      const now = new Date().toISOString().slice(0,16).replace("T"," ");
      const item = core.createIncident(body, nextId++, now);
      incidents.unshift(item); return send(res,201,item);
    }
    const m = url.pathname.match(/^\/api\/incidents\/(\d+)\/(retry|resolve)$/);
    if (m && req.method==="POST") {
      const item = incidents.find(i=>i.id===Number(m[1]));
      if (!item) return send(res,404,{error:"incident not found"});
      return send(res,200, m[2]==="retry" ? core.retry(item) : core.resolve(item));
    }
    if (url.pathname.startsWith("/api/")) return send(res,404,{error:"not found"});
    const file = url.pathname==="/" ? "index.html" : url.pathname.slice(1);
    const full = path.join(__dirname, file);
    if (!full.startsWith(__dirname) || !fs.existsSync(full) || fs.statSync(full).isDirectory())
      return send(res,404,{error:"not found"});
    return send(res,200,fs.readFileSync(full), TYPES[path.extname(full)]||"application/octet-stream");
  } catch(e) { return send(res, e.errors?400:500, {error:e.message, errors:e.errors||undefined}); }
});
if (require.main===module) server.listen(PORT,()=>console.log("Dashboard at http://localhost:"+PORT));
module.exports = server;
