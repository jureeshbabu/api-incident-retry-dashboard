"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), core=require("../lib/core");
test("seed stats",()=>{const s=core.stats(core.SEED);assert.equal(s.total,5);assert.equal(s.resolved,1);assert.equal(s.totalRetries,11);});
test("service status derives down>degraded>up",()=>{assert.equal(core.serviceStatus(core.SEED,"Inventory API"),"down");assert.equal(core.serviceStatus(core.SEED,"Payment Gateway API"),"degraded");assert.equal(core.serviceStatus(core.SEED,"Auth Service"),"up");});
test("validation rejects bad input",()=>{assert.ok(core.validateIncident({service:"Nope",title:"",severity:"X",status:"bad"}).length>=4);assert.deepEqual(core.validateIncident({service:"Auth Service",title:"ok",severity:"Low",status:"up"}),[]);});
test("create/retry/resolve",()=>{const i=core.createIncident({service:"Auth Service",title:"  token delay ",severity:"High",status:"degraded"},99,"2026-12-25 20:00");assert.equal(i.title,"token delay");core.retry(i);assert.equal(i.retries,1);core.resolve(i);assert.equal(i.resolved,true);assert.equal(i.status,"up");});
test("filters",()=>{assert.equal(core.filterIncidents(core.SEED,"down").length,1);assert.equal(core.filterIncidents(core.SEED,"resolved").length,1);assert.equal(core.filterIncidents(core.SEED,"bogus").length,0);});
test("esc prevents XSS",()=>{assert.equal(core.esc("<script>"),"&lt;script&gt;");});
