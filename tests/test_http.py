import json, threading, unittest, urllib.request, urllib.error
from http.server import ThreadingHTTPServer
from app.server import Handler
class APITests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server=ThreadingHTTPServer(("127.0.0.1",0),Handler)
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start()
        cls.base=f"http://127.0.0.1:{cls.server.server_port}"
    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.thread.join()
    def call(self,path,body=None,headers=None):
        h=headers or {}
        if body is not None:h={**h,"Content-Type":"application/json"}
        req=urllib.request.Request(self.base+path,data=None if body is None else json.dumps(body).encode(),headers=h)
        with urllib.request.urlopen(req,timeout=20) as res:return res.status,res.read()
    def json(self,path,body=None): return json.loads(self.call(path,body)[1])
    def test_home_static(self):
        self.assertIn(b"Pantra Portfolio Lab",self.call("/")[1])
        self.assertIn(b"renderDashboard",self.call("/app.js")[1])
        self.assertIn(b".sidebar",self.call("/style.css")[1])
    def test_demo_analyze_search(self):
        demo=self.json("/api/demo/construction")
        r=self.json("/api/analyze",{"files":demo["files"]})
        self.assertEqual(r["summary"]["errors"],1)
        s=self.json("/api/search",{"query":"Projektnummer Leistungsverzeichnis","corpus":r["corpus"],"use_model":False})
        self.assertFalse(s["used_model"])
        self.assertTrue(s["hits"])
    def test_demo_process_export(self):
        p=self.json("/api/demo/process")
        r=self.json("/api/process",p)
        self.assertEqual(r["net_month"],880)
        xml=self.json("/api/bpmn",{"steps":p["steps"],"mode":"after"})["xml"]
        self.assertIn("bpmn:task",xml)
    def test_demo_dashboard(self):
        d=self.json("/api/demo/dashboard")
        r=self.json("/api/dashboard",{"csv":d["csv"],"start":"2026-12","end":"2026-12","growth":10})
        self.assertEqual(r["metrics"]["revenue"],54500)
        self.assertAlmostEqual(r["metrics"]["scenario_delta"],5450)
    def test_bad_request(self):
        with self.assertRaises(urllib.error.HTTPError) as err:self.json("/api/analyze",{"files":[]})
        self.assertEqual(err.exception.code,400)
    def test_foreign_origin(self):
        with self.assertRaises(urllib.error.HTTPError) as err:self.call("/api/demo/process",headers={"Origin":"https://example.invalid"})
        self.assertEqual(err.exception.code,403)
    def test_path_traversal(self):
        with self.assertRaises(urllib.error.HTTPError) as err:self.call("/../README.md")
        self.assertEqual(err.exception.code,404)
