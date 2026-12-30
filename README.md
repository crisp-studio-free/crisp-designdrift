# Crisp DesignDrift — Free edition

[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/crisp-studio-free/crisp-designdrift)

![Crisp DesignDrift — design drift scanner for AI-generated UI](assets/card.png)

**Find design drift in AI-generated UI code before it ships.** A zero-dependency Node CLI + local MCP server that scans HTML, CSS, JSX/TSX, Vue, Svelte and Tailwind code and reports where the interface has drifted away from a coherent design system.

This repository is the **Free edition** of Crisp DesignDrift v1.0.0: **5 core rules, the top 10 findings, a drift score (0–100) and a `DESIGN.md` skeleton**, with its own CLI (`bin/crisp-designdrift.mjs`) and a one-tool MCP server (`mcp/server.mjs`). No account, no network calls, no telemetry, no license check — and **no license code or Pro rules** in this repository.

**Listed on [mcpservers.org](https://mcpservers.org/servers/crisp-studio-free/crisp-designdrift)**

- **Live demo (offline, real scans):** [crisp-studio-hub.pages.dev/crisp-designdrift/demo/](https://crisp-studio-hub.pages.dev/crisp-designdrift/demo/?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift) — 11/100 (F) with 172 findings before, 100/100 (A) with 0 after
- **Product page:** [crisp-studio-hub.pages.dev/p/crisp-designdrift/](https://crisp-studio-hub.pages.dev/p/crisp-designdrift/?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift)
- **Pro — US$29 one-time, lifetime, 5 devices per key:** [buy on Polar](https://buy.polar.sh/polar_cl_3AvrXhLOMGEFKNOFVoFTMw9hX5Pyt85ScvXTQ4cudDv?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift) or [buy on Gumroad](https://8563461999652.gumroad.com/l/crisp-designdrift?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift)

![Crisp DesignDrift live demo](assets/demo-desktop.png)

## Quick start

```bash
# From the repository root — no install, Node 18+
node bin/crisp-designdrift.mjs scan examples/sample-landing
node bin/crisp-designdrift.mjs scan ./my-app
node bin/crisp-designdrift.mjs design-md ./my-app --out DESIGN.md
node bin/crisp-designdrift.mjs rules
node bin/crisp-designdrift.mjs --help
```

`scan` prints:

- the **drift score** (0–100) and grade (A Cohesive → F Design chaos)
- the **top 10 severity-ranked findings** — rule, file:line, the offending snippet and a concrete fix suggestion
- the count of findings by rule

Measured on `examples/sample-landing` with this Free edition: **54/100 (D — Inconsistent), 34 findings** (18 high, 13 medium, 3 low) across 5 rules.

```
Crisp DesignDrift v1.0.0 — Free scan
Project: sample-landing · 2 files · 154 lines
Design drift score: 54/100 (D — Inconsistent) · core rules only (Free tier)
Findings: 34 (18 high · 13 medium · 3 low) · 5 rules evaluated
```

## The 5 core rules (Free)

| Rule | Severity | What it catches |
|---|---|---|
| `hardcoded-color` | high | Raw hex / rgb / hsl colors in CSS declarations, inline styles and Tailwind arbitrary classes like `bg-[#3b82f6]` |
| `missing-focus` | high | Interactive elements with no focus-visible style, and focus outlines removed without a replacement |
| `spacing-off-scale` | medium | Padding / margin / gap values that miss the 4px grid (and Tailwind's 2px half-steps) |
| `radius-drift` | low | Too many distinct border-radius values, including one-off radii |
| `shadow-drift` | low | Too many distinct box-shadows, including one-off shadows |

## What the scan reads

- Extensions: `.html`, `.htm`, `.vue`, `.svelte`, `.jsx`, `.tsx`, `.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, `.css`, `.scss`, `.less`
- Skips by default: `node_modules`, `.git`, `dist`, `build`, `out`, `.next`, `.nuxt`, `.output`, `.svelte-kit`, `coverage`, `vendor`, hidden folders, `*.min.css`, `*.min.js`, `*.map`, `*.d.ts`, lock files, files over 512 KB
- Reads CSS declarations, `<style>` blocks, `class` / `className` strings (incl. `clsx`/`cn` calls and template literals), inline `style="…"` and JSX `style={{ … }}`

## MCP server (1 tool)

`mcp/server.mjs` is a local stdio MCP server (MCP `2025-06-18`, Node 18+, zero runtime dependencies) exposing one read-only tool:

- **`drift_scan`** — `{ path?, min_severity? }` → JSON with score, grade, totals and the top 10 findings

Add it to Claude Code, Cursor, Codex, Windsurf or Claude Desktop:

```json
{
  "mcpServers": {
    "crisp-designdrift": {
      "command": "node",
      "args": ["/absolute/path/to/crisp-designdrift/mcp/server.mjs"]
    }
  }
}
```

```bash
node mcp/server.mjs          # stdio MCP server
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node mcp/server.mjs
```

## Free vs Pro

| | Free edition (this repository) | Pro — US$29 one-time |
|---|---|---|
| Drift rules | 5 core rules | All 10 (5 core + 5 Pro) |
| Findings | Top 10 | Unlimited |
| Reports | Console | Console, self-contained HTML (filters + search), Markdown, JSON |
| `DESIGN.md` | Skeleton | Full agent-ready DESIGN.md with extracted tokens, scales, button conventions and do/don't rules |
| Fix plan | — | Impact-ranked priorities + Tailwind v3 `theme.extend` / v4 `@theme` patch suggestions and class replacements |
| CI gate / baseline | — | `--fail-on low\|medium\|high` (exit 0 / 1 / 2), baseline snapshot with ignore list and `diff` |
| MCP tools | 1 (`drift_scan`) | 4 (`drift_scan`, `drift_diff`, `drift_generate_design_md`, `drift_fix_plan`) |
| License | Free for personal and commercial use | Lifetime key (`CDRD-…`), 5 devices per key |

**What the Pro edition adds**

US$29 one-time · lifetime · 5 devices per key — [buy on Polar](https://buy.polar.sh/polar_cl_3AvrXhLOMGEFKNOFVoFTMw9hX5Pyt85ScvXTQ4cudDv?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift) or [buy on Gumroad](https://8563461999652.gumroad.com/l/crisp-designdrift?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift)

- **5 more rules** — low-contrast text pairs (WCAG AA), conflicting button styles, arbitrary Tailwind values like `p-[13px]`, typography sprawl, z-index escalation
- **Unlimited findings** and full **HTML / JSON / Markdown reports**
- **Complete agent-ready `DESIGN.md`** with every token extracted from your code (palette, CSS variables, near-duplicates, type / spacing / radius / shadow scales, breakpoints, button conventions, do / don't rules)
- **Fix plan** with impact-ranked priorities and **Tailwind v3 / v4 config patch suggestions**
- **CI gate** with exit codes, **snapshot diff** with an ignore list
- **4 MCP tools** in total (scan, diff, generate DESIGN.md, fix plan)
- The full Pro package on the Polar receipt: `crisp-designdrift-1.0.0.zip` (60 files, about 528 KB)

**Not in this repository:** the Pro rules, the 3 Pro MCP tools, the Pro CLI (`scan --format html|json|markdown`, `design-md` with tokens, `fix-plan`, `baseline`, `diff`, `--fail-on`), the license code, `verify.mjs`, the tests, the paid ZIP and any license keys. Those ship only with the Pro purchase.

## License

The Free edition may be used, modified and distributed for personal and commercial projects free of charge — see `LICENSE`. Pro features require a Pro license.

## Links

- Listed on mcpservers.org: https://mcpservers.org/servers/crisp-studio-free/crisp-designdrift
- Live demo: https://crisp-studio-hub.pages.dev/crisp-designdrift/demo/?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift
- Product page: https://crisp-studio-hub.pages.dev/p/crisp-designdrift/?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift
- Store: https://crisp-studio-hub.pages.dev/?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift
- Pro checkout (US$29 one-time): https://buy.polar.sh/polar_cl_3AvrXhLOMGEFKNOFVoFTMw9hX5Pyt85ScvXTQ4cudDv?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift
- Gumroad ($29 unlocked Pro): https://8563461999652.gumroad.com/l/crisp-designdrift?utm_source=github&utm_medium=readme_mcp&utm_campaign=crisp-designdrift
- Support: a27685608@gmail.com
