window.DEMO = {
  "construction": {
    "summary": {
      "files": 4,
      "readable": 4,
      "required": 4,
      "present": 4,
      "errors": 1,
      "warnings": 0
    },
    "checklist": [
      {
        "type": "Pläne",
        "present": true
      },
      {
        "type": "Leistungsverzeichnis",
        "present": true
      },
      {
        "type": "BIM-Anforderungen",
        "present": true
      },
      {
        "type": "IFC-Modell",
        "present": true
      }
    ],
    "findings": [
      {
        "severity": "error",
        "title": "Widersprüchliche Angabe: Projektnummer",
        "detail": "Mehrere unterschiedliche beschriftete Werte erkannt. Manuell abgleichen.",
        "refs": [
          {
            "file": "01_Grundriss.pdf",
            "page": 1,
            "text": "Projekt-Nr: MQ-2026-01",
            "value": "MQ-2026-01"
          },
          {
            "file": "02_Leistungsverzeichnis.pdf",
            "page": 1,
            "text": "Projekt-Nr: MQ-2026-02",
            "value": "MQ-2026-02"
          },
          {
            "file": "03_AIA.pdf",
            "page": 1,
            "text": "Projekt-Nr: MQ-2026-01",
            "value": "MQ-2026-01"
          }
        ]
      }
    ],
    "documents": [
      {
        "name": "01_Grundriss.pdf",
        "type": "Pläne",
        "pages": 1,
        "chars": 270,
        "fields": {
          "Projekt": [
            {
              "file": "01_Grundriss.pdf",
              "page": 1,
              "text": "Projekt: Musterquartier Nord",
              "value": "Musterquartier Nord"
            }
          ],
          "Projektnummer": [
            {
              "file": "01_Grundriss.pdf",
              "page": 1,
              "text": "Projekt-Nr: MQ-2026-01",
              "value": "MQ-2026-01"
            }
          ],
          "Revision": [
            {
              "file": "01_Grundriss.pdf",
              "page": 1,
              "text": "Revision: A",
              "value": "A"
            }
          ],
          "Datum": [
            {
              "file": "01_Grundriss.pdf",
              "page": 1,
              "text": "Datum: 2026-12-01",
              "value": "2026-12-01"
            }
          ]
        },
        "error": null
      },
      {
        "name": "02_Leistungsverzeichnis.pdf",
        "type": "Leistungsverzeichnis",
        "pages": 1,
        "chars": 272,
        "fields": {
          "Projekt": [
            {
              "file": "02_Leistungsverzeichnis.pdf",
              "page": 1,
              "text": "Projekt: Musterquartier Nord",
              "value": "Musterquartier Nord"
            }
          ],
          "Projektnummer": [
            {
              "file": "02_Leistungsverzeichnis.pdf",
              "page": 1,
              "text": "Projekt-Nr: MQ-2026-02",
              "value": "MQ-2026-02"
            }
          ],
          "Revision": [
            {
              "file": "02_Leistungsverzeichnis.pdf",
              "page": 1,
              "text": "Revision: B",
              "value": "B"
            }
          ],
          "Datum": [
            {
              "file": "02_Leistungsverzeichnis.pdf",
              "page": 1,
              "text": "Datum: 2026-12-03",
              "value": "2026-12-03"
            }
          ]
        },
        "error": null
      },
      {
        "name": "03_AIA.pdf",
        "type": "BIM-Anforderungen",
        "pages": 1,
        "chars": 301,
        "fields": {
          "Projekt": [
            {
              "file": "03_AIA.pdf",
              "page": 1,
              "text": "Projekt: Musterquartier Nord",
              "value": "Musterquartier Nord"
            }
          ],
          "Projektnummer": [
            {
              "file": "03_AIA.pdf",
              "page": 1,
              "text": "Projekt-Nr: MQ-2026-01",
              "value": "MQ-2026-01"
            }
          ],
          "Revision": [
            {
              "file": "03_AIA.pdf",
              "page": 1,
              "text": "Revision: A",
              "value": "A"
            }
          ],
          "Datum": [
            {
              "file": "03_AIA.pdf",
              "page": 1,
              "text": "Datum: 2026-12-01",
              "value": "2026-12-01"
            }
          ]
        },
        "error": null
      },
      {
        "name": "04_Modell.ifc",
        "type": "IFC-Modell",
        "pages": 1,
        "chars": 293,
        "fields": {},
        "error": null
      }
    ]
  },
  "process": {
    "name": "Angebotsbearbeitung – Handwerksbetrieb (synthetisches Beispiel)",
    "assumptions": {
      "volume": 60,
      "rate": 35,
      "setup": 900,
      "recurring": 65
    },
    "steps": [
      {
        "name": "Anfrage erfassen",
        "role": "Vertrieb",
        "before": 8,
        "after": 3,
        "automation": "E-Mail → strukturiertes Formular"
      },
      {
        "name": "Unterlagen prüfen",
        "role": "Technik",
        "before": 12,
        "after": 6,
        "automation": "Checkliste mit Vollständigkeitsregeln"
      },
      {
        "name": "Angebot vorbereiten",
        "role": "Vertrieb",
        "before": 24,
        "after": 12,
        "automation": "Vorlage + Datenübernahme"
      },
      {
        "name": "Fachliche Freigabe",
        "role": "Leitung",
        "before": 10,
        "after": 10,
        "automation": "Manuelle Entscheidung beibehalten"
      },
      {
        "name": "Versand dokumentieren",
        "role": "Vertrieb",
        "before": 6,
        "after": 2,
        "automation": "CRM-Status automatisch aktualisieren"
      }
    ],
    "metrics": {
      "before_min": 60.0,
      "after_min": 33.0,
      "delta_min": 27.0,
      "hours_month": 27.0,
      "gross_month": 945.0,
      "net_month": 880.0,
      "net_year": 9660.0,
      "payback_months": 1.0227272727272727,
      "reduction_pct": 45.0,
      "steps": [
        {
          "name": "Anfrage erfassen",
          "role": "Vertrieb",
          "before": 8.0,
          "after": 3.0,
          "automation": "E-Mail → strukturiertes Formular"
        },
        {
          "name": "Unterlagen prüfen",
          "role": "Technik",
          "before": 12.0,
          "after": 6.0,
          "automation": "Checkliste mit Vollständigkeitsregeln"
        },
        {
          "name": "Angebot vorbereiten",
          "role": "Vertrieb",
          "before": 24.0,
          "after": 12.0,
          "automation": "Vorlage + Datenübernahme"
        },
        {
          "name": "Fachliche Freigabe",
          "role": "Leitung",
          "before": 10.0,
          "after": 10.0,
          "automation": "Manuelle Entscheidung beibehalten"
        },
        {
          "name": "Versand dokumentieren",
          "role": "Vertrieb",
          "before": 6.0,
          "after": 2.0,
          "automation": "CRM-Status automatisch aktualisieren"
        }
      ],
      "baseline_cost_month": 2100.0,
      "target_cost_month": 1220.0
    }
  },
  "dashboard": {
    "revenue": 555600.0,
    "costs": 450800.0,
    "result": 104800.0,
    "margin_pct": 18.862491000719942,
    "utilization_pct": 85.68004793289394,
    "avg_customers": 50.0,
    "latest_customers": 59.0,
    "scenario_revenue": 555600.0,
    "scenario_costs": 450800.0,
    "scenario_result": 104800.0,
    "scenario_delta": 0.0,
    "totals": {
      "umsatz": 555600.0,
      "personal": 350000.0,
      "material": 47450.0,
      "sonstige": 53350.0,
      "kunden": 600.0,
      "abrechenbare_stunden": 14300.0,
      "kapazitaet_stunden": 16690.0
    },
    "series": [
      {
        "monat": "2026-01",
        "umsatz": 38500.0,
        "personal": 25400.0,
        "material": 3200.0,
        "sonstige": 3800.0,
        "kunden": 42.0,
        "abrechenbare_stunden": 1020.0,
        "kapazitaet_stunden": 1250.0,
        "kosten": 32400.0,
        "ergebnis": 6100.0
      },
      {
        "monat": "2026-02",
        "umsatz": 40200.0,
        "personal": 26200.0,
        "material": 3350.0,
        "sonstige": 3900.0,
        "kunden": 44.0,
        "abrechenbare_stunden": 1050.0,
        "kapazitaet_stunden": 1270.0,
        "kosten": 33450.0,
        "ergebnis": 6750.0
      },
      {
        "monat": "2026-03",
        "umsatz": 42100.0,
        "personal": 27100.0,
        "material": 3400.0,
        "sonstige": 4100.0,
        "kunden": 45.0,
        "abrechenbare_stunden": 1090.0,
        "kapazitaet_stunden": 1300.0,
        "kosten": 34600.0,
        "ergebnis": 7500.0
      },
      {
        "monat": "2026-04",
        "umsatz": 41800.0,
        "personal": 27200.0,
        "material": 3450.0,
        "sonstige": 4050.0,
        "kunden": 45.0,
        "abrechenbare_stunden": 1070.0,
        "kapazitaet_stunden": 1310.0,
        "kosten": 34700.0,
        "ergebnis": 7100.0
      },
      {
        "monat": "2026-05",
        "umsatz": 44500.0,
        "personal": 28000.0,
        "material": 3700.0,
        "sonstige": 4300.0,
        "kunden": 47.0,
        "abrechenbare_stunden": 1150.0,
        "kapazitaet_stunden": 1350.0,
        "kosten": 36000.0,
        "ergebnis": 8500.0
      },
      {
        "monat": "2026-06",
        "umsatz": 46800.0,
        "personal": 29100.0,
        "material": 3900.0,
        "sonstige": 4400.0,
        "kunden": 50.0,
        "abrechenbare_stunden": 1210.0,
        "kapazitaet_stunden": 1390.0,
        "kosten": 37400.0,
        "ergebnis": 9400.0
      },
      {
        "monat": "2026-07",
        "umsatz": 47400.0,
        "personal": 29700.0,
        "material": 4100.0,
        "sonstige": 4600.0,
        "kunden": 51.0,
        "abrechenbare_stunden": 1200.0,
        "kapazitaet_stunden": 1400.0,
        "kosten": 38400.0,
        "ergebnis": 9000.0
      },
      {
        "monat": "2026-08",
        "umsatz": 46100.0,
        "personal": 29800.0,
        "material": 4050.0,
        "sonstige": 4500.0,
        "kunden": 50.0,
        "abrechenbare_stunden": 1170.0,
        "kapazitaet_stunden": 1410.0,
        "kosten": 38350.0,
        "ergebnis": 7750.0
      },
      {
        "monat": "2026-09",
        "umsatz": 49200.0,
        "personal": 30600.0,
        "material": 4350.0,
        "sonstige": 4700.0,
        "kunden": 54.0,
        "abrechenbare_stunden": 1270.0,
        "kapazitaet_stunden": 1450.0,
        "kosten": 39650.0,
        "ergebnis": 9550.0
      },
      {
        "monat": "2026-10",
        "umsatz": 51800.0,
        "personal": 31700.0,
        "material": 4500.0,
        "sonstige": 4900.0,
        "kunden": 56.0,
        "abrechenbare_stunden": 1320.0,
        "kapazitaet_stunden": 1490.0,
        "kosten": 41100.0,
        "ergebnis": 10700.0
      },
      {
        "monat": "2026-11",
        "umsatz": 52700.0,
        "personal": 32300.0,
        "material": 4650.0,
        "sonstige": 5000.0,
        "kunden": 57.0,
        "abrechenbare_stunden": 1360.0,
        "kapazitaet_stunden": 1520.0,
        "kosten": 41950.0,
        "ergebnis": 10750.0
      },
      {
        "monat": "2026-12",
        "umsatz": 54500.0,
        "personal": 32900.0,
        "material": 4800.0,
        "sonstige": 5100.0,
        "kunden": 59.0,
        "abrechenbare_stunden": 1390.0,
        "kapazitaet_stunden": 1550.0,
        "kosten": 42800.0,
        "ergebnis": 11700.0
      }
    ]
  }
};
