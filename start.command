#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null; then echo "Python 3.10+ installieren."; read -r; exit 1; fi
if [ ! -d .venv ]; then python3 -m venv .venv; fi
if ! .venv/bin/python -c 'import pypdf' 2>/dev/null; then
  echo "Installiere PDF-Unterstützung..."
  .venv/bin/python -m pip install -r requirements.txt || echo "PDF-Unterstützung nicht installiert. TXT/IFC funktionieren trotzdem."
fi
exec .venv/bin/python -m app.server
