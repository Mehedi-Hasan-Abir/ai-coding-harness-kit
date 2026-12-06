---
name: harness-verify
description: Review CHECKLIST.md against real evidence. Run the checks, tick only the items that are proven, keep blocked items visible, and record the results in SESSION.md. Use before claiming a feature, MVP, or release is done, before a handoff, or when asked "is it finished?".
---

# Verify against the checklist

"Done" means a check confirmed the behavior, not that code exists. Creating a route or a component does not complete an item.

## Procedure

1. Read `CHECKLIST.md` and the "Verification" section of `SESSION.md`.
2. For each open item, choose the cheapest check that actually confirms the outcome:
   - unit or integration tests for logic
   - running the command or script and inspecting its output
   - a browser walkthrough or Playwright check for UI flows (use a webapp-testing skill if available)
   - a request with curl or httpie for APIs, including the failure cases
3. Run it. Record the command and the observed result.
4. Update the item:
   - `[x] Outcome — evidence (command, result, date)`
   - `[~] Outcome — blocked: reason and what would unblock it`
   - leave it `[ ]` if the check failed, and log the failure under SESSION.md › Issues
5. Add a Verification entry in SESSION.md listing what passed, what failed, and what was not run.
6. Report to the user honestly: the number of items proven, the failures, the blocked items, and any gaps you could not check.

## Rules

- Never tick an item based on reading code alone, unless the item is about code structure.
- A check you could not run (missing environment, credentials, hardware) is reported as not run. It is not reported as passed.
- If a check shows the item's definition was wrong, propose a rewrite of the item instead of quietly changing it.
