# Session

Started: 2026-01-12

## Current objective

Ship the upload → extract → correct → save journey for invoices (PDF only) as an MVP that a pilot customer can try on their own documents.

## Changes

- 2026-01-15 · **Codex** · Added `POST /documents/{id}/corrections` (`api/routes/corrections.py`). Saves the edited fields as a new version and keeps the original extraction. Tests: `pytest tests/api/test_corrections.py` (4 passed).
- 2026-01-14 · **Claude Code** · Fixed EU invoice dates. `parser/dates.py` assumed US MM/DD; it now reads the document locale (`extract_locale()`). Repro: `tests/fixtures/invoice_eu.pdf` gave 2026-03-04, now 2026-04-03. Added `test_eu_dates` (passes).
- 2026-01-13 · **Claude Code** · Upload validation: rejects non-PDF and files over 10 MB with a 415/413 and a readable message (`api/routes/upload.py`, `web/src/UploadForm.tsx`).
- 2026-01-12 · **Claude Code** · Harness set up. AGENTS.md commands taken from `pyproject.toml` and `web/package.json`.

## Findings and decisions

- 2026-01-14 · **Tried** pdfplumber table extraction for line items: it fails on 3 of 5 fixture invoices with merged cells. **Decision:** MVP extracts header fields only (vendor, number, date, total). Line items are out of scope (in agreement with the user).
- 2026-01-13 · **Decision:** corrections are stored as versions, not overwrites, so extraction quality can be measured later.
- 2026-01-12 · **Assumption** (user unavailable): pilot documents are digital PDFs, not scans. Needs confirmation; see the issues below.

## Issues and review list

- [ ] Scanned PDFs are untested. OCR is not in scope yet, so confirm with the user whether the pilot sends scans.
- [ ] Browser flow for corrections not walked through end to end.
- [x] ~~Upload accepts .docx and crashes the parser~~. Fixed 2026-01-13.
- [~] Deploy preview blocked: needs `S3_BUCKET` set in the staging env (the user has access).

## Verification

- 2026-01-15 · `pytest` → 31 passed, 0 failed.
- 2026-01-15 · `npm run test --prefix web` → 12 passed.
- 2026-01-15 · Browser walkthrough of corrections: **not run** (no Playwright in the Codex sandbox).

## Next action

Walk through upload → correct → save in the browser with `tests/fixtures/invoice_eu.pdf` (use the webapp-testing skill), then tick the checklist items you can prove. Blocker for deploy: `S3_BUCKET`.
