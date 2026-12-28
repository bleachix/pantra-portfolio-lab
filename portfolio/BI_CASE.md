# Business Performance – Case Study

## Problem
Operative und finanzielle Monatsdaten werden meist getrennt betrachtet. Ein Dashboard soll Abweichungen und Szenarioeffekte sichtbar machen.

## Datenmodell
Eine Zeile pro Monat; Umsatz, Personalkosten, Material- und sonstige Kosten, Kundenbestand, verfügbare und abrechenbare Stunden. Validierung von Schema, Eindeutigkeit und Stundenrelation. Monatlicher Kundenbestand wird nicht als Jahressumme interpretiert.

## Kennzahlen
Umsatz = Summe Umsatz; Kosten = Summe erfasster Kostenarten; Ergebnis = Umsatz − Kosten; Marge = Ergebnis / Umsatz; Auslastung = Summe abrechenbarer Stunden / Summe Kapazität (gewichtete Kennzahl). Szenario variiert Umsatz und Personalkosten, ohne daraus eine Prognose abzuleiten.

## Synthetischer Referenzfall
12 Monate, 555.600 € Umsatz, 450.800 € Kosten, 104.800 € Ergebnis, 18,86 % Marge, 85,68 % Auslastung. SQL-Skript reproduziert dieselben Aggregationen. Keine tatsächlichen Geschäftsdaten.

## Portfolio-Pitch
„Ich habe ein lokales Management-Dashboard entwickelt, das Monatsdaten validiert, operative Kennzahlen berechnet, Zeiträume filtert und Umsatz-/Personalkostenszenarien simuliert. Daten und DAX-Definitionen können in Power BI weiterverwendet werden.“

## Nächster Schritt
Power BI Desktop: CSV importieren, Datum und Kennzahlen modellieren, Ergebnisse mit Referenzwerten abgleichen, Screenshots und DAX-Logik dokumentieren.
