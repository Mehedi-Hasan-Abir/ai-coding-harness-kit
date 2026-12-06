# Checklist

## Deliverable

Invoice MVP: upload a PDF, see extracted header fields, correct them, save.

## Items

- [x] Accept a supported document upload. — `test_upload_pdf` passes; manual upload of `invoice_eu.pdf` shows a preview (2026-01-13).
- [x] Explain unsupported-file and processing errors. — .docx → 415 "Only PDF invoices are supported"; 12 MB → 413 (tests + browser, 2026-01-13).
- [ ] Show extracted fields in an editable view. — Built; browser walkthrough not run yet.
- [ ] Save a user's corrections. — API done and tested; UI save not verified end to end.
- [ ] Verify the upload-to-result flow with a sample document.
- [~] Deploy a preview for the pilot customer. — Blocked: `S3_BUCKET` not set in staging.
- [ ] Document local setup and known limitations (no scans, no line items).
