-- SQLite-compatible example. Run from the project root:
-- python3 integrations/sql_demo.py
-- One row per month, currency EUR, synthetic values.
CREATE TABLE IF NOT EXISTS business_monthly (
 monat TEXT PRIMARY KEY, umsatz REAL NOT NULL CHECK(umsatz>=0),
 personal REAL NOT NULL CHECK(personal>=0), material REAL NOT NULL CHECK(material>=0),
 sonstige REAL NOT NULL CHECK(sonstige>=0), kunden INTEGER NOT NULL CHECK(kunden>=0),
 abrechenbare_stunden REAL NOT NULL CHECK(abrechenbare_stunden>=0),
 kapazitaet_stunden REAL NOT NULL CHECK(kapazitaet_stunden>=abrechenbare_stunden)
);
CREATE VIEW IF NOT EXISTS monthly_kpi AS
SELECT monat, umsatz, personal+material+sonstige AS kosten,
 umsatz-personal-material-sonstige AS ergebnis,
 100.0*(umsatz-personal-material-sonstige)/NULLIF(umsatz,0) AS marge_prozent,
 100.0*abrechenbare_stunden/NULLIF(kapazitaet_stunden,0) AS auslastung_prozent, kunden
FROM business_monthly;
CREATE VIEW IF NOT EXISTS portfolio_summary AS
SELECT SUM(umsatz) AS umsatz, SUM(personal+material+sonstige) AS kosten,
 SUM(umsatz-personal-material-sonstige) AS ergebnis,
 100.0*SUM(umsatz-personal-material-sonstige)/NULLIF(SUM(umsatz),0) AS marge_prozent,
 100.0*SUM(abrechenbare_stunden)/NULLIF(SUM(kapazitaet_stunden),0) AS auslastung_prozent,
 AVG(kunden) AS kunden_durchschnitt
FROM business_monthly;
