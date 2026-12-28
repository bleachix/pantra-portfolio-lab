from __future__ import annotations

import base64
import csv
import io
import json
import math
import re
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET

MAX_FILE = 8 * 1024 * 1024
MAX_TOTAL = 24 * 1024 * 1024
MAX_PAGES = 100
ROOT = Path(__file__).resolve().parents[1]
FIELDS = {
    "Projekt": r"^\s*(?:Projekt|Bauvorhaben)\s*:\s*(.+?)\s*$",
    "Projektnummer": r"^\s*(?:Projekt[- ]?Nr\.?|Projektnummer)\s*:\s*(.+?)\s*$",
    "Revision": r"^\s*(?:Revision|Planstand|Index)\s*:\s*(.+?)\s*$",
    "Datum": r"^\s*(?:Datum|Erstellt am)\s*:\s*(.+?)\s*$",
}
TYPES = {
    "Pläne": ["grundriss", "schnitt", "ansicht", "lageplan", "planzeichnung", "plan"],
    "Leistungsverzeichnis": ["leistungsverzeichnis", "lv", "leistungsbeschreibung"],
    "BIM-Anforderungen": ["auftraggeber-informationsanforderungen", "bim-anforderungen", "aia", "bim-abwicklungsplan", "bap"],
    "IFC-Modell": ["ifc-modell", "ifcproject"],
}
DEFAULT_REQUIRED = ["Pläne", "Leistungsverzeichnis", "BIM-Anforderungen", "IFC-Modell"]
DASH_COLUMNS = ["monat","umsatz","personal","material","sonstige","kunden","abrechenbare_stunden","kapazitaet_stunden"]
TOKEN = re.compile(r"[\wäöüß]+", re.I)

def tokenize(s):
    return [w.lower() for w in TOKEN.findall(str(s)) if len(w) > 2]

def classify(name, text):
    if name.lower().endswith(".ifc"):
        return "IFC-Modell"
    combined = (name + "\n" + text[:4000]).lower().replace("_", " ").replace("-", " ")
    scores = {k: sum(1 for term in v if re.search(r"(?<!\w)"+re.escape(term.replace("-"," "))+r"(?!\w)", combined)) for k,v in TYPES.items()}
    best = max(scores,key=scores.get)
    return best if scores[best] else "Sonstiges"

def extract_file(name, data):
    ext = Path(name).suffix.lower()
    if ext == ".pdf":
        try:
            from pypdf import PdfReader
        except ImportError:
            raise ValueError("PDF-Unterstützung fehlt. Installiere requirements.txt oder nutze TXT.")
        try:
            reader=PdfReader(io.BytesIO(data), strict=False)
            if reader.is_encrypted:
                raise ValueError("Verschlüsselte PDFs werden nicht unterstützt.")
            if len(reader.pages)>MAX_PAGES:
                raise ValueError(f"Maximal {MAX_PAGES} PDF-Seiten pro Datei.")
            return [(i+1,(p.extract_text() or "")[:50000]) for i,p in enumerate(reader.pages)]
        except ValueError: raise
        except Exception as exc: raise ValueError("PDF kann nicht gelesen werden.") from exc
    if ext not in (".txt",".ifc",".md"):
        raise ValueError("Nur PDF, TXT, MD und IFC sind zulässig.")
    try:
        raw = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        raw = data.decode("cp1252",errors="replace")
    if len(raw)>2_000_000: raise ValueError("Text/IFC überschreitet Zeichenlimit.")
    return [(1,raw)]

