# Changelog

## 1.1 — Portfolio release candidate (2026-12-28)

- Added English recruiter-facing README, architecture diagram and standalone static demo generated from the Python engine.
- Added deterministic demo verification script, GitHub Actions workflow and three regression cases.
- Malformed upload entries no longer discard valid files; invalid retrieval rows now raise a clear validation error. CSV boundary message aligned to the implemented limit.
- Validated 24 unit and HTTP tests, SQL output and all three synthetic demo assertions. Browser end-to-end execution blocked by unavailable Chromium; remote CI pending.
- No live deployment, new external integration or customer-result claim added.

## 1.0 — Initial local portfolio prototype

Three local workflows, case studies and integration templates.
