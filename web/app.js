"use strict";
const $=id=>document.getElementById(id);
const html=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const eur=n=>n==null?"—":new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
const num=(n,d=1)=>n==null?"—":new Intl.NumberFormat("de-DE",{maximumFractionDigits:d}).format(n);
const pct=n=>n==null?"—":num(n)+" %";
const safePct=n=>Math.max(0,Math.min(100,Number(n)||0));
const kpi=(label,value,note="",cls="")=>`<div class="kpi"><div class="metric-label">${html(label)}</div><div class="metric ${cls}">${html(value)}</div><div class="metric-note">${html(note)}</div></div>`;
const detail=(label,value,cls="")=>`<div class="detail-row"><span>${html(label)}</span><strong class="${cls}">${html(value)}</strong></div>`;
const source=r=>`<div class="source"><small>${html(r.file)} · Seite ${html(r.page)}</small>${html(r.text||"(kein Text)")}</div>`;
function notify(message,type=""){const n=$("notice");n.textContent=message;n.className=message?"notice "+type:"";}
async function api(path,data){
 const response=await fetch(path,data===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 let obj;try{obj=await response.json()}catch{throw new Error("Serverantwort konnte nicht gelesen werden.");}
 if(!response.ok)throw new Error(obj.error||"Anfrage fehlgeschlagen.");return obj;
}
async function perform(btn,fn,message="Wird verarbeitet …"){
 const old=btn?.textContent;if(btn)btn.disabled=true;notify(message,"busy");
 try{await fn();notify("");}catch(e){notify(e.message||String(e),"error");}finally{if(btn){btn.disabled=false;btn.textContent=old;}}
}
function download(name,text,type="text/plain;charset=utf-8"){
 const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
function csvCell(v){let s=String(v??"");if(/^[=+@-]/.test(s)&&typeof v!=="number")s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
const csvRows=rows=>rows.map(row=>row.map(csvCell).join(";")).join("\r\n");
const names={home:"Übersicht",construction:"Construction",process:"Process Studio",dashboard:"Performance"};
let current="home";
function openView(name){
 if(!names[name])name="home";current=name;
 document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!==name);document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("crumb").textContent=names[name];notify("");window.scrollTo({top:0,behavior:"instant"});if(location.hash!=="#"+name)location.hash=name;
 if(name==="process"&&!state.steps.length)loadProcess();
 if(name==="dashboard"&&!state.csv)loadDashboard();
}
document.querySelectorAll("[data-view], [data-open]").forEach(b=>b.addEventListener("click",()=>openView(b.dataset.view||b.dataset.open)));
window.addEventListener("hashchange",()=>{const v=location.hash.slice(1);if(v!==current)openView(v);});
const state={files:[],docs:null,steps:[],processResult:null,csv:"",dashboard:null,dataSource:""};
const required=["Pläne","Leistungsverzeichnis","BIM-Anforderungen","IFC-Modell"];
$("required-list").innerHTML=required.map(x=>`<label><input type="checkbox" value="${html(x)}" checked>${html(x)}</label>`).join("");
function renderFiles(){
 $("file-list").innerHTML=state.files.length?state.files.map((f,i)=>`<div class="file-entry"><span>${html(f.name)}</span><button type="button" data-remove="${i}" aria-label="Datei entfernen">×</button></div>`).join(""):"Noch keine Dateien ausgewählt.";
 $("file-list").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{state.files.splice(Number(b.dataset.remove),1);invalidateDocuments();renderFiles();});
}
function invalidateDocuments(){state.docs=null;$("doc-result").hidden=true;}
$("files").onchange=async e=>{
 const chosen=[...e.target.files]; e.target.value="";
 await perform(null,async()=>{
  if(state.files.length+chosen.length>20)throw new Error("Maximal 20 Dateien.");
  let total=state.files.reduce((a,b)=>a+b.data.length*0.75,0);
  const newFiles=[];
  for(const f of chosen){
   if(f.size>8*1024*1024)throw new Error(f.name+": maximal 8 MB.");
   total+=f.size;if(total>24*1024*1024)throw new Error("Gesamtlimit 24 MB.");
   const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(",")[1]);r.onerror=rej;r.readAsDataURL(f);});
   newFiles.push({name:f.name,data});
  }
  state.files.push(...newFiles);invalidateDocuments();renderFiles();
 });
};
$("demo-doc").onclick=()=>perform($("demo-doc"),async()=>{state.files=(await api("/api/demo/construction")).files;invalidateDocuments();renderFiles();await runDocs();});
$("required-list").onchange=invalidateDocuments;
async function runDocs(){
 const req=[...$("required-list").querySelectorAll("input:checked")].map(x=>x.value);
 state.docs=await api("/api/analyze",{files:state.files,required:req});renderDocs();
}
$("run-doc").onclick=()=>perform($("run-doc"),runDocs,"Dateien werden lokal ausgelesen …");
function renderDocs(){
 const d=state.docs,s=d.summary;
 $("doc-kpis").innerHTML=kpi("Geprüfte Dateien",s.readable+" / "+s.files,"Text erkannt")+kpi("Soll-Unterlagen",s.present+" / "+s.required,"Klassifizierung erkannt")+kpi("Kritische Hinweise",s.errors,"Manuell auflösen",s.errors?"bad":"good")+kpi("Prüfhinweise",s.warnings,"Keine Freigabe");
 $("findings").innerHTML=d.findings.length?d.findings.map(f=>`<div class="finding-row"><b><span class="badge ${f.severity}">${f.severity==="error"?"KRITISCH":"PRÜFEN"}</span>${html(f.title)}</b><p>${html(f.detail)}</p>${f.refs.map(source).join("")}</div>`).join(""):"Keine Hinweise durch die aktuellen Regeln erkannt.";
 $("check-results").innerHTML=d.checklist.map(r=>`<div class="check-result"><span>${html(r.type)}</span><span class="badge ${r.present?"ok":"error"}">${r.present?"ERKANNT":"FEHLT"}</span></div>`).join("")||"Keine Soll-Unterlagen ausgewählt.";
 $("documents").innerHTML=d.documents.map(f=>`<details class="document"><summary>${html(f.name)}</summary><small>${html(f.type)} · ${f.pages} S. · ${num(f.chars,0)} Zeichen</small>${f.error?`<p class="bad">${html(f.error)}</p>`:Object.entries(f.fields).map(([key,refs])=>`<p><b>${html(key)}:</b> ${refs.map(r=>html(r.value)+" (S. "+r.page+")").join(", ")}</p>`).join("")}</details>`).join("");
 $("search-results").innerHTML="";$("doc-result").hidden=false;
}
$("export-doc").onclick=()=>{
 if(!state.docs)return; const d=state.docs;
 const rows=[["Schweregrad","Feststellung","Details","Datei / Seite","Beleg"]];
 for(const f of d.findings){if(f.refs.length){for(const r of f.refs)rows.push([f.severity,f.title,f.detail,r.file+" / "+r.page,r.text]);}else rows.push([f.severity,f.title,f.detail,"",""]);}
 download("baupruefung.csv","\ufeff"+csvRows(rows),"text/csv;charset=utf-8");
};
$("export-corpus").onclick=()=>{if(!state.docs)return;if(!confirm("Der JSON-Export enthält extrahierte Dokumenttexte. Nur für berechtigte Zwecke weitergeben. Exportieren?"))return;download("retrieval_corpus.json",JSON.stringify({documents:state.docs.documents,corpus:state.docs.corpus},null,2),"application/json");};
$("search-doc").onclick=()=>perform($("search-doc"),async()=>{
 const query=$("query").value.trim();if(!query)throw new Error("Bitte eine Frage eingeben.");
 const result=await api("/api/search",{query,corpus:state.docs.corpus,use_model:$("use-model").checked,model:$("model").value.trim()});
 $("search-results").innerHTML=(result.answer?`<div class="answer"><b>${result.used_model?"KI-Entwurf (Quellen prüfen)":"Hinweis"}</b><br>${html(result.answer)}</div>`:"")+(result.hits.length?result.hits.map((r,i)=>source({...r,file:"["+String(i+1)+"] "+r.file})).join(""):"<p class='hint'>Keine passenden Wörter in den extrahierten Textstellen gefunden.</p>");
},"Textstellen werden gesucht …");
$("query").onkeydown=e=>{if(e.key==="Enter")$("search-doc").click();};
async function loadProcess(){await perform($("demo-process"),async()=>{const p=await api("/api/demo/process");applyProcess(p);await calculateProcess();});}
$("demo-process").onclick=loadProcess;
function applyProcess(p){
 if(!p||!Array.isArray(p.steps)||!p.assumptions)throw new Error("Ungültiges Prozess-JSON.");
 $("process-name").value=String(p.name||"Prozess");for(const k of ["volume","rate","setup","recurring"])$(k).value=p.assumptions[k]??"";
 state.steps=p.steps.slice(0,30).map(s=>({name:String(s.name??""),role:String(s.role??""),before:s.before,after:s.after,automation:String(s.automation??"")}));renderSteps();invalidateProcess();
}
function invalidateProcess(){state.processResult=null;$("process-result").hidden=true;}
function renderSteps(){
 const columns=["name","role","before","after","automation"];
 $("steps").innerHTML=state.steps.map((s,i)=>`<tr>${columns.map(k=>`<td><input aria-label="${k} ${i+1}" data-index="${i}" data-field="${k}" ${["before","after"].includes(k)?'type="number" min="0" step="0.1"':'type="text"'} value="${html(s[k])}"></td>`).join("")}<td><button data-delete="${i}" aria-label="Schritt löschen">×</button></td></tr>`).join("");
 $("steps").querySelectorAll("[data-field]").forEach(i=>i.oninput=()=>{state.steps[Number(i.dataset.index)][i.dataset.field]=i.value;invalidateProcess();});
 $("steps").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{state.steps.splice(Number(b.dataset.delete),1);renderSteps();invalidateProcess();});
}
$("add-step").onclick=()=>{if(state.steps.length>=30){notify("Maximal 30 Schritte.","error");return;}state.steps.push({name:"Neuer Schritt",role:"Team",before:0,after:0,automation:""});renderSteps();invalidateProcess();};
["volume","rate","setup","recurring","process-name"].forEach(k=>$(k).oninput=invalidateProcess);
function processPayload(){return {name:$("process-name").value,assumptions:Object.fromEntries(["volume","rate","setup","recurring"].map(k=>[k,$(k).value])),steps:state.steps};}
async function calculateProcess(){
 state.processResult=await api("/api/process",processPayload());renderProcess();
}
$("run-process").onclick=()=>perform($("run-process"),calculateProcess);
function renderProcess(){
 const p=state.processResult;
 $("proc-kpis").innerHTML=kpi("IST → SOLL",num(p.before_min)+" → "+num(p.after_min)+" min",pct(p.reduction_pct)+" Zeitreduktion")+kpi("Zeitpotenzial / Monat",num(p.hours_month)+" h","Vorgänge × Zeitdifferenz",p.hours_month>=0?"good":"bad")+kpi("Netto-Potenzial / Monat",eur(p.net_month),"abzgl. laufender Kosten",p.net_month>=0?"good":"bad")+kpi("Amortisation",p.payback_months==null?"Nicht erreicht":num(p.payback_months)+" Mon.","Jahr 1: "+eur(p.net_year));
 for(const [mode,element,label] of [["before","flow-before","IST"],["after","flow-after","SOLL"]]){
  $(element).innerHTML=`<span class="flow-label">${label}</span>`+p.steps.map(s=>`<span class="arrow">→</span><div class="process-step ${mode==="after"?"after":""}"><strong>${html(s.name)}</strong><small>${html(s.role)} · ${num(s[mode])} min</small></div>`).join("");
 }
 const max=Math.max(1,...p.steps.flatMap(s=>[s.before,s.after]));
 $("process-bars").innerHTML=p.steps.map(s=>`<div class="bar-row"><span>${html(s.name)}</span><div class="bar-pair"><div class="bar-track"><div class="bar-fill" style="width:${safePct(s.before/max*100)}%"></div></div><div class="bar-track"><div class="bar-fill teal" style="width:${safePct(s.after/max*100)}%"></div></div></div><span>${num(s.before)} / ${num(s.after)} min</span></div>`).join("");
 $("process-result").hidden=false;
}
$("export-process").onclick=()=>perform($("export-process"),async()=>{await calculateProcess();download("process_case_study.json",JSON.stringify({...processPayload(),metrics:state.processResult,assumption_status:"Szenario, nicht gemessen"},null,2),"application/json");});
$("import-process").onchange=e=>perform(null,async()=>{const f=e.target.files[0];e.target.value="";if(f){if(f.size>1e6)throw new Error("JSON zu groß.");const p=JSON.parse(await f.text());const normalized=await api("/api/process",{steps:p.steps,assumptions:p.assumptions});applyProcess(p);state.processResult=normalized;renderProcess();}});
for(const [id,mode] of [["bpmn-before","before"],["bpmn-after","after"]])$(id).onclick=()=>perform($(id),async()=>{const {xml}=await api("/api/bpmn",{steps:state.steps,mode});download(mode==="before"?"ist_prozess.bpmn":"soll_prozess.bpmn",xml,"application/xml");});

