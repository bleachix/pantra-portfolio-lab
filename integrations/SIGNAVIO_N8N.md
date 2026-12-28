# Signavio / n8n
1. Das Prozessmodul öffnen, IST/SOLL-Zeiten und Rollen anpassen und berechnen.
2. IST und SOLL als .bpmn herunterladen. Import in SAP Signavio Process Manager über die vorhandene BPMN-Importfunktion versuchen, sofern der Workspace Importrechte hat. Die XML-Exportdatei enthält Prozess, Start/Ende, Tasks, Sequence Flows und Diagramm-Koordinaten. Der tatsächliche Signavio-Import wurde hier nicht getestet.
3. Für eine vollständige Case Study im Modell parallele Fälle, Gateways, Nachrichtenflüsse, Rollen/Lanes und Ausnahmehandlung modellieren. Das lokale Tool verwendet bewusst eine lineare Baseline.
4. Die mitgelieferte n8n-Demo kann in n8n als Workflow JSON importiert werden. Sie wird ausschließlich manuell ausgelöst, verarbeitet eine synthetische Anfrage und liefert einen Prüfstatus, ohne E-Mail zu versenden oder fremde Systeme zu verändern. Für reale Auslöser erst Berechtigungen, Datenschutz, Fehlerbehandlung und Freigabe klären.
5. Zeitmessung: vor/nach einem Pilotprojekt pro Schritt Stichproben erfassen, gleiche Vorgangstypen vergleichen, Median und Streuung dokumentieren. Nur dann gemessene Einsparungen behaupten.
