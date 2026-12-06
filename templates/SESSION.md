# Session

<!-- The project's working memory. Any agent reads this first and updates it after
     every meaningful change or investigation. Keep "Current objective" and
     "Next action" easy to find; archive old entries when the log grows
     (`npx ai-coding-harness-kit archive`). -->

Started: {{DATE}}

## Current objective

The outcome we are working toward now.

## Changes

What changed, where, and why. Concise dated entries, newest first.

<!-- Example:
- 2026-01-14 · Fixed PDF date parsing. `parser/dates.py` treated "03/04" as US format
  for EU invoices; it now uses the document locale. Checked with
  `tests/fixtures/invoice_eu.pdf` (was 2026-03-04, now 2026-04-03). -->

## Findings and decisions

What we learned, the evidence, and the decision it informed. Failed attempts belong here
too, so the next agent does not repeat them.

## Issues and review list

Open, resolved, or blocked issues, and what still needs review.

- [ ] ...

## Verification

Checks actually run and their results. Mark unrun checks clearly as "not run".

## Next action

The next concrete step and any blocker.
