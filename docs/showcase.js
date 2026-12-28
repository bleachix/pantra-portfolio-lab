"use strict";
const scenario = (before,after,volume,rate,setup,recurring) => {
  const hours=(before-after)*volume/60, gross=hours*rate, net=gross-recurring;
  return {hours, gross, net, year:net*12-setup, payback:net>0?setup/net:null};
};
if(typeof module!=="undefined"&&module.exports) module.exports={scenario};
if(typeof window!=="undefined"&&typeof document!=="undefined"){
  const data=window.DEMO, $=id=>document.getElementById(id);
  const number=(n,d=0)=>new Intl.NumberFormat("en-GB",{maximumFractionDigits:d,minimumFractionDigits:0}).format(n);
  const euro=n=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
  const element=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e};
  const stat=(value,label,warn=false)=>{const out=element("div","stat"+(warn?" warn":""));out.append(element("strong","",value),element("span","",label));return out};
  const c=data.construction, s=c.summary, p=data.process, m=p.metrics, db=data.dashboard;
  $("construction-stats").replaceChildren(stat(s.readable+"/"+s.files,"Readable files"),stat(s.present+"/"+s.required,"Required types"),stat(s.errors,"Critical findings",true),stat(s.warnings,"Warnings"));
  const typeNames={"Pläne":"Drawings","Leistungsverzeichnis":"Bill of quantities","BIM-Anforderungen":"BIM requirements","IFC-Modell":"IFC model"};
  c.checklist.forEach(item=>{const li=element("li");li.append(element("span","",typeNames[item.type]||item.type),element("b","",item.present?"✓ Present":"Missing"));$("checklist").append(li)});
  c.findings.forEach(item=>{const f=element("div","finding");f.append(element("p","",item.title.includes("Projektnummer")?"Conflicting project identifiers — manual review required":item.title));item.refs.forEach(r=>{const ref=element("div","ref");ref.append(element("span","",r.file+" · p. "+r.page),element("code","",r.text));f.append(ref)});$("finding").append(f)});
  const maxStep=Math.max(...p.steps.flatMap(step=>[step.before,step.after]));
  p.steps.forEach(step=>{const row=element("div","bar-row"), name=element("div","name");name.append(element("span","",step.name),element("small","",step.before+" → "+step.after+" min"));row.append(name);const pair=element("div","pair");[[step.before,"as-is"],[step.after,"to-be"]].forEach(([v,cls])=>{const track=element("div","track"), bar=element("i",cls);bar.style.width=(100*v/maxStep)+"%";track.append(bar);pair.append(track)});row.append(pair);$("process-bars").append(row)});
  const controls=[["volume","Monthly cases",0,250,5,number],["rate","Hourly capacity value (€)",10,100,5,euro],["setup","One-time setup cost (€)",0,5000,50,euro],["recurring","Monthly recurring cost (€)",0,1500,5,euro]];
  function renderScenario(){const inputs={};controls.forEach(([key,,,,,format])=>{inputs[key]=+$("input-"+key).value;$("output-"+key).textContent=format(inputs[key])});const r=scenario(m.before_min,m.after_min,inputs.volume,inputs.rate,inputs.setup,inputs.recurring);$("process-stats").replaceChildren(stat(number(r.hours,1)+" h","Modeled capacity/month"),stat(euro(r.net),"Net time-value/month",r.net<0),stat(euro(r.year),"First-year modeled value",r.year<0),stat(r.payback===null?"n/a":number(r.payback,2)+" mo","Simple payback"))}
  controls.forEach(([key,title,min,max,step])=>{const control=element("div","control"), label=element("label");label.htmlFor="input-"+key;const out=element("output");out.id="output-"+key;out.htmlFor="input-"+key;label.append(element("span","",title),out);const input=element("input");input.id="input-"+key;input.type="range";input.min=min;input.max=max;input.step=step;input.value=p.assumptions[key];input.addEventListener("input",renderScenario);control.append(label,input);$("controls").append(control)});
  $("reset").addEventListener("click",()=>{controls.forEach(([key])=>$("input-"+key).value=p.assumptions[key]);renderScenario()});renderScenario();
  $("dashboard-stats").replaceChildren(stat(euro(db.revenue),"Revenue"),stat(euro(db.result),"Modeled result"),stat(number(db.margin_pct,2)+"%","Margin"),stat(number(db.utilization_pct,2)+"%","Weighted utilization"));
  const maxSeries=Math.max(...db.series.flatMap(r=>[r.umsatz,r.kosten]));
  db.series.forEach(row=>{const month=element("div","month"), bars=element("div","bars");[[row.umsatz,"as-is","Revenue"],[row.kosten,"to-be","Recorded costs"]].forEach(([v,cls,type])=>{const bar=element("i",cls);bar.style.height=(100*v/maxSeries)+"%";bar.title=row.monat+" "+type+": "+euro(v);bars.append(bar)});month.append(bars,element("span","",row.monat.slice(-2)));$("series").append(month);const tr=element("tr");[row.monat,euro(row.umsatz),euro(row.kosten),euro(row.ergebnis)].forEach(v=>tr.append(element("td","",v)));$("series-table").append(tr)});
}