async function loadDashboard(){await perform($("demo-dashboard"),async()=>{const d=await api("/api/demo/dashboard");await setDashboard(d.csv,"Synthetische Beispieldaten");});}
$("demo-dashboard").onclick=loadDashboard;
async function setDashboard(csv,label){
 const res=await api("/api/dashboard",{csv});
 state.csv=csv;state.dashboard=res;state.dataSource=label;
 const months=res.rows.map(r=>r.monat);
 for(const id of ["start-month","end-month"])$(id).innerHTML=months.map(m=>`<option value="${html(m)}">${html(m)}</option>`).join("");
 $("start-month").value=months[0];$("end-month").value=months.at(-1);$("growth").value=0;$("cost-change").value=0;
 renderDashboard();
}
$("import-dashboard").onchange=e=>perform(null,async()=>{const f=e.target.files[0];e.target.value="";if(f){if(f.size>2e6)throw new Error("CSV zu groß.");await setDashboard(await f.text(),f.name);}});
let dashTimer;
for(const id of ["start-month","end-month","growth","cost-change"])$(id).oninput=()=>{
 $("growth-val").textContent=$("growth").value+"%";$("cost-val").textContent=$("cost-change").value+"%";
 clearTimeout(dashTimer);dashTimer=setTimeout(()=>perform(null,refreshDashboard),100);
};
let dashRequest=0;
async function refreshDashboard(){
 const token=++dashRequest;
 const res=await api("/api/dashboard",{csv:state.csv,start:$("start-month").value,end:$("end-month").value,growth:Number($("growth").value),cost_change:Number($("cost-change").value)});
 if(token===dashRequest){state.dashboard=res;renderDashboard();}
}
function renderDashboard(){
 const m=state.dashboard.metrics,t=m.totals;
 $("growth-val").textContent=$("growth").value+"%";$("cost-val").textContent=$("cost-change").value+"%";
 $("data-source").textContent=state.dataSource+" · "+state.dashboard.rows.length+" Monate · vereinfachte Ergebnisrechnung";
 $("dash-kpis").innerHTML=kpi("Umsatz",eur(m.revenue),m.series.length+" Monate")+kpi("Operatives Ergebnis*",eur(m.result),"Umsatz minus erfasste Kosten",m.result>=0?"good":"bad")+kpi("Ergebnismarge*",pct(m.margin_pct),"Ergebnis / Umsatz")+kpi("Auslastung",pct(m.utilization_pct),"Abrechenbare Stunden / Kapazität");
 const series=m.series,max=Math.max(1,...series.flatMap(r=>[r.umsatz,r.kosten]));
 $("revenue-chart").innerHTML=`<div class="chart-scale"><span>0 €</span><span>Maximum: ${eur(max)}</span></div><div class="chart-box">${series.map(r=>`<div class="chart-group" title="${html(r.monat+": Umsatz "+eur(r.umsatz)+", Kosten "+eur(r.kosten))}"><div class="bar" style="height:${safePct(r.umsatz/max*100)}%"></div><div class="bar teal" style="height:${safePct(r.kosten/max*100)}%"></div></div>`).join("")}</div><div class="chart-labels">${series.map((r,i)=>`<span>${series.length<=15||i%Math.ceil(series.length/15)===0?html(r.monat.slice(2)):""}</span>`).join("")}</div>`;
 const costs=[["Personal",t.personal,"#2875b9"],["Material",t.material,"#29a897"],["Sonstige",t.sonstige,"#a3b9d6"]];
 $("cost-structure").innerHTML=`<div class="segmented">${costs.map(([l,v,c])=>`<div style="width:${safePct(m.costs?v/m.costs*100:0)}%;background:${c}"></div>`).join("")}</div>`+costs.map(([l,v,c])=>`<div class="detail-row"><span class="cost-label"><i style="background:${c}"></i>${l}</span><strong>${eur(v)}<small class="muted"> · ${pct(m.costs?v/m.costs*100:null)}</small></strong></div>`).join("")+detail("Gesamtkosten",eur(m.costs));
 $("scenario").innerHTML=detail("Ausgangsergebnis",eur(m.result))+detail("Szenario-Umsatz",eur(m.scenario_revenue))+detail("Szenario-Kosten",eur(m.scenario_costs))+detail("Szenario-Ergebnis",eur(m.scenario_result))+detail("Veränderung",eur(m.scenario_delta),m.scenario_delta>=0?"good":"bad");
 $("capacity").innerHTML=detail("Kunden im letzten Monat",num(m.latest_customers,0))+detail("Ø Kunden / Monat",num(m.avg_customers))+detail("Abrechenbare Stunden",num(t.abrechenbare_stunden,0)+" h")+detail("Verfügbare Kapazität",num(t.kapazitaet_stunden,0)+" h")+detail("Nicht abrechenbare Kapazität",num(t.kapazitaet_stunden-t.abrechenbare_stunden,0)+" h");
 $("dash-table").innerHTML=series.map(r=>`<tr><td>${html(r.monat)}</td><td>${eur(r.umsatz)}</td><td>${eur(r.kosten)}</td><td class="${r.ergebnis>=0?"good":"bad"}">${eur(r.ergebnis)}</td><td>${num(r.kunden,0)}</td><td>${pct(r.kapazitaet_stunden?r.abrechenbare_stunden/r.kapazitaet_stunden*100:null)}</td></tr>`).join("");
 $("dash-result").hidden=false;
}
$("export-dashboard").onclick=()=>{if(!state.dashboard)return;const columns=["monat","umsatz","personal","material","sonstige","kunden","abrechenbare_stunden","kapazitaet_stunden"];download("performance_powerbi.csv","\ufeff"+csvRows([columns,...state.dashboard.metrics.series.map(r=>columns.map(k=>r[k]))]),"text/csv;charset=utf-8");};
openView(location.hash.slice(1)||"home");
