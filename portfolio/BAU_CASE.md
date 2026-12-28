# Construction Intelligence – Case Study

## Fragestellung
Kann eine lokale, nachvollziehbare Dokumentenprüfung frühzeitig fehlende Unterlagen und widersprüchliche Projektreferenzen aufzeigen, bevor ein Fachplaner prüft?

## Implementierung
Python liest Seiten aus PDFs, klassifiziert Text anhand von transparenten Regeln, erfasst explizite Schlüsselfelder und vergleicht projektspezifische Werte. Die Textsuche liefert Dateiname, Seite und Ausschnitt. Optional generiert ein lokales Modell eine Antwort auf Basis der Textstellen. IFC-Dateien werden auf vier einfache STEP-Strukturmerkmale untersucht.

## Reproduzierbarer Test
Vier synthetische Dokumente, alle vier Soll-Typen vorhanden. Im Leistungsverzeichnis ist die Projektnummer absichtlich unterschiedlich. Erwartete Feststellung: kritischer Widerspruch, Quellennachweis aus den PDFs. Siehe baupruefung_demo.json. Der Beispiel-IFC-Inhalt ist ein Strukturtestfragment, kein vollständiges geometrisches Modell.

## Erweiterung
Databricks-Notebook: JSON-Textstellen in Spark DataFrame, deduplizierte Chunk-ID, Qualitätsaggregation. Danach mit freigegebenem Datensatz Embeddings und Retrieval evaluieren; erst nach Validierung ggf. einen Modellendpunkt anbinden. AWS-Architekturplan liegt separat vor.

## Portfolio-Pitch
„Ich habe ein lokales Python-Tool für die Vorprüfung von Bauunterlagen entwickelt. Es vergleicht beschriftete Projektmetadaten, zeigt mögliche Widersprüche inklusive Fundstellen und unterstützt optional die lokale KI-gestützte Dokumentrecherche. Die Tests verwenden synthetische Daten.“

## Realer Nachweis
10–30 autorisierte Dokumente annotieren, Treffer/Fehlalarme und fehlende Befunde erfassen; Precision, Recall, Zeit pro Fall und Fehlerursachen dokumentieren. Kein Nutzer-/Kundenbezug in öffentlichen Beispielen.
