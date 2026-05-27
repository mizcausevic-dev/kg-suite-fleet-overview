# Changelog

## v0.1.0 — 2026-05-27

- Initial release: `overview(files, opts?)` → `FleetOverview` composing kg-protocol-detect routing with per-protocol id/name extraction.
- Routes documents via a vendored copy of `kg-protocol-detect` — same 6 protocol ids + `unknown`.
- Extracts protocol-aware identifiers: `agent.id@version` (AgentCards), `server_id:tool.name@version` (Tool Cards), `prompt.id@version` (Prompt Provenance), `bundle.id` (Evidence Bundles).
- Identifies missing core protocols (any of the 4 governance specs not represented in the fleet).
- Surfaces low-confidence routings (shape-detected, no `*_version` field) and unrouted documents separately.
- Formatters: `toMarkdown(report)` (one-page report with composition table + per-protocol tables + low-confidence + unrouted sections) and `toSummary(report)`.
- CLI: `kg-suite-fleet-overview <dir>` with `--format json|markdown|summary`, `--now <iso>`, `--out FILE`.
- 9-document mixed-protocol fixture corpus (every Suite protocol + v0.1/v0.2 drift on agent-cards-spec).
- **Cross-protocol primitive #5** — composition capstone alongside `kg-protocol-detect`, `kg-suite-conformance-runner`, `kg-suite-spec-version-tracker`, and `kg-suite-canonicalize`.
- Node 20/22 CI (lint, typecheck, coverage, build, demo, `npm audit`), AGPL-3.0-or-later, Dependabot.
