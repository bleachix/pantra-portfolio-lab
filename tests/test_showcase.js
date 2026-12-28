"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const {scenario}=require("../docs/showcase.js");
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
console.log("Showcase: scenario calculations and generated-output DOM harness passed (not browser E2E)");
