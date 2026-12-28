"""Run all three synthetic demonstrations and optionally regenerate the static showcase."""
import argparse
import json
from pathlib import Path
import math
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from app.engine import analyze, process_metrics, load_dashboard, dashboard_metrics
from app.server import read_demo

def demo():
    construction=analyze(read_demo())
    process=json.loads((ROOT/"examples/process.json").read_text())
    metrics=process_metrics(process["steps"],process["assumptions"])
    dashboard=dashboard_metrics(load_dashboard((ROOT/"examples/business_monthly.csv").read_text()))
    assert construction["summary"]["readable"]==4
    assert construction["summary"]["present"]==4
    assert any(f["title"]=="Widersprüchliche Angabe: Projektnummer" for f in construction["findings"])
    assert metrics["hours_month"]==27 and metrics["net_month"]==880 and metrics["net_year"]==9660
    assert dashboard["revenue"]==555600 and dashboard["costs"]==450800 and dashboard["result"]==104800
    return {"construction":{k:construction[k] for k in ("summary","checklist","findings","documents")},"process":{**process,"metrics":metrics},"dashboard":dashboard}

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--write-showcase",action="store_true")
    args=ap.parse_args()
    d=demo()
    if args.write_showcase:
        (ROOT/"docs/demo-data.js").write_text("window.DEMO = "+json.dumps(d,ensure_ascii=False,indent=2)+";\n",encoding="utf-8")
    print(json.dumps({"construction":d["construction"]["summary"], "process":{k:d["process"]["metrics"][k] for k in ("hours_month","net_month","net_year","payback_months")},"dashboard":{k:d["dashboard"][k] for k in ("revenue","costs","result","margin_pct","utilization_pct")}},indent=2,ensure_ascii=False))
