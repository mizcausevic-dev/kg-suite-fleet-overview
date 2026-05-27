# kg-suite-fleet-overview

[![CI](https://github.com/mizcausevic-dev/kg-suite-fleet-overview/actions/workflows/ci.yml/badge.svg)](https://github.com/mizcausevic-dev/kg-suite-fleet-overview/actions/workflows/ci.yml)
[![License: AGPL-3.0-or-later](https://img.shields.io/badge/License-AGPL--3.0--or--later-blue.svg)](LICENSE)

**Composition capstone** for the [Kinetic Gain Suite](https://suite.kineticgain.com/) — walks a mixed-protocol directory and emits a single unified **one-page overview** of the entire Suite-state of the fleet.

Routes every doc via [`kg-protocol-detect`](https://github.com/mizcausevic-dev/kg-protocol-detect) (vendored), groups by `(protocol, spec_version)`, extracts protocol-aware identifiers (`agent.id@version`, `server_id:tool.name@version`, `prompt.id@version`, `bundle.id`), and surfaces:

- **Composition by protocol** — counts + version diversity per Suite spec
- **Missing core protocols** — which of the 4 governance specs aren't represented (Agent / Tool Card / Prompt Provenance / Evidence Bundle)
- **Per-protocol tables** — id, name, version for every doc routed to that bucket
- **Low-confidence routings** — docs detected by shape signals only (no `*_version` field)
- **Unrouted documents** — JSON files that didn't match any known Suite spec

This is the **fifth cross-protocol primitive** alongside:

- [`kg-protocol-detect`](https://github.com/mizcausevic-dev/kg-protocol-detect) — the routing layer everything else builds on
- [`kg-suite-conformance-runner`](https://github.com/mizcausevic-dev/kg-suite-conformance-runner) — required-block structural validation
- [`kg-suite-spec-version-tracker`](https://github.com/mizcausevic-dev/kg-suite-spec-version-tracker) — version drift detection
- [`kg-suite-canonicalize`](https://github.com/mizcausevic-dev/kg-suite-canonicalize) — stable sha256 for diff/audit chains
- **`kg-suite-fleet-overview`** — one-page composition report

---

## CLI

```bash
kg-suite-fleet-overview <mixed-protocol-dir>
    [--format json|markdown|summary]
    [--now <iso>] [--out FILE]
```

Default format is `markdown` — pipe it into a docs hub, paste into a PR description, or commit it directly.

Exit codes:

- `0` — overview written
- `2` — usage / I/O error

## Library API

```ts
import { overview, toMarkdown } from "kg-suite-fleet-overview";

const files = [
  { path: "agent-a.json", doc: JSON.parse(readFileSync("agent-a.json", "utf8")) },
  { path: "tool-b.json", doc: JSON.parse(readFileSync("tool-b.json", "utf8")) },
  // ... mixed-protocol fleet
];

const report = overview(files);
console.log(report.buckets);            // grouped per-protocol summaries
console.log(report.missingProtocols);   // ["evidence-bundle-spec", ...]
console.log(toMarkdown(report));        // ready to publish
```

## Composes with

- [**`kg-protocol-detect`**](https://github.com/mizcausevic-dev/kg-protocol-detect) — vendored as the routing primitive.
- [**`kg-suite-conformance-runner`**](https://github.com/mizcausevic-dev/kg-suite-conformance-runner) — pair with this overview for a depth+breadth read on the fleet.
- [**`kg-suite-spec-version-tracker`**](https://github.com/mizcausevic-dev/kg-suite-spec-version-tracker) — same routing, drift-focused.
- The 4 per-protocol fleet-summary tools — drill-down on the findings each protocol exposes.

## License

[AGPL-3.0-or-later](LICENSE)
