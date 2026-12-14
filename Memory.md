# Memory — Gemini OS No-Code VPS Game and Software Development Assistant

## Entry 2026-12-14 — canonical integration and safe log rendering

- Änderung: PR #33 als vollständige Basis gewählt, sinnvolle Status-/Markdown-Verbesserungen aus #34 selektiv übernommen; HTML-Logausgabe durch strikt allow-gelistete React-Text-/Elementdarstellung ersetzt und Regressionstests sowie CI ergänzt.
- Erkenntnis: PR #27–#34 sind unabhängige Drafts auf derselben Main-Baseline, keine fortlaufende Merge-Kette. #34 enthält zusätzlich leere Runtime-JSON-Dateien und lässt hilfreiche Lade-/Busy-Zustände aus #33 weg; diese Datenartefakte werden nicht übernommen.
- Evidence: Kanonischer Branch `fix/canonical-sovereign-studio-safe-log-rendering`; ausführbare Node-Testfälle für Attribute, Event-Handler, unbekannte/aktive Tags, Entities und fehlerhafte Verschachtelung. Typecheck, Testlauf, Build und CI-Readback bleiben bis zum Lauf offen.
