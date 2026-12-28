"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const {scenario,constructionBaseline,constructionScenario,analyticsScenario}=require("../docs/showcase.js");
const result=scenario(60,33,60,35,900,65);
assert.equal(result.hours,27);
assert.equal(result.net,880);
assert.equal(result.year,9660);
assert.equal(result.payback,900/880);
assert.equal(scenario(60,33,0,35,900,65).payback,null);
assert.equal(scenario(60,60,60,35,900,0).payback,null);
assert.equal(scenario(60,33,20,35,900,65).net,250);
// Minimal DOM harness exercising markup IDs, generated demo rendering and input/reset events.
// This is not a real browser, layout test, or a substitute for Playwright.
const nodes=new Map();
class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.events={};this.value="";this.textContent=""}
 set id(value){this._id=value;nodes.set(value,this)}
 get id(){return this._id}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 addEventListener(event,handler){this.events[event]=handler}
}
for(const match of fs.readFileSync(path.join(root,"docs/index.html"),"utf8").matchAll(/\bid="([^"]+)"/g)){const node=new Node("div");node.id=match[1]}
global.window={};global.document={createElement:tag=>new Node(tag),getElementById:id=>nodes.get(id)};
require("../docs/demo-data.js");
const demo=window.DEMO;
const original=constructionBaseline(demo.construction);
const baseline=constructionScenario(original);
assert.deepEqual([baseline.files,baseline.required,baseline.present,baseline.errors,baseline.warnings],[4,4,4,1,0]);
assert.equal(baseline.findings[0].refs[1].value,"MQ-2026-02");
const reconciled=original.map(d=>({...d,identifier:d.hasIdField?"  mq-2026-01 ":""}));
assert.equal(constructionScenario(reconciled).errors,0);
const missing=reconciled.map((d,i)=>({...d,included:i!==3}));
assert.equal(constructionScenario(missing).errors,1);
assert.equal(constructionScenario(missing).present,3);
missing[3].required=false;
assert.equal(constructionScenario(missing).errors,0);
missing[1].identifier="";
assert.equal(constructionScenario(missing).warnings,1);
assert.equal(constructionScenario(missing).findings[0].refs[0].edited,true);
const db=demo.dashboard;
const reference=analyticsScenario(db.series,"2026-01","2026-12");
for(const metric of ["revenue","costs","result"])assert.equal(reference[metric],db[metric]);
assert.ok(Math.abs(reference.margin-db.margin_pct)<1e-10);
assert.ok(Math.abs(reference.utilization-db.utilization_pct)<1e-10);
const filtered=analyticsScenario(db.series,"2026-01","2026-01",10,10);
assert.equal(filtered.rows.length,1);assert.equal(filtered.revenue,42350);
assert.equal(filtered.costs,34940);assert.equal(filtered.result,7410);
assert.equal(filtered.baseResult,6100);assert.equal(filtered.delta,1310);
assert.equal(filtered.utilization,81.6);
assert.equal(analyticsScenario(db.series,"2027-01","2027-12"),null);
assert.equal(analyticsScenario(db.series,"2026-01","2026-01",-100,0).margin,null);

delete require.cache[require.resolve("../docs/showcase.js")];require("../docs/showcase.js");
assert.equal(nodes.get("construction-stats").children.length,4);
assert.equal(nodes.get("checklist").children.length,4);
assert.equal(nodes.get("finding").children.length,1);
assert.equal(nodes.get("process-bars").children.length,5);
assert.equal(nodes.get("series").children.length,12);
assert.equal(nodes.get("series-table").children.length,12);
const before=nodes.get("process-stats").children[1].children[0].textContent;
nodes.get("input-volume").value=20;nodes.get("input-volume").events.input();
assert.notEqual(nodes.get("process-stats").children[1].children[0].textContent,before);
nodes.get("reset").events.click();
assert.equal(nodes.get("process-stats").children[1].children[0].textContent,before);
// Construction inputs and resets exercise the actual page handlers.
assert.equal(nodes.get("construction-controls").children.length,4);
const statValue=(id,index)=>String(nodes.get(id).children[index].children[0].textContent);
assert.equal(statValue("construction-stats",2),"1");
nodes.get("doc-id-1").value="MQ-2026-01";nodes.get("doc-id-1").events.input();
assert.equal(statValue("construction-stats",2),"0");
nodes.get("doc-included-3").checked=false;nodes.get("doc-included-3").events.change();
assert.equal(statValue("construction-stats",0),"3");
assert.equal(statValue("construction-stats",1),"3/4");
assert.equal(statValue("construction-stats",2),"1");
nodes.get("doc-required-3").checked=false;nodes.get("doc-required-3").events.change();
assert.equal(statValue("construction-stats",2),"0");
nodes.get("doc-id-1").value="";nodes.get("doc-id-1").events.input();
assert.equal(statValue("construction-stats",3),"1");
nodes.get("construction-reset").events.click();
assert.equal(statValue("construction-stats",0),"4");assert.equal(statValue("construction-stats",2),"1");
assert.equal(nodes.get("doc-id-1").value,"MQ-2026-02");
assert.equal(nodes.get("doc-included-3").checked,true);
// Analytics range + sliders: filtering changes rows, scenario modifies results,
// date corrections keep a valid period, reset restores verified baseline.
const dashboardBefore=statValue("dashboard-stats",0);
nodes.get("analytics-to").value="2026-01";nodes.get("analytics-to").events.change();
assert.equal(nodes.get("series").children.length,1);assert.equal(nodes.get("series-table").children.length,1);
nodes.get("analytics-revenue").value=10;nodes.get("analytics-revenue").events.input();
nodes.get("analytics-personnel").value=10;nodes.get("analytics-personnel").events.input();
assert.match(statValue("dashboard-stats",0),/42,350/);
assert.match(statValue("dashboard-stats",1),/7,410/);
assert.match(nodes.get("analytics-comparison").textContent,/1,310/);
nodes.get("analytics-from").value="2026-06";nodes.get("analytics-from").events.change();
assert.equal(nodes.get("analytics-to").value,"2026-06");
assert.equal(nodes.get("series").children.length,1);
nodes.get("analytics-reset").events.click();
assert.equal(nodes.get("series").children.length,12);assert.equal(statValue("dashboard-stats",0),dashboardBefore);
assert.equal(nodes.get("analytics-personnel").value,0);
console.log("Showcase: all three scenario calculations and generated-output DOM handler tests passed (not browser E2E)");
