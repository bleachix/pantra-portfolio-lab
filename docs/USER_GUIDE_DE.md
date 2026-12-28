# Pantra Portfolio Lab
**Drei Projekte von Omar Azizi – Digital Transformation, AI & Construction**

Eine lokal startbare Web-Anwendung mit Python-Backend und responsive gestalteter Oberfläche. Die drei Module teilen sich die App, sind aber eigenständige Use Cases und können separat im Portfolio vorgestellt werden. Die Beispielwerte sind ausschließlich synthetisch, nicht die tatsächlichen Zahlen, Kunden oder Unterlagen eines Unternehmens.

## 1. Start auf deinem Mac

### Einfach
1. ZIP vollständig entpacken.
2. Im entpackten Ordner `pantra-portfolio` ein Terminal öffnen.
3. Folgenden Befehl ausführen:

```bash
bash start.command
```

Beim ersten Start wird eine lokale virtuelle Python-Umgebung erzeugt und pypdf für die PDF-Textauslese installiert (Internet erforderlich). Danach öffnet sich die App unter:

**http://127.0.0.1:8767**

Lass das Terminal geöffnet. Beenden mit Ctrl+C.

### Alternativ (manuell)
Python 3.10+ erforderlich; getestet mit Python 3.12.16, empfohlen wird 3.12. Keine Node-Installation notwendig. Falls dein Mac mehrere Python-Versionen hat, benutze eine stabile Version für die virtuelle Umgebung.

```bash
cd /pfad/zum/pantra-portfolio
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m app.server
```

Falls Port 8767 belegt ist: `python -m app.server --port 8768`. Öffne dann die angezeigte Adresse selbst. Wenn das automatische Installieren von pypdf nicht gelingt, funktioniert die lokale App grundsätzlich auch mit TXT/MD/IFC-Dateien; die PDF-Demo benötigt pypdf.

**Windows:** `start_windows.bat` ausführen oder die Python-Befehle manuell nutzen. Windows-Startskript ist nicht auf Windows getestet. Auf Linux `bash start.sh`.

## 2. Projekt 1 – Construction Intelligence

**Problem:** Im Bauwesen werden Unterlagen aus verschiedenen Quellen zusammengestellt; fehlende Dokumente und inkonsistente Projektreferenzen verursachen manuelle Rückfragen.

**Implementiert:**
- Upload von PDF, TXT, MD und IFC (maximal 20 Dateien, 8 MB je Datei, 24 MB insgesamt).
- PDF-Textauslese seitenweise, Klassifizierung anhand nachvollziehbarer Text-/Dateinamensregeln.
- Soll-Checkliste für Plan, LV, BIM-Anforderungen und IFC-Modell.
- Erkennung explizit beschrifteter Projekt-/Projektnummern, Revisionen und Datumsangaben.
- Widerspruchsprüfung zwischen beschrifteten Projektnamen und Projektnummern; Quellenbelege mit Dateiname und Seite.
- Einfache IFC-STEP-Strukturprüfung, keine vollständige IFC-Validierung.
- Lexikalische Textstellen-Suche, optional lokale Generierung via Ollama auf gefundenen Quellen.
- CSV-Prüfbericht und JSON-Export extrahierter Texte.

**Demo:** Öffne Construction, klicke „Demo-Dateien laden“. Das synthetische LV weist absichtlich MQ-2026-02 statt MQ-2026-01 aus, weshalb eine kritische Abweichung angezeigt wird. Alle vier erwarteten Dokumenttypen sind vorhanden. Die Beispiel-IFC ist ein strukturelles Testfragment, kein ausführbares Gebäudemodell.

**Optionales Ollama:**
- Ollama lokal starten (z. B. vorhandene Mac-App öffnen bzw. `ollama serve`, falls kein Dienst läuft).
- Mit `ollama list` deinen exakten Modellnamen nachsehen (beispielsweise qwen3.5:9b).
- In der App Frage eingeben, „Ollama-Antwort generieren“ aktivieren, Modellname setzen.
- Die App sendet nur relevante Textstellen und Frage an den lokalen Endpoint 127.0.0.1:11434.
- Ohne Modell bleibt die belegte Suchfunktion nutzbar. Keine Cloud/API-Schlüssel notwendig.
- Das reale Ollama-Modell wurde in der Build-Umgebung nicht ausgeführt. Generative Antworten können falsch sein; Quellen prüfen. Keine fachliche Freigabe.

**Grenzen:** Keine OCR, keine geometrische Prüfung, keine vollständige Normenprüfung, keine semantische Vektorsuche. Metadaten müssen in unterstützter Beschriftung vorliegen. Das Modul ist eine Vorprüfung, kein Ersatz für Fachplaner. Bei einem echten Pilotprojekt: unabhängige Annotation eines Testbestands, Precision/Recall pro Prüfregel, Zeitvergleich gegenüber manueller Prüfung und Fehleranalyse. Keine erfundenen Qualitätskennzahlen.