def analyze(files, required=None):
    if not isinstance(files,list) or not files or len(files)>20: raise ValueError("1 bis 20 Dateien auswählen.")
    required = DEFAULT_REQUIRED if required is None else required
    if not isinstance(required,list) or any(x not in DEFAULT_REQUIRED for x in required): raise ValueError("Ungültige Dokumentenanforderung.")
    documents=[]; findings=[]; corpus=[]; total=0
    def issue(severity,title,detail,refs=None):
        findings.append({"severity":severity,"title":title,"detail":detail,"refs":refs or []})
    for f in files:
        name = "Datei"
        try:
            if not isinstance(f, dict): raise ValueError("Dateieintrag muss ein Objekt sein.")
            name = str(f.get("name","Datei")).replace("\\","/").split("/")[-1][:180]
            encoded=f.get("data","")
            if not isinstance(encoded,str) or len(encoded)>MAX_FILE*4//3+8: raise ValueError("Datei zu groß (max. 8 MB).")
            data=base64.b64decode(encoded,validate=True)
            if len(data)>MAX_FILE: raise ValueError("Datei zu groß (max. 8 MB).")
            total+=len(data)
            if total>MAX_TOTAL: raise ValueError("Gesamtlimit 24 MB überschritten.")
            if not data: raise ValueError("Leere Datei.")
            pages=extract_file(name,data)
            typ=classify(name,"\n".join(t for _,t in pages))
            fields={}
            for page,content in pages:
                if not content.strip():
                    issue("warn","Kein extrahierbarer Text",f"{name}: Seite {page}. Scan/OCR ggf. nötig.",[{"file":name,"page":page,"text":""}])
                for label,pattern in FIELDS.items():
                    for match in re.finditer(pattern,content,re.M|re.I):
                        val=match.group(1).strip()[:150]
                        ref={"file":name,"page":page,"text":match.group(0).strip()[:250],"value":val}
                        fields.setdefault(label,[]).append(ref)
                for start in range(0,len(content),850):
                    frag=content[start:start+1000].strip()
                    if frag and len(corpus)<10000:
                        corpus.append({"file":name,"page":page,"text":frag})
            documents.append({"name":name,"type":typ,"pages":len(pages),"chars":sum(len(t) for _,t in pages),"fields":fields,"error":None})
            if typ=="IFC-Modell":
                raw=pages[0][1]
                checks=[("STEP-Dateikopf",r"ISO-10303-21;"),("IFC-Schema",r"FILE_SCHEMA\s*\(\s*\(\s*'IFC"),("IfcProject",r"\bIFCPROJECT\s*\("),("Dateiende",r"END-ISO-10303-21;")]
                for label,pattern in checks:
                    if not re.search(pattern,raw,re.I):
                        issue("warn","IFC-Strukturhinweis",f"{name}: {label} fehlt. Keine vollständige IFC-Schemavalidierung.")
            else:
                for label in ["Projekt","Projektnummer","Revision","Datum"]:
                    if label not in fields:
                        issue("warn",f"Metadatum nicht erkannt: {label}",f"{name}: keine explizit beschriftete Angabe gefunden. Manuell prüfen.")
        except (ValueError,TypeError,AttributeError) as e:
            documents.append({"name":name,"type":"Unbekannt","pages":0,"chars":0,"fields":{},"error":str(e)})
            issue("error","Datei nicht geprüft",f"{name}: {e}")
    present={d["type"] for d in documents if not d["error"] and d["chars"]>0}
    checklist=[{"type":t,"present":t in present} for t in required]
    for row in checklist:
        if not row["present"]: issue("error","Unterlage nicht erkannt",row["type"]+" fehlt oder konnte nicht klassifiziert werden.")
    for label in ("Projekt","Projektnummer"):
        refs=[ref for d in documents for ref in d["fields"].get(label,[])]
        groups={re.sub(r"\s+"," ",r["value"]).strip().casefold() for r in refs}
        if len(groups)>1:
            issue("error",f"Widersprüchliche Angabe: {label}","Mehrere unterschiedliche beschriftete Werte erkannt. Manuell abgleichen.",refs)
    findings.sort(key=lambda f:{"error":0,"warn":1,"info":2}[f["severity"]])
    return {"documents":documents,"findings":findings,"checklist":checklist,"corpus":corpus,
            "summary":{"files":len(documents),"readable":sum(not d["error"] and d["chars"]>0 for d in documents),"required":len(checklist),"present":sum(x["present"] for x in checklist),"errors":sum(x["severity"]=="error" for x in findings),"warnings":sum(x["severity"]=="warn" for x in findings)}}

def search_corpus(query,corpus,limit=5):
    tokens=set(tokenize(query))
    if not tokens: return []
    if not isinstance(corpus, list): raise ValueError("Textstellen müssen eine Liste sein.")
    corpus=corpus[:10000]
    if any(not isinstance(c, dict) or not isinstance(c.get("text"), str) or not isinstance(c.get("file"), str) or not isinstance(c.get("page"), int) for c in corpus):
        raise ValueError("Ungültige Textstelle: Datei, Seite und Text erforderlich.")
    freq=Counter(t for c in corpus for t in set(tokenize(c["text"])) if t in tokens)
    scored=[]
    for c in corpus:
        ws=Counter(tokenize(c["text"]))
        score=sum((1+math.log(1+ws[t]))*math.log(1+len(corpus)/(1+freq[t])) for t in tokens if ws[t])
        if score: scored.append((score,c))
    return [{**c,"score":round(s,2)} for s,c in sorted(scored,key=lambda z:z[0],reverse=True)[:limit]]

