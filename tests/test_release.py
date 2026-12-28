"""Regression cases for defensive input handling and CSV boundaries."""
import csv
import io
import unittest
from app.engine import analyze, load_dashboard, search_corpus, DASH_COLUMNS
from test_engine import encoded

class ReleaseTests(unittest.TestCase):
    def test_bad_file_does_not_discard_other_files(self):
        result = analyze([None, encoded("grundriss.txt", "Grundriss\nProjekt: Schule")])
        self.assertEqual(result["summary"]["readable"], 1)
        self.assertEqual(result["documents"][0]["error"], "Dateieintrag muss ein Objekt sein.")
        self.assertEqual(result["documents"][1]["type"], "Pläne")

    def test_invalid_search_rows(self):
        for corpus in ({}, [None], [{"file": "a", "page": 1}], [{"file": "a", "page": "1", "text": "Projekt"}]):
            with self.subTest(corpus=corpus), self.assertRaises(ValueError):
                search_corpus("Projekt", corpus)

    @staticmethod
    def csv_with_rows(count):
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(DASH_COLUMNS)
        for i in range(count):
            writer.writerow([f"{2000+i//12:04d}-{i%12+1:02d}", 1, 0, 0, 0, 1, 1, 1])
        return output.getvalue()

    def test_csv_row_limit(self):
        self.assertEqual(len(load_dashboard(self.csv_with_rows(999))), 999)
        with self.assertRaisesRegex(ValueError, "999 Datenzeilen"):
            load_dashboard(self.csv_with_rows(1000))

if __name__ == "__main__":
    unittest.main()
