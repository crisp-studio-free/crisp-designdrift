# Changelog — Free edition

## 1.0.0 — 2026-12-29

First public release of the Free edition.

- Zero-dependency Node 18+ ESM CLI (`bin/crisp-designdrift.mjs`, single-file bundle): `scan`, `design-md`, `rules`, `--version`, `--help`
- 5 core design-drift rules: `hardcoded-color`, `missing-focus`, `spacing-off-scale`, `radius-drift`, `shadow-drift`
- Drift score 0–100 with grade (A Cohesive → F Design chaos) and stable finding ids (`DD-XXXXXXXX`)
- Top 10 severity-ranked findings with file:line, the offending snippet and a concrete fix suggestion
- `DESIGN.md` skeleton
- Local stdio MCP server (`mcp/server.mjs`, MCP 2025-06-18, zero runtime dependencies): one read-only tool, `drift_scan`
- Sample project: `examples/sample-landing` (54/100, 34 findings)

The Pro edition adds 5 more rules, unlimited findings, HTML / JSON / Markdown reports, the full DESIGN.md with extracted tokens, the fix plan with Tailwind config patch suggestions, the `--fail-on` CI gate, baseline snapshots with an ignore list and diff, and the MCP tools `drift_diff`, `drift_generate_design_md` and `drift_fix_plan`.