def finite(v,name,lo=0,hi=1e12):
    try: x=float(v)
    except (TypeError,ValueError): raise ValueError(f"{name}: Zahl erforderlich.")
    if not math.isfinite(x) or not lo<=x<=hi: raise ValueError(f"{name}: Wert muss zwischen {lo} und {hi} liegen.")
    return x

def process_metrics(steps,assumptions):
    if not isinstance(steps,list) or not 1<=len(steps)<=30: raise ValueError("1–30 Prozessschritte erforderlich.")
    volume=finite(assumptions.get("volume"),"Vorgänge/Monat",0,1e7)
    rate=finite(assumptions.get("rate"),"Stundensatz",0,1e5)
    setup=finite(assumptions.get("setup"),"Einmalige Kosten")
    recurring=finite(assumptions.get("recurring"),"Monatliche Kosten")
    normalized=[]
    for s in steps:
        name=str(s.get("name","")).strip()[:120]
        if not name: raise ValueError("Schrittname fehlt.")
        before=finite(s.get("before"),name+" IST",0,100000)
        after=finite(s.get("after"),name+" SOLL",0,100000)
        normalized.append({"name":name,"role":str(s.get("role","Team"))[:80],"before":before,"after":after,"automation":str(s.get("automation",""))[:200]})
    before=sum(s["before"] for s in normalized)
    after=sum(s["after"] for s in normalized)
    hours=(before-after)*volume/60
    gross=hours*rate
    net=gross-recurring
    return {"before_min":before,"after_min":after,"delta_min":before-after,"hours_month":hours,"gross_month":gross,"net_month":net,"net_year":net*12-setup,"payback_months":setup/net if net>0 else None,"reduction_pct":(before-after)/before*100 if before else None,"steps":normalized,
            "baseline_cost_month":before*volume/60*rate,"target_cost_month":after*volume/60*rate+recurring}

NS="http://www.omg.org/spec/BPMN/20100524/MODEL"
DI="http://www.omg.org/spec/BPMN/20100524/DI"
DC="http://www.omg.org/spec/DD/20100524/DC"
DD="http://www.omg.org/spec/DD/20100524/DI"
for prefix,uri in [("bpmn",NS),("bpmndi",DI),("dc",DC),("di",DD)]: ET.register_namespace(prefix,uri)
def bpmn_xml(steps, mode):
    normalized=process_metrics(steps,{"volume":1,"rate":0,"setup":0,"recurring":0})["steps"]
    if mode not in ("before","after"): raise ValueError("Unbekannter Modus.")
    q=lambda ns,n:f"{{{ns}}}{n}"
    root=ET.Element(q(NS,"definitions"),{"id":"Definitions_1","targetNamespace":"urn:pantra:portfolio:bpmn"})
    process=ET.SubElement(root,q(NS,"process"),{"id":"Process_1","name":"IST-Prozess" if mode=="before" else "SOLL-Prozess","isExecutable":"false"})
    elements=[("Start","startEvent","Start",36,36)]+[(f"Task_{i+1}","task",f"{s['name']} ({s[mode]:g} min)",150,80) for i,s in enumerate(normalized)]+[("End","endEvent","Ende",36,36)]
    coords={}; pos=50
    for i,(id,tag,name,w,h) in enumerate(elements):
        e=ET.SubElement(process,q(NS,tag),{"id":id,"name":name})
        if tag=="task": ET.SubElement(e,q(NS,"documentation")).text="Rolle: "+normalized[i-1]["role"]+"; "+normalized[i-1]["automation"]
        if i: ET.SubElement(e,q(NS,"incoming")).text=f"Flow_{i}"
        if i<len(elements)-1: ET.SubElement(e,q(NS,"outgoing")).text=f"Flow_{i+1}"
        coords[id]=(pos,110-h/2,w,h);pos+=w+55
    for i in range(1,len(elements)):
        ET.SubElement(process,q(NS,"sequenceFlow"),{"id":f"Flow_{i}","sourceRef":elements[i-1][0],"targetRef":elements[i][0]})
    plane=ET.SubElement(ET.SubElement(root,q(DI,"BPMNDiagram"),{"id":"Diagram_1"}),q(DI,"BPMNPlane"),{"id":"Plane_1","bpmnElement":"Process_1"})
    for id,(x,y,w,h) in coords.items():
        shape=ET.SubElement(plane,q(DI,"BPMNShape"),{"id":id+"_di","bpmnElement":id})
        ET.SubElement(shape,q(DC,"Bounds"),{k:str(v) for k,v in zip(("x","y","width","height"),(x,y,w,h))})
    for i in range(1,len(elements)):
        edge=ET.SubElement(plane,q(DI,"BPMNEdge"),{"id":f"Flow_{i}_di","bpmnElement":f"Flow_{i}"})
        a,b=coords[elements[i-1][0]],coords[elements[i][0]]
        for x,y in [(a[0]+a[2],a[1]+a[3]/2),(b[0],b[1]+b[3]/2)]: ET.SubElement(edge,q(DD,"waypoint"),{"x":str(x),"y":str(y)})
    return ET.tostring(root,encoding="unicode",xml_declaration=True)

