# Handoff

Updated: 2026-01-15 · From: Codex · To: Claude Code (has browser tools)

## Objective and current state

Invoice MVP: upload → extract header fields → correct → save. The backend is complete and tested (31 passing). Upload and error handling are verified in the browser. The correction UI is built, but nobody has walked through it end to end.

## Relevant files and decisions

- `api/routes/corrections.py`: saves corrections as versions (decision of 2026-01-13).
- `web/src/FieldEditor.tsx`: the editable view, not yet verified in the browser.
- `parser/dates.py`: locale-aware dates (fix of 2026-01-14).
- Line items are out of scope: see SESSION.md › Findings, 2026-01-14.

## Remaining issues and verification gaps

- Browser walkthrough of correct → save: not run.
- Scanned PDFs: untested. Need the user's answer on whether the pilot sends scans.
- Deploy preview: blocked on `S3_BUCKET` in staging.

## Next action

Run `npm run dev --prefix web` and `uvicorn api.main:app`. Upload `tests/fixtures/invoice_eu.pdf`, change the total, click Save, and reload: the corrected value must persist. Record the result in SESSION.md and tick CHECKLIST items 3 to 5 if they pass.
