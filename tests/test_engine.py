import base64, json, unittest
from xml.etree import ElementTree as ET
from app.engine import *
from app.server import read_demo

def encoded(name,text): return {"name":name,"data":base64.b64encode(text.encode()).decode()}
class EngineTests(unittest.TestCase):
    def test_demo_files(self):
        result=analyze(read_demo())
        self.assertEqual(result["summary"]["readable"],4)
        self.assertEqual(result["summary"]["present"],4)
        self.assertTrue(any("Projektnummer" in f["title"] for f in result["findings"]))
    def test_reference_evidence(self):
        r=analyze([encoded("grundriss.txt","Projekt: Test\nProjekt-Nr: A-1"),encoded("lv.txt","Projekt: Test\nProjekt-Nr: A-2")])
        conflict=next(f for f in r["findings"] if f["title"]=="Widersprüchliche Angabe: Projektnummer")
        self.assertEqual({x["value"] for x in conflict["refs"]},{"A-1","A-2"})
        self.assertTrue(all(x["page"]==1 for x in conflict["refs"]))
    def test_missing_document(self):
        r=analyze([encoded("grundriss.txt","Grundriss\nProjekt: Test")])
        self.assertEqual(r["summary"]["present"],1)
        self.assertEqual(sum(f["title"]=="Unterlage nicht erkannt" for f in r["findings"]),3)
    def test_invalid_upload(self):
        r=analyze([{"name":"a.exe","data":"not base64"}])
        self.assertEqual(r["summary"]["readable"],0)
        self.assertTrue(r["documents"][0]["error"])
    def test_ifc_structure_warning(self):
        r=analyze([encoded("bad.ifc","IFCPROJECT(")],["IFC-Modell"])
        self.assertTrue(any(f["title"]=="IFC-Strukturhinweis" for f in r["findings"]))
    def test_search(self):
        corpus=[{"file":"a","page":1,"text":"Miete und Budget"},{"file":"b","page":2,"text":"Fenster und Grundriss"}]
        self.assertEqual(search_corpus("Grundriss",corpus)[0]["file"],"b")
        self.assertEqual(search_corpus("unbekannt",corpus),[])
    def test_process_math(self):
        p=process_metrics([{"name":"A","before":30,"after":10}],{"volume":60,"rate":30,"setup":600,"recurring":100})
        self.assertEqual(p["hours_month"],20)
        self.assertEqual(p["net_month"],500)
        self.assertEqual(p["payback_months"],1.2)
        self.assertEqual(p["net_year"],5400)
    def test_process_negative(self):
        p=process_metrics([{"name":"A","before":5,"after":10}],{"volume":60,"rate":30,"setup":0,"recurring":0})
        self.assertIsNone(p["payback_months"])
        self.assertLess(p["net_month"],0)
    def test_process_invalid(self):
        with self.assertRaises(ValueError): process_metrics([{"name":"A","before":"NaN","after":1}],{"volume":3,"rate":30,"setup":0,"recurring":0})
    def test_bpmn(self):
        root=ET.fromstring(bpmn_xml([{"name":"A < B","before":2,"after":1}],"after"))
        self.assertEqual(len(root.findall(".//{"+NS+"}task")),1)
        self.assertEqual(len(root.findall(".//{"+NS+"}sequenceFlow")),2)
        self.assertEqual(len(root.findall(".//{"+DI+"}BPMNEdge")),2)
    def test_dashboard_math(self):
        text="monat,umsatz,personal,material,sonstige,kunden,abrechenbare_stunden,kapazitaet_stunden\n2026-01,1000,500,100,100,10,80,100\n2026-02,2000,1000,200,100,15,100,200"
        r=dashboard_metrics(load_dashboard(text),growth=10,cost_change=10)
        self.assertEqual(r["result"],1000)
        self.assertAlmostEqual(r["scenario_delta"],150)
        self.assertEqual(r["utilization_pct"],60)
        self.assertEqual(r["latest_customers"],15)
    def test_dashboard_filter(self):
        rows=load_dashboard((ROOT/"examples"/"business_monthly.csv").read_text())
        r=dashboard_metrics(rows,"2026-12","2026-12")
        self.assertEqual(r["revenue"],54500)
    def test_dashboard_invalid(self):
        with self.assertRaises(ValueError): load_dashboard("monat,umsatz\n2026-01,1")
        with self.assertRaises(ValueError): load_dashboard("monat,umsatz,personal,material,sonstige,kunden,abrechenbare_stunden,kapazitaet_stunden\n2026-01,1,1,1,1,1,2,1")
    def test_dashboard_semicolon(self):
        r=load_dashboard("monat;umsatz;personal;material;sonstige;kunden;abrechenbare_stunden;kapazitaet_stunden\n2026-01;10,5;1;1;1;1;1;2")
        self.assertEqual(r[0]["umsatz"],10.5)

if __name__=="__main__":unittest.main()
