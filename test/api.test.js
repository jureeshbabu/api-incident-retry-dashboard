"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const server=require("../server");
let base;
test.before(async()=>{await new Promise(r=>server.listen(0,r));base="http://127.0.0.1:"+server.address().port;});
test.after(()=>server.close());
test("health + stats",async()=>{assert.equal((await (await fetch(base+"/api/health")).json()).status,"UP");assert.equal((await (await fetch(base+"/api/stats")).json()).total,5);});
test("create validates and persists, retry/resolve work",async()=>{
  const bad=await fetch(base+"/api/incidents",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({service:"X"})});
  assert.equal(bad.status,400);
  const ok=await fetch(base+"/api/incidents",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({service:"Auth Service",title:"Token delay",severity:"High",status:"degraded"})});
  assert.equal(ok.status,201); const item=await ok.json();
  const retried=await (await fetch(base+"/api/incidents/"+item.id+"/retry",{method:"POST"})).json(); assert.equal(retried.retries,1);
  const resolved=await (await fetch(base+"/api/incidents/"+item.id+"/resolve",{method:"POST"})).json(); assert.equal(resolved.resolved,true);
  assert.equal((await fetch(base+"/api/incidents/99999/retry",{method:"POST"})).status,404);
});
test("static index served",async()=>{const r=await fetch(base+"/");assert.equal(r.status,200);assert.match(await r.text(),/Incident/);});
