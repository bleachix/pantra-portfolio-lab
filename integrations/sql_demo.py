"""Reproduce the dashboard KPIs using SQL, no dependencies."""
import csv
import sqlite3
from pathlib import Path
root=Path(__file__).resolve().parents[1]
db=sqlite3.connect(":memory:")
db.executescript((root/"integrations/business_analytics.sql").read_text())
with (root/"examples/business_monthly.csv").open() as f:
    for row in csv.reader(f):
        if row[0]=="monat":continue
        db.execute("INSERT INTO business_monthly VALUES (?,?,?,?,?,?,?,?)",row)
for table in ["monthly_kpi","portfolio_summary"]:
    print("\n",table)
    cursor=db.execute("SELECT * FROM "+table)
    print(" | ".join(x[0] for x in cursor.description))
    for row in cursor:print(" | ".join(f"{x:.2f}" if isinstance(x,float) else str(x) for x in row))
