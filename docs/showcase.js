"use strict";
const scenario = (before,after,volume,rate,setup,recurring) => {
  const hours=(before-after)*volume/60, gross=hours*rate, net=gross-recurring;
  return {hours, gross, net, year:net*12-setup, payback:net>0?setup/net:null};
};
// Browser-only simulation of the relevant deterministic backend rules.
const normalizeId=value=>String(value??"").trim().replace(/\s+/g," ").toLowerCase();
const constructionBaseline=data=>data.documents.map(doc=>{
  const field=doc.fields["Projektnummer"]?.[0]??null;
  return {file:doc.name,type:doc.type,required:data.checklist.some(x=>x.type===doc.type),included:!doc.error&&doc.chars>0,hasIdField:!!field,identifier:field?.value??"",original:field?.value??"",page:field?.page??null};
});
const constructionScenario=documents=>{
  const included=documents.filter(d=>d.included), required=documents.filter(d=>d.required);
  const checklist=documents.map(d=>({type:d.type,required:d.required,present:included.some(x=>x.type===d.type)}));
  const findings=[];
  for(const item of checklist){
    if(item.required&&!item.present) findings.push({severity:"error",title:"Missing required document",detail:item.type+" is required but no synthetic document of this type is included.",refs:[]});
  }
  const fields=included.filter(d=>d.hasIdField);
  const asRef=d=>({file:d.file,page:d.page,value:d.identifier,edited:d.identifier!==d.original});
  const identified=fields.filter(d=>normalizeId(d.identifier));
  for(const d of fields.filter(d=>!normalizeId(d.identifier))){
    findings.push({severity:"warning",title:"Project identifier absent",detail:"A blank synthetic project-ID field needs manual review.",refs:[asRef(d)]});
  }
  if(new Set(identified.map(d=>normalizeId(d.identifier))).size>1){
    findings.unshift({severity:"error",title:"Conflicting project identifiers — manual review required",detail:"Included documents contain different normalized identifiers. The rule does not decide which is correct.",refs:identified.map(asRef)});
  }
  return {files:included.length,required:required.length,present:checklist.filter(x=>x.required&&x.present).length,errors:findings.filter(f=>f.severity==="error").length,warnings:findings.filter(f=>f.severity==="warning").length,checklist,findings};
};
const analyticsScenario=(series,from,to,revenueChange=0,personnelChange=0)=>{
  const selected=series.filter(row=>row.monat>=from&&row.monat<=to);
  if(!selected.length)return null;
  const rows=selected.map(row=>{
    const baseCost=row.personal+row.material+row.sonstige;
    const revenue=row.umsatz*(1+revenueChange/100);
    const costs=row.personal*(1+personnelChange/100)+row.material+row.sonstige;
    return {...row,revenue,costs,result:revenue-costs,baseRevenue:row.umsatz,baseCost,baseResult:row.umsatz-baseCost};
  });
  const sum=key=>rows.reduce((total,row)=>total+row[key],0);
  const revenue=sum("revenue"),costs=sum("costs"),result=revenue-costs,baseRevenue=sum("baseRevenue"),baseCosts=sum("baseCost"),baseResult=baseRevenue-baseCosts;
  const capacity=sum("kapazitaet_stunden");
  return {rows,revenue,costs,result,margin:revenue?100*result/revenue:null,utilization:capacity?100*sum("abrechenbare_stunden")/capacity:null,baseRevenue,baseCosts,baseResult,delta:result-baseResult};
};
if(typeof module!=="undefined"&&module.exports) module.exports={scenario,constructionBaseline,constructionScenario,analyticsScenario};
if(typeof window!=="undefined"&&typeof document!=="undefined"){
  const data=window.DEMO, $=id=>document.getElementById(id);
  const number=(n,d=0)=>new Intl.NumberFormat("en-GB",{maximumFractionDigits:d,minimumFractionDigits:0}).format(n);
  const euro=n=>new Intl.NumberFormat("en-IE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
  const element=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e};
  const stat=(value,label,warn=false)=>{const out=element("div","stat"+(warn?" warn":""));out.append(element("strong","",value),element("span","",label));return out};
  const c=data.construction, s=c.summary, p=data.process, m=p.metrics, db=data.dashboard;
  const typeNames={"Pläne":"Drawings","Leistungsverzeichnis":"Bill of quantities","BIM-Anforderungen":"BIM requirements","IFC-Modell":"IFC model"};
  const original=constructionBaseline(c);
  const checkControl=(id,title,checked,handler)=>{
    const label=element("label"), input=element("input");
    input.id=id;input.type="checkbox";input.checked=checked;input.addEventListener("change",handler);
    label.append(input,element("span","",title));return label;
  };
  function renderConstruction(){
    const docs=original.map((d,i)=>({...d,included:$("doc-included-"+i).checked,required:$("doc-required-"+i).checked,identifier:d.hasIdField?$("doc-id-"+i).value:""}));
    docs.forEach((d,i)=>{if(d.hasIdField)$("doc-id-"+i).disabled=!d.included});
    const result=constructionScenario(docs);
    const changed=docs.some((d,i)=>d.included!==original[i].included||d.required!==original[i].required||d.identifier!==original[i].identifier);
    $("construction-status").textContent=changed?"Edited browser simulation — original Python reference unchanged":"Reference settings — matching the verified synthetic Python demo";
    $("construction-stats").replaceChildren(stat(result.files,"Included readable files"),stat(result.present+"/"+result.required,"Required types"),stat(result.errors,"Critical findings",result.errors>0),stat(result.warnings,"Warnings",result.warnings>0));
    $("checklist").replaceChildren(...result.checklist.map(item=>{
      const li=element("li"),status=item.required?(item.present?"✓ Present":"Missing"):(item.present?"Optional · present":"Optional · omitted");
      li.append(element("span","",typeNames[item.type]||item.type),element("b",item.required&&!item.present?"missing":item.required?"":"optional",status));return li;
    }));
    const cards=result.findings.map(item=>{
      const f=element("div","finding"+(item.severity==="warning"?" warning":""));
      f.append(element("p","finding-title",item.title),element("p","",item.detail));
      item.refs.forEach(r=>{
        const ref=element("div","ref");
        ref.append(element("span","",r.file+" · sample p. "+r.page+(r.edited?" · simulated edit":"")),element("code","","Project ID: "+(r.value.trim()||"[blank]")));f.append(ref);
      });return f;
    });
    if(!cards.length){
      const f=element("div","finding ok");
      f.append(element("p","finding-title","No conflict or missing required type detected"),element("p","",result.files?"The selected fields pass these limited checks. Other construction review is still required.":"No included documents or required types. No checks were triggered."));cards.push(f);
    }
    $("finding").replaceChildren(...cards);
  }
  original.forEach((d,i)=>{
    const card=element("div","doc-editor");
    card.append(element("h3","",typeNames[d.type]||d.type),element("p","doc-file",d.file));
    const toggles=element("div","doc-toggles");
    toggles.append(checkControl("doc-included-"+i,"Include supplied",d.included,renderConstruction),checkControl("doc-required-"+i,"Required type",d.required,renderConstruction));card.append(toggles);
    if(d.hasIdField){
      const label=element("label","doc-field","Project identifier"),input=element("input");
      input.id="doc-id-"+i;input.type="text";input.maxLength=80;input.value=d.identifier;input.autocomplete="off";input.addEventListener("input",renderConstruction);label.htmlFor=input.id;label.append(input);card.append(label);
    }else card.append(element("div","doc-field","IFC structure sample — no labelled project-ID field"));
    $("construction-controls").append(card);
  });
  $("construction-reset").addEventListener("click",()=>{original.forEach((d,i)=>{$("doc-included-"+i).checked=d.included;$("doc-required-"+i).checked=d.required;if(d.hasIdField)$("doc-id-"+i).value=d.identifier});renderConstruction()});
  renderConstruction();
  const maxStep=Math.max(...p.steps.flatMap(step=>[step.before,step.after]));
  p.steps.forEach(step=>{const row=element("div","bar-row"), name=element("div","name");name.append(element("span","",step.name),element("small","",step.before+" → "+step.after+" min"));row.append(name);const pair=element("div","pair");[[step.before,"as-is"],[step.after,"to-be"]].forEach(([v,cls])=>{const track=element("div","track"), bar=element("i",cls);bar.style.width=(100*v/maxStep)+"%";track.append(bar);pair.append(track)});row.append(pair);$("process-bars").append(row)});
  const controls=[["volume","Monthly cases",0,250,5,number],["rate","Hourly capacity value (€)",10,100,5,euro],["setup","One-time setup cost (€)",0,5000,50,euro],["recurring","Monthly recurring cost (€)",0,1500,5,euro]];
  function renderScenario(){const inputs={};controls.forEach(([key,,,,,format])=>{inputs[key]=+$("input-"+key).value;$("output-"+key).textContent=format(inputs[key])});const r=scenario(m.before_min,m.after_min,inputs.volume,inputs.rate,inputs.setup,inputs.recurring);$("process-stats").replaceChildren(stat(number(r.hours,1)+" h","Modeled capacity/month"),stat(euro(r.net),"Net time-value/month",r.net<0),stat(euro(r.year),"First-year modeled value",r.year<0),stat(r.payback===null?"n/a":number(r.payback,2)+" mo","Simple payback"))}
  controls.forEach(([key,title,min,max,step])=>{const control=element("div","control"), label=element("label");label.htmlFor="input-"+key;const out=element("output");out.id="output-"+key;out.htmlFor="input-"+key;label.append(element("span","",title),out);const input=element("input");input.id="input-"+key;input.type="range";input.min=min;input.max=max;input.step=step;input.value=p.assumptions[key];input.addEventListener("input",renderScenario);control.append(label,input);$("controls").append(control)});
  $("reset").addEventListener("click",()=>{controls.forEach(([key])=>$("input-"+key).value=p.assumptions[key]);renderScenario()});renderScenario();
  const months=db.series.map(r=>r.monat), first=months[0],last=months[months.length-1];
  function renderAnalytics(){
    const from=$("analytics-from").value,to=$("analytics-to").value,rev=+$("analytics-revenue").value,personal=+$("analytics-personnel").value;
    const percent=n=>(n>0?"+":"")+number(n)+"%";
    $("analytics-revenue-output").textContent=percent(rev);
    $("analytics-personnel-output").textContent=percent(personal);
    const r=analyticsScenario(db.series,from,to,rev,personal);
    $("analytics-status").textContent=from===first&&to===last&&rev===0&&personal===0?"Reference settings — matching the verified synthetic Python demo":"Filtered browser scenario — original Python reference unchanged";
    if(!r){
      $("dashboard-stats").replaceChildren();$("analytics-comparison").textContent="No months in selected period.";$("series").replaceChildren();$("series-table").replaceChildren();return;
    }
    $("dashboard-stats").replaceChildren(stat(euro(r.revenue),"Scenario revenue"),stat(euro(r.result),"Scenario result",r.result<0),stat(r.margin===null?"n/a":number(r.margin,2)+"%","Scenario margin",r.margin!==null&&r.margin<0),stat(r.utilization===null?"n/a":number(r.utilization,2)+"%","Weighted utilization"));
    $("analytics-comparison").textContent="Selected-period baseline: "+euro(r.baseRevenue)+" revenue · "+euro(r.baseCosts)+" costs · "+euro(r.baseResult)+" result. Scenario costs: "+euro(r.costs)+" · change in result: "+(r.delta>0?"+":"")+euro(r.delta)+".";
    $("series-title").textContent=r.rows.length+" month"+(r.rows.length===1?"":"s")+" · scenario revenue and costs ("+from+" to "+to+")";
    const maxSeries=Math.max(1,...r.rows.flatMap(row=>[row.revenue,row.costs]));
    const columns=[],tableRows=[];
    r.rows.forEach(row=>{
      const month=element("div","month"), bars=element("div","bars");
      [[row.revenue,"as-is","Revenue"],[row.costs,"to-be","Costs"]].forEach(([v,cls,type])=>{const bar=element("i",cls);bar.style.height=(100*v/maxSeries)+"%";bar.title=row.monat+" "+type+": "+euro(v);bars.append(bar)});
      month.append(bars,element("span","",row.monat.slice(-2)));columns.push(month);
      const tr=element("tr");[row.monat,euro(row.revenue),euro(row.costs),euro(row.result)].forEach(v=>tr.append(element("td","",v)));tableRows.push(tr);
    });
    $("series").style.gridTemplateColumns="repeat("+r.rows.length+",minmax(10px,1fr))";
    $("series").replaceChildren(...columns);$("series-table").replaceChildren(...tableRows);
  }
  [["from","From month",first],["to","To month",last]].forEach(([key,title,initial])=>{
    const label=element("label","date-field",title),select=element("select");
    select.id="analytics-"+key;label.htmlFor=select.id;
    months.forEach(m=>{const option=element("option","",m);option.value=m;select.append(option)});
    select.value=initial;
    select.addEventListener("change",()=>{
      if($("analytics-from").value>$("analytics-to").value){
        if(key==="from")$("analytics-to").value=select.value;else $("analytics-from").value=select.value;
      }renderAnalytics();
    });
    label.append(select);$("analytics-controls").append(label);
  });
  [["revenue","Revenue change"],["personnel","Personnel cost change"]].forEach(([key,title])=>{
    const control=element("div","control"),label=element("label"),out=element("output"),input=element("input");
    input.id="analytics-"+key;input.type="range";input.min=-50;input.max=100;input.step=5;input.value=0;input.addEventListener("input",renderAnalytics);
    label.htmlFor=input.id;out.id=input.id+"-output";out.htmlFor=input.id;
    label.append(element("span","",title),out);control.append(label,input);$("analytics-controls").append(control);
  });
  $("analytics-reset").addEventListener("click",()=>{$("analytics-from").value=first;$("analytics-to").value=last;$("analytics-revenue").value=0;$("analytics-personnel").value=0;renderAnalytics()});
  renderAnalytics();
}