def load_dashboard(text):
    if not isinstance(text,str) or len(text)>2_000_000: raise ValueError("CSV fehlt oder zu groß.")
    try: dialect=csv.Sniffer().sniff(text[:4096],delimiters=",;\t")
    except csv.Error: dialect=csv.excel
    reader=csv.DictReader(io.StringIO(text.lstrip("\ufeff")),dialect=dialect)
    if not reader.fieldnames or any(k not in reader.fieldnames for k in DASH_COLUMNS): raise ValueError("CSV benötigt: "+", ".join(DASH_COLUMNS))
    rows=[]; seen=set()
    for i,r in enumerate(reader,2):
        if i>1000: raise ValueError("Maximal 999 Datenzeilen.")
        m=str(r["monat"]).strip()
        if not re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])",m) or m in seen: raise ValueError(f"Zeile {i}: Monat YYYY-MM muss einmalig sein.")
        seen.add(m)
        row={"monat":m}
        for k in DASH_COLUMNS[1:]:
            v=str(r.get(k,"")).strip()
            if dialect.delimiter==";": v=v.replace(",",".")
            row[k]=finite(v,f"Zeile {i}: {k}")
        if row["kunden"]%1: raise ValueError(f"Zeile {i}: kunden muss ganzzahlig sein.")
        if row["abrechenbare_stunden"]>row["kapazitaet_stunden"]: raise ValueError(f"Zeile {i}: abrechenbare Stunden über Kapazität.")
        rows.append(row)
    if not rows: raise ValueError("CSV enthält keine Daten.")
    return sorted(rows,key=lambda x:x["monat"])

def dashboard_metrics(rows, start=None, end=None, growth=0, cost_change=0):
    growth=finite(growth,"Umsatzänderung",-100,500)/100
    cost_change=finite(cost_change,"Personalkostenänderung",-100,500)/100
    selected=[r for r in rows if (not start or r["monat"]>=start) and (not end or r["monat"]<=end)]
    if not selected: raise ValueError("Kein Monat im gewählten Zeitraum.")
    totals={k:sum(r[k] for r in selected) for k in DASH_COLUMNS[1:]}
    costs=totals["personal"]+totals["material"]+totals["sonstige"]
    revenue=totals["umsatz"]; result=revenue-costs
    scenario_rev=revenue*(1+growth); scenario_cost=costs+totals["personal"]*cost_change
    series=[{**r,"kosten":r["personal"]+r["material"]+r["sonstige"],"ergebnis":r["umsatz"]-r["personal"]-r["material"]-r["sonstige"]} for r in selected]
    return {"revenue":revenue,"costs":costs,"result":result,"margin_pct":result/revenue*100 if revenue else None,
            "utilization_pct":totals["abrechenbare_stunden"]/totals["kapazitaet_stunden"]*100 if totals["kapazitaet_stunden"] else None,
            "avg_customers":totals["kunden"]/len(selected),"latest_customers":selected[-1]["kunden"],"scenario_revenue":scenario_rev,"scenario_costs":scenario_cost,
            "scenario_result":scenario_rev-scenario_cost,"scenario_delta":scenario_rev-scenario_cost-result,"totals":totals,"series":series}