## 3. Projekt 2 – Process Transformation Studio

**Problem:** Manuelle Angebotsbearbeitung kostet Zeit und führt zu Medienbrüchen.

**Implementiert:** Prozessschritte mit Rollen, IST/SOLL-Minuten und Automatisierungsansatz bearbeiten; monatliches Volumen, kalkulatorischen Stundensatz, einmalige und wiederkehrende Kosten eingeben; Zeit- und Wirtschaftlichkeitskennzahlen berechnen; IST/SOLL visualisieren, BPMN 2.0 XML exportieren und eine JSON-Case-Study exportieren/importieren.

**Demo-Annahmen:** 60 Vorgänge/Monat, 35 €/Stunde, IST 60 Minuten, SOLL 33 Minuten, einmalig 900 €, laufend 65 €/Monat.
- Potenziell gewonnene Kapazität: (60 − 33) × 60 / 60 = 27 h/Monat.
- Kalkulatorischer Zeitwert: 27 × 35 = 945 €/Monat.
- Netto-Potenzial: 945 − 65 = 880 €/Monat.
- Jahr 1 nach Abzug der Einmalkosten: 880 × 12 − 900 = 9.660 €.
- Rechnerische Amortisation: 900 / 880 ≈ 1,02 Monate.

Das sind ausschließlich Annahmen, keine tatsächlich erzielten Einsparungen oder Zahlungsströme. Bei realem Einsatz bleibt eine fachliche Freigabe bestehen. Wenn Zeit nicht tatsächlich zu wirtschaftlichem Nutzen führt, sind die errechneten Werte nicht als Cash-Einsparung anzusetzen.

**SAP Signavio:** BPMN-Dateien sind für den weiteren Import und die Modellierung vorgesehen. Enthaltene Diagramm- und Prozess-IDs sind konsistent; Import im proprietären Signavio-System wurde nicht getestet. Ergänze dort Gateways, Lanes, Ausnahmen und Prozesskennzahlen. Siehe [Signavio/n8n](../integrations/SIGNAVIO_N8N.md).

## 4. Projekt 3 – Business Performance Dashboard

**Problem:** Monatsdaten aus verschiedenen Verwaltungssystemen müssen in übersichtliche betriebliche Kennzahlen übersetzt werden.

**Implementiert:** CSV-Import mit Schema- und Wertevalidierung, Zeitraumfilter, Umsatz/Kosten/Ergebnis/Marge, Kapazitätsauslastung, Kundenentwicklung, Kostenstruktur, Szenario-Regler für Umsatz und Personalkosten sowie CSV-Export.

**CSV-Schema (eine Zeile pro Monat):**
`monat,umsatz,personal,material,sonstige,kunden,abrechenbare_stunden,kapazitaet_stunden`

Monate als YYYY-MM, Geld in EUR, Kunden als ganze Zahl, Stunden als Zahlen. Monate einmalig. Nullwerte sind zulässig, Division durch null ergibt n/a. Abrechenbare Stunden dürfen die Kapazität nicht überschreiten. CSV mit Komma oder Semikolon wird unterstützt; in Semikolon-CSV sind Dezimalkommas zulässig, keine Tausendertrennzeichen.

**Demo:** 12 synthetische Monate; Umsatz 555.600 €, erfasste Kosten 450.800 €, vereinfachtes operatives Ergebnis 104.800 €, Marge 18,86 %, gewichtete Auslastung 85,68 %. Keine Steuern, Finanzierungskosten oder bilanzielle Abgrenzungen, sofern sie nicht explizit in den Eingangsdaten erfasst sind.

**Power BI:** CSV aus der App exportieren und in Power BI Desktop (Windows) importieren, Tabelle BusinessMonthly nennen. Datentypen korrekt setzen, monatliche Datumsachse erstellen, DAX-Measures aus [den DAX-Definitionen](../integrations/powerbi_measures.dax) einzeln übernehmen. Eine native .pbix-Datei wird nicht mitgeliefert; die fertige lokale Oberfläche ist unabhängig von Power BI. Das DAX-Template wurde nicht in Power BI ausgeführt.

**SQL:** `python3 integrations/sql_demo.py` demonstriert die gleiche Aggregation in SQLite. Die SQL-Summen wurden gegen die Python-Kennzahlen abgeglichen.

## 5. Architektur und Integrationen
```
Browser (HTML/CSS/JavaScript)
       | JSON HTTP, localhost only
Python HTTP-Server
       | engine.py
       +-- PDF/Text/IFC-Prüfung & Retrieval
       |   + freiwillig: lokales Ollama
       +-- Prozessrechnung + BPMN XML
       +-- Business-Kennzahlen + CSV
```

