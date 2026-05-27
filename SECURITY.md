# Security Policy

`kg-suite-fleet-overview` is a pure-transform library and CLI: it reads JSON files from a directory and emits a structured overview report. No network listener, no remote fetch, no execution of user-supplied code.

The input files may contain internal identifiers and URIs that are sensitive in your environment. The output report's `docs[].file` field includes file paths verbatim — be deliberate about where you publish the rendered overview.

## Supported versions

Only the latest tagged release is supported.

## Reporting a vulnerability

Please use GitHub Security Advisories for private disclosure:

- [Open a security advisory](https://github.com/mizcausevic-dev/kg-suite-fleet-overview/security/advisories/new)

Do not file public issues for security reports.