| Zielkompetenz | Funktionierender lokaler Demonstrator | Externe Erweiterung |
|---|---|---|
| Databricks GenAI | Belegte Suche, Textaufbereitung, optional Ollama | Databricks-Notebook für Spark-Ingestion, Chunk-Deduplizierung und Qualitätskennzahlen |
| SAP Signavio | IST/SOLL und BPMN 2.0 XML | BPMN in eigenen Signavio-Arbeitsbereich importieren, verfeinern |
| Power BI | Kennzahlen, Filter, Charts, Szenarien, Export | DAX-Measures und CSV in eigener Windows-Umgebung |
| AWS | Modularer lokaler Python-Service | Architekturplan als Lernaufgabe; keine fertig provisionierte AWS-Umgebung |
| buildingSMART/BIM | Dokumenttypen, AIA/BAP, IFC-Strukturregeln | Validierung gegen vollständige IFC-Schemata und projektspezifische AIA |
| n8n | Automatisierungsansätze pro Prozessschritt | Importierbarer manueller Demo-Workflow |

Die Databricks-, n8n-, Power-BI- und Signavio-Dateien sind vorbereitete Integrationsartefakte, keine verifizierten Live-Anbindungen. AWS ist nur ein Designentwurf. Keine Accounts, Secrets oder Kosten werden automatisch angelegt.

## 6. Portfolio-Unterlagen
- [Case Study PDF](CASE_STUDY.pdf) – sechs gestaltete Seiten mit Ergebnissen und Prüfstrategie.
- [Browser-Showcase](index.html) – erzeugte Demo-Zahlen, interaktiver Szenario-Rechner.
- [BAU_CASE.md](../portfolio/BAU_CASE.md) – Dokumentenprüfung, Demo und Evaluierungsplan.
- [PROCESS_CASE.md](../portfolio/PROCESS_CASE.md) – IST/SOLL, Business Case, Interview-Pitch.
- [BI_CASE.md](../portfolio/BI_CASE.md) – Datenmodell, KPIs, Interview-Pitch.
- portfolio/ – tatsächlich generierte BPMN-Modelle, JSON-Feststellungen, Textstellen und Kennzahlendaten.
- examples/ – austauschbare synthetische Quelldaten.
- integrations/ – Notebook, DAX, SQL, n8n und Architekturdesign.

## 7. Tests

```bash
python -m unittest discover -s tests -v
node --check web/app.js  # nur wenn Node installiert ist
node tests/test_showcase.js  # JS-Szenario und vereinfachter DOM-Test
python integrations/sql_demo.py
```

24 Unit- und HTTP-Integrationstests erfolgreich in der Build-Umgebung (Stand 28.12.2026). Der optionale Playwright-End-to-End-Test ist enthalten:

```bash
python -m pip install playwright
python -m playwright install chromium
# App separat laufen lassen
python tests/browser_smoke.py
```

Der Browser-Test konnte in der Build-Umgebung nicht ausgeführt werden, da dort kein lauffähiger Chromium-Binary verfügbar war; der Downloadversuch wurde blockiert. Deshalb ist die visuelle End-to-End-Prüfung noch offen. Der lokale Python-Service und seine Demo-API wurden getestet, JavaScript syntaktisch geprüft.

## 8. Datenschutz und Grenzen
- Server bindet nur an 127.0.0.1. Kein Login, keine Mehrbenutzerfähigkeit. Nicht öffentlich exponieren oder mit Port-Weiterleitung betreiben.
- Keine Datenbank mit hochgeladenen Kundenunterlagen; Dateien und Ergebnisse bleiben im aktuellen Browser-Arbeitsspeicher und werden beim Neuladen verworfen. Exportdateien persistieren nur, wenn du sie speicherst. Die App sendet keine Telemetrie.
- Optionales lokales Ollama führt generative Verarbeitung aus. Prüfe, dass deine Ollama-Konfiguration lokal arbeitet. Vertrauliche Daten nur mit Berechtigung und geeigneten organisatorischen/technischen Maßnahmen bearbeiten.
- App ist ein Portfolio-MVP, kein produktionsreifes Bau-, Finanz- oder Pflegesystem.

## 9. Bewerbungsstrategie
Beschreibe ehrlich, was umgesetzt wurde, und nutze die enthaltenen Case Studies als Gesprächsgrundlage. Nicht „AWS-deployed“, „Databricks-RAG produktiv“, „SAP Signavio implementiert“ oder „echte Kosteneinsparung“ behaupten, bevor du das tatsächlich durchgeführt hast. Nächster Schritt: kleineren realen, freigegebenen Prozess auswählen, Baseline messen, nachweisbare Pilotresultate dokumentieren.
