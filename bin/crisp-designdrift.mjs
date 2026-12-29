#!/usr/bin/env node

// free-src/cli.ts
import fs2 from "node:fs";
import path3 from "node:path";

// free-src/polar.gen.ts
var CHECKOUT_URL = "https://buy.polar.sh/polar_cl_3AvrXhLOMGEFKNOFVoFTMw9hX5Pyt85ScvXTQ4cudDv";
var STORE_URL = "https://crisp-studio-hub.pages.dev/";
var PRICE_USD = 29;

// free-src/version.ts
var VERSION = "1.0.0";
var PRODUCT_NAME = "Crisp DesignDrift";
var FREE_FINDING_LIMIT = 10;
var FREE_RULES = [
  { id: "hardcoded-color", title: "Hardcoded colors", severity: "high", summary: "Raw hex / rgb / hsl color literals instead of design tokens.", maxDeduction: 22, saturation: 24 },
  { id: "missing-focus", title: "Missing focus states", severity: "high", summary: "Interactive elements with no visible focus style.", maxDeduction: 16, saturation: 8 },
  { id: "spacing-off-scale", title: "Off-scale spacing", severity: "medium", summary: "Padding / margin / gap values that miss the 4px grid.", maxDeduction: 10, saturation: 20 },
  { id: "radius-drift", title: "Radius sprawl", severity: "low", summary: "Too many border-radius values, including one-off radii.", maxDeduction: 6, saturation: 10 },
  { id: "shadow-drift", title: "Shadow sprawl", severity: "low", summary: "Too many distinct box-shadow definitions.", maxDeduction: 5, saturation: 8 }
];

// free-src/format.ts
function paint(color, code, text) {
  return color ? `\x1B[${code}m${text}\x1B[0m` : text;
}
function upgradeText() {
  return `Free edition: ${FREE_RULES.length} core rules, top ${FREE_FINDING_LIMIT} findings.
Pro (US$${PRICE_USD} one-time): all 10 rules, unlimited findings, HTML/JSON/Markdown reports, complete DESIGN.md with extracted tokens, fix plan with Tailwind patches, CI gate, snapshot diff and 4 MCP tools.
Pro: ${CHECKOUT_URL || STORE_URL}`;
}
function renderFreeConsole(result, options = {}) {
  const color = Boolean(options.color);
  const rank = { low: 1, medium: 2, high: 3 };
  const findings = options.minSeverity ? result.findings.filter((f) => rank[f.severity] >= rank[options.minSeverity]) : result.findings;
  const lines = [];
  lines.push(paint(color, "1", `${PRODUCT_NAME} v${VERSION} \u2014 Free scan`));
  lines.push(`Project: ${result.root} \xB7 ${result.totals.files} files \xB7 ${result.totals.lines.toLocaleString()} lines`);
  const scoreColor = result.score >= 75 ? "32" : result.score >= 55 ? "33" : "31";
  lines.push(`Design drift score: ${paint(color, `1;${scoreColor}`, `${result.score}/100`)} (${result.grade.letter} \u2014 ${result.grade.label}) \xB7 core rules only (Free tier)`);
  lines.push(
    `Findings: ${result.totals.findings} (${result.totals.high} high \xB7 ${result.totals.medium} medium \xB7 ${result.totals.low} low) \xB7 ${result.rules_evaluated.length} rules evaluated`
  );
  lines.push("");
  const ruleCounts = FREE_RULES.map((r) => ({ r, n: result.by_rule?.[r.id] ?? 0 })).filter((x) => x.n > 0);
  if (ruleCounts.length > 0) {
    lines.push("By rule");
    for (const { r, n } of ruleCounts) lines.push(`  ${r.id.padEnd(20)} ${String(n).padStart(3)}  ${r.severity}`);
    lines.push("");
  }
  lines.push("Top findings (capped at 10)");
  if (findings.length === 0) {
    lines.push("  No findings at or above this severity.");
    lines.push("");
  } else {
    findings.forEach((f, i) => {
      const sevColor = f.severity === "high" ? "31" : f.severity === "medium" ? "33" : "36";
      const where = f.file === "(project)" ? "project" : `${f.file}:${f.line}`;
      lines.push(`  ${String(i + 1).padStart(2)}. ${paint(color, sevColor, `[${f.severity.toUpperCase()}]`)} ${f.rule} \u2014 ${f.title}`);
      lines.push(`      ${where}  ${paint(color, "2", f.id)}`);
      if (f.snippet) lines.push(`      > ${f.snippet}`);
      lines.push(`      \u2192 ${f.suggestion}`);
    });
    lines.push("");
  }
  if (result.total_findings > result.findings.length) {
    lines.push(`Showing ${result.findings.length} of ${result.total_findings} findings.`);
    lines.push("");
  }
  lines.push(paint(color, "33", upgradeText()));
  lines.push("");
  return lines.join("\n");
}
function renderFreeJson(result, options = {}) {
  const rank = { low: 1, medium: 2, high: 3 };
  const findings = options.minSeverity ? result.findings.filter((f) => rank[f.severity] >= rank[options.minSeverity]) : result.findings;
  return {
    ...result,
    findings,
    shown: findings.length,
    upgrade: {
      product: PRODUCT_NAME,
      price: `US$${PRICE_USD} one-time \xB7 lifetime \xB7 5 devices per key`,
      checkout_url: CHECKOUT_URL,
      store: STORE_URL,
      unlocks: [
        "All 10 rules (adds contrast, button consistency, arbitrary Tailwind values, typography and layering checks)",
        "Unlimited findings + HTML / JSON / Markdown reports",
        "Complete agent-ready DESIGN.md with extracted tokens",
        "Fix plan + Tailwind v3/v4 config patch suggestions",
        "CI gate with exit codes, snapshot diff + ignore list",
        "4 MCP tools in total"
      ]
    }
  };
}
function freeDesignMdSkeleton(root) {
  return [
    `# DESIGN.md \u2014 ${root}`,
    "",
    "> Skeleton generated by Crisp DesignDrift (Free). Fill each section with the real values from your codebase, or let Pro extract them automatically.",
    "",
    "## 1. Color tokens",
    "- Primary: `TODO`",
    "- Neutral / surface: `TODO`",
    "- Semantic (success, warning, danger): `TODO`",
    "",
    "## 2. Typography",
    "- Font family: `TODO`",
    "- Type scale: `TODO`",
    "",
    "## 3. Spacing scale",
    "- Base grid: `4px` (verify against your code)",
    "- Allowed steps: `TODO`",
    "",
    "## 4. Radius",
    "- Steps: `TODO`",
    "",
    "## 5. Shadows",
    "- Elevation steps: `TODO`",
    "",
    "## 6. Components",
    "- Button classes: `TODO`",
    "",
    "## 7. Rules for AI agents",
    "- Use tokens, never raw hex / rgb colors.",
    "- Stay on the spacing grid.",
    "- Every interactive element needs a visible `focus-visible` style.",
    "- Text/background pairs must reach WCAG AA (4.5:1).",
    "",
    "---",
    `_Generated by Crisp DesignDrift (Free). Pro extracts every token above from your code: US$${PRICE_USD} one-time._`,
    ""
  ].join("\n");
}

// free-src/scan.ts
import { createHash } from "node:crypto";
import path2 from "node:path";

// shared/color.ts
var NAMED = {
  black: "#000000",
  white: "#ffffff",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  orange: "#ffa500",
  purple: "#800080",
  gray: "#808080",
  grey: "#808080",
  silver: "#c0c0c0",
  maroon: "#800000",
  navy: "#000080",
  teal: "#008080",
  lime: "#00ff00",
  aqua: "#00ffff",
  cyan: "#00ffff",
  fuchsia: "#ff00ff",
  magenta: "#ff00ff",
  olive: "#808000"
};
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function parseHexChannel(hex) {
  return parseInt(hex, 16);
}
function hexToRgba(hex) {
  const h = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]+$/.test(h)) return null;
  if (h.length === 3 || h.length === 4) {
    const r = parseHexChannel(h[0] + h[0]);
    const g = parseHexChannel(h[1] + h[1]);
    const b = parseHexChannel(h[2] + h[2]);
    const a = h.length === 4 ? parseHexChannel(h[3] + h[3]) / 255 : 1;
    return { r, g, b, a };
  }
  if (h.length === 6 || h.length === 8) {
    const r = parseHexChannel(h.slice(0, 2));
    const g = parseHexChannel(h.slice(2, 4));
    const b = parseHexChannel(h.slice(4, 6));
    const a = h.length === 8 ? parseHexChannel(h.slice(6, 8)) / 255 : 1;
    return { r, g, b, a };
  }
  return null;
}
function parseRgbArgs(args) {
  const parts = args.trim().split(/\s*\/\s*/);
  const main = parts[0].includes(",") ? parts[0].split(",") : parts[0].split(/\s+/);
  const nums = main.map((p) => p.trim()).filter(Boolean);
  if (nums.length < 3) return null;
  const channel = (v) => {
    if (v.endsWith("%")) {
      const n2 = parseFloat(v);
      return Number.isFinite(n2) ? clamp(Math.round(n2 / 100 * 255), 0, 255) : null;
    }
    const n = parseFloat(v);
    return Number.isFinite(n) ? clamp(Math.round(n), 0, 255) : null;
  };
  const r = channel(nums[0]);
  const g = channel(nums[1]);
  const b = channel(nums[2]);
  if (r === null || g === null || b === null) return null;
  let a = 1;
  const aRaw = parts[1] ?? nums[3];
  if (aRaw !== void 0) {
    const av = aRaw.trim();
    if (av.endsWith("%")) {
      const n = parseFloat(av);
      if (Number.isFinite(n)) a = clamp(n / 100, 0, 1);
    } else {
      const n = parseFloat(av);
      if (Number.isFinite(n)) a = clamp(n, 0, 1);
    }
  }
  return { r, g, b, a };
}
function hslToRgb(h, s, l) {
  const hue = (h % 360 + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const lig = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const hp = hue / 60;
  const x = c * (1 - Math.abs(hp % 2 - 1));
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hp >= 0 && hp < 1) [rp, gp, bp] = [c, x, 0];
  else if (hp < 2) [rp, gp, bp] = [x, c, 0];
  else if (hp < 3) [rp, gp, bp] = [0, c, x];
  else if (hp < 4) [rp, gp, bp] = [0, x, c];
  else if (hp < 5) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  const m = lig - c / 2;
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255)
  };
}
function parseColor(input) {
  if (!input) return null;
  let value = input.trim().toLowerCase();
  if (value === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  if (value === "currentcolor" || value === "inherit" || value === "initial" || value === "unset" || value === "revert") return null;
  if (NAMED[value]) value = NAMED[value];
  if (value.startsWith("#")) return hexToRgba(value);
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parsed = parseRgbArgs(rgb[1]);
    if (!parsed) return null;
    return { ...parsed };
  }
  const hsl = value.match(/^hsla?\(([^)]+)\)$/);
  if (hsl) {
    const parts = hsl[1].trim().split(/\s*\/\s*/);
    const main = parts[0].includes(",") ? parts[0].split(",") : parts[0].split(/\s+/);
    const nums = main.map((p) => parseFloat(p)).filter((n) => Number.isFinite(n));
    if (nums.length < 3) return null;
    const { r, g, b } = hslToRgb(nums[0], nums[1], nums[2]);
    let a = 1;
    const aRaw = parts[1] ?? (main.length > 3 ? main[3] : void 0);
    if (aRaw !== void 0) {
      const av = String(aRaw).trim();
      const n = parseFloat(av);
      if (Number.isFinite(n)) a = av.endsWith("%") ? clamp(n / 100, 0, 1) : clamp(n, 0, 1);
    }
    return { r, g, b, a };
  }
  return null;
}
function rgbaToHex(c) {
  const to = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  if (c.a < 1) return `#${to(c.r)}${to(c.g)}${to(c.b)}${to(c.a * 255)}`;
  return `#${to(c.r)}${to(c.g)}${to(c.b)}`;
}

// shared/css.ts
var AT_RULE_SKIP = /^@(?:-webkit-)?keyframes\b/i;
var PROP_RE = /^(--)?[A-Za-z][\w-]*$/;
function parseCss(text, lineOf, baseOffset = 0) {
  const rules = [];
  const stack = [];
  let i = 0;
  const n = text.length;
  let buf = "";
  let bufStart = 0;
  const currentSelector = () => {
    const parts = [];
    for (const f of stack) if (!f.isAt && f.prelude) parts.push(f.prelude);
    return parts.join(" ");
  };
  const currentContext = () => {
    const parts = [];
    for (const f of stack) if (f.isAt) parts.push(f.prelude);
    return parts.join(" ");
  };
  const trimmedStart = (raw, start) => start + (raw.length - raw.trimStart().length);
  const skipString = (quote) => {
    i += 1;
    while (i < n) {
      const ch = text[i];
      if (ch === "\\") i += 2;
      else if (ch === quote) {
        i += 1;
        return;
      } else i += 1;
    }
  };
  while (i < n) {
    const ch = text[i];
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end === -1 ? n : end + 2;
      continue;
    }
    if (ch === "/" && text[i + 1] === "/") {
      const end = text.indexOf("\n", i + 2);
      i = end === -1 ? n : end;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const start = i;
      skipString(ch);
      buf += text.slice(start, i);
      continue;
    }
    if (ch === "{") {
      const prelude = buf.trim().replace(/\s+/g, " ");
      const isAt = prelude.startsWith("@");
      const frame = { prelude, isAt, pushedRule: null };
      if (!isAt && prelude) {
        const rule = {
          selector: prelude,
          line: lineOf(baseOffset + trimmedStart(buf, bufStart)),
          context: currentContext(),
          decls: []
        };
        rules.push(rule);
        frame.pushedRule = rule;
      }
      stack.push(frame);
      buf = "";
      i += 1;
      bufStart = i;
      continue;
    }
    if (ch === "}") {
      const frame = stack.pop();
      const tail = buf.trim();
      if (tail && frame && !frame.isAt && frame.pushedRule) {
        addDecl(frame.pushedRule, tail, lineOf(baseOffset + trimmedStart(buf, bufStart)), currentSelector());
      }
      buf = "";
      i += 1;
      bufStart = i;
      continue;
    }
    if (ch === ";") {
      const raw = buf;
      const decl = raw.trim();
      const declAt = trimmedStart(raw, bufStart);
      buf = "";
      i += 1;
      bufStart = i;
      const top = stack[stack.length - 1];
      if (decl && top && !top.isAt && top.pushedRule) {
        addDecl(top.pushedRule, decl, lineOf(baseOffset + declAt), currentSelector());
      }
      continue;
    }
    buf += ch;
    i += 1;
  }
  return rules.filter((r) => !AT_RULE_SKIP.test(r.selector) && !AT_RULE_SKIP.test(r.context.split(" ")[0] ?? ""));
}
function addDecl(rule, raw, line, selector) {
  const colon = raw.indexOf(":");
  if (colon <= 0) return;
  const prop = raw.slice(0, colon).trim();
  if (!PROP_RE.test(prop)) return;
  let value = raw.slice(colon + 1).trim();
  let important = false;
  if (/!important\s*$/i.test(value)) {
    important = true;
    value = value.replace(/!important\s*$/i, "").trim();
  }
  if (!value) return;
  rule.decls.push({ prop, value, line, selector, context: rule.context, important });
}

// shared/markup.ts
function scanBraces(text, start, maxLen = 6e3) {
  let depth = 0;
  let quote = null;
  const end = Math.min(text.length, start + maxLen);
  for (let i = start; i < end; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}
function stringsFromExpression(expr) {
  const parts = [];
  let i = 0;
  const n = expr.length;
  while (i < n) {
    const ch = expr[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      let cur = "";
      while (j < n) {
        const c = expr[j];
        if (c === "\\") {
          cur += expr[j + 1] ?? "";
          j += 2;
          continue;
        }
        if (c === ch) break;
        if (ch === "`" && c === "$" && expr[j + 1] === "{") {
          let depth = 1;
          let k = j + 2;
          while (k < n && depth > 0) {
            if (expr[k] === "{") depth += 1;
            else if (expr[k] === "}") depth -= 1;
            k += 1;
          }
          cur += " ";
          j = k;
          continue;
        }
        cur += c;
        j += 1;
      }
      parts.push(cur);
      i = j + 1;
      continue;
    }
    i += 1;
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}
function findTagBefore(text, index) {
  const before = text.slice(Math.max(0, index - 800), index);
  const m = before.match(/<([A-Za-z][\w.:-]*)(?:\s[^<>]*)?$/);
  return m ? m[1] : "";
}
function parseClassValueAt(text, pos) {
  if (pos >= text.length) return null;
  const ch = text[pos];
  if (ch === '"' || ch === "'") {
    const end = text.indexOf(ch, pos + 1);
    if (end === -1) return null;
    return { value: text.slice(pos + 1, end), end: end + 1 };
  }
  if (ch === "{") {
    const end = scanBraces(text, pos);
    if (end === -1) return null;
    return { value: stringsFromExpression(text.slice(pos + 1, end - 1)), end };
  }
  return null;
}
function camelToKebab(prop) {
  return prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}
var STYLE_PROPS = /* @__PURE__ */ new Set([
  "color",
  "background",
  "background-color",
  "background-image",
  "border",
  "border-color",
  "border-width",
  "border-radius",
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-left-radius",
  "border-bottom-right-radius",
  "box-shadow",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "gap",
  "row-gap",
  "column-gap",
  "font-size",
  "font-family",
  "font-weight",
  "line-height",
  "letter-spacing",
  "outline",
  "outline-color",
  "outline-width",
  "outline-style",
  "z-index",
  "fill",
  "stroke",
  "caret-color",
  "accent-color"
]);
function parseStyleObject(text, lineOf, lineOffset) {
  const out = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  const parts = [];
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth += 1;
    else if (ch === ")" || ch === "]" || ch === "}") depth -= 1;
    else if (ch === "," && depth === 0) {
      parts.push({ raw: text.slice(start, i), at: start });
      start = i + 1;
    }
  }
  parts.push({ raw: text.slice(start), at: start });
  for (const part of parts) {
    const colon = part.raw.indexOf(":");
    if (colon <= 0) continue;
    let key = part.raw.slice(0, colon).trim().replace(/^['"]|['"]$/g, "");
    if (!/^[A-Za-z][\w-]*$/.test(key)) continue;
    const kebab = key.includes("-") ? key.toLowerCase() : camelToKebab(key);
    if (!STYLE_PROPS.has(kebab)) continue;
    let value = part.raw.slice(colon + 1).trim();
    const quoted = value.match(/^(['"`])([\s\S]*?)\1$/);
    if (quoted) value = quoted[2].trim();
    else {
      value = value.replace(/\/\/.*$/gm, "").trim();
    }
    if (!value || value.includes("{")) continue;
    out.push({ prop: kebab, value, line: lineOf(lineOffset + part.at) });
  }
  return out;
}
function extractMarkup(text, lineOf) {
  const classes = [];
  const elements = [];
  const inlineStyles = [];
  const styleBlocks = [];
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let sm;
  while (sm = styleRe.exec(text)) {
    const innerStart = sm.index + sm[0].indexOf(">") + 1;
    styleBlocks.push({ text: sm[1], offset: innerStart });
  }
  const classRe = /\bclass(?:Name)?\s*=\s*/g;
  let cm;
  while (cm = classRe.exec(text)) {
    const pos = cm.index + cm[0].length;
    const parsed = parseClassValueAt(text, pos);
    if (!parsed) continue;
    classes.push({ value: parsed.value, line: lineOf(cm.index), offset: cm.index, tag: findTagBefore(text, cm.index) });
    if (classRe.lastIndex < parsed.end) classRe.lastIndex = parsed.end;
  }
  const tagRe = /<([A-Za-z][\w.:-]*)(?=[\s/>])/g;
  let tm;
  const interactive = /* @__PURE__ */ new Set(["button", "a", "input", "select", "textarea", "summary", "label", "form"]);
  while (tm = tagRe.exec(text)) {
    const tag = tm[1];
    const attrsStart = tm.index + tm[0].length;
    let j = attrsStart;
    let depth = 0;
    let quote = null;
    const limit = Math.min(text.length, attrsStart + 6e3);
    for (; j < limit; j += 1) {
      const ch = text[j];
      if (quote) {
        if (ch === "\\") j += 1;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        continue;
      }
      if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
      else if (ch === ">" && depth <= 0) break;
    }
    const attrs = text.slice(attrsStart, Math.min(j, attrsStart + 6e3));
    const lower = tag.toLowerCase();
    const roleMatch = attrs.match(/\brole\s*=\s*(?:"([^"]+)"|'([^']+)'|\{\s*['"]([^'"]+)['"]\s*\})/);
    const role = roleMatch ? roleMatch[1] ?? roleMatch[2] ?? roleMatch[3] ?? null : null;
    const hasOnClick = /\bonClick\s*=/.test(attrs);
    let className = null;
    const cMatch = attrs.match(/\bclass(?:Name)?\s*=\s*/);
    if (cMatch) {
      const parsed = parseClassValueAt(attrs, (cMatch.index ?? 0) + cMatch[0].length);
      if (parsed) className = parsed.value;
    }
    const interesting = interactive.has(lower) || role === "button" || hasOnClick || className !== null && /\bbtn\b|\bbutton\b|btn-|button-/.test(className);
    if (interesting) {
      elements.push({
        tag: lower,
        attrs,
        line: lineOf(tm.index),
        offset: tm.index,
        className,
        role,
        hasOnClick
      });
    }
  }
  const styleAttrRe = /\bstyle\s*=\s*/g;
  let st;
  while (st = styleAttrRe.exec(text)) {
    const pos = st.index + st[0].length;
    const ch = text[pos];
    if (ch === '"' || ch === "'") {
      const end = text.indexOf(ch, pos + 1);
      if (end === -1) continue;
      const raw = text.slice(pos + 1, end);
      for (const d of raw.split(";")) {
        const colon = d.indexOf(":");
        if (colon <= 0) continue;
        const prop = d.slice(0, colon).trim().toLowerCase();
        const value = d.slice(colon + 1).trim();
        if (STYLE_PROPS.has(prop) && value) inlineStyles.push({ prop, value, line: lineOf(pos) });
      }
      styleAttrRe.lastIndex = end + 1;
    } else if (ch === "{") {
      const end = scanBraces(text, pos);
      if (end === -1) continue;
      let expr = text.slice(pos + 1, end - 1).trim();
      if (expr.startsWith("{") && expr.endsWith("}")) {
        expr = expr.slice(1, -1);
        inlineStyles.push(...parseStyleObject(expr, lineOf, pos));
      }
      styleAttrRe.lastIndex = end;
    }
  }
  return { classes, elements, inlineStyles, styleBlocks };
}

// shared/tailwind.ts
var SPACING_SCALE = {
  "0": 0,
  px: 1,
  "0.5": 2,
  "1": 4,
  "1.5": 6,
  "2": 8,
  "2.5": 10,
  "3": 12,
  "3.5": 14,
  "4": 16,
  "5": 20,
  "6": 24,
  "7": 28,
  "8": 32,
  "9": 36,
  "10": 40,
  "11": 44,
  "12": 48,
  "14": 56,
  "16": 64,
  "20": 80,
  "24": 96,
  "28": 112,
  "32": 128,
  "36": 144,
  "40": 160,
  "44": 176,
  "48": 192,
  "52": 208,
  "56": 224,
  "60": 240,
  "64": 256,
  "72": 288,
  "80": 320,
  "96": 384
};
var SPACING_PREFIXES = [
  "p",
  "px",
  "py",
  "pt",
  "pr",
  "pb",
  "pl",
  "ps",
  "pe",
  "m",
  "mx",
  "my",
  "mt",
  "mr",
  "mb",
  "ml",
  "ms",
  "me",
  "gap",
  "gap-x",
  "gap-y",
  "space-x",
  "space-y"
];
var RADIUS_SCALE = {
  none: 0,
  sm: 2,
  "": 4,
  md: 6,
  lg: 8,
  xl: 12,
  "2xl": 16,
  "3xl": 24,
  full: 9999
};
var RADIUS_SIDES = ["", "-t", "-r", "-b", "-l", "-tl", "-tr", "-br", "-bl", "-s", "-e", "-ss", "-se", "-ee", "-es"];
function stripVariants(token) {
  let t = token;
  const idx = t.lastIndexOf(":");
  if (idx >= 0) t = t.slice(idx + 1);
  if (t.startsWith("!")) t = t.slice(1);
  if (t.startsWith("-")) t = t.slice(1);
  return t;
}
function isNegative(token) {
  const body = token.includes(":") ? token.slice(token.lastIndexOf(":") + 1) : token;
  return body.startsWith("-");
}
function parseArbitrary(token) {
  const colon = token.lastIndexOf(":");
  const variants = colon >= 0 ? token.slice(0, colon) : "";
  let body = colon >= 0 ? token.slice(colon + 1) : token;
  let negative = false;
  if (body.startsWith("-")) {
    negative = true;
    body = body.slice(1);
  }
  if (body.startsWith("!")) body = body.slice(1);
  const m = body.match(/^([a-z-]+(?:-[a-z]+)?)-\[(.+)\]$/);
  if (!m) return null;
  return { prefix: m[1], value: m[2], variants, negative };
}
function lengthToPx(value, rootPx = 16) {
  const v = value.trim().toLowerCase();
  const m = v.match(/^(-?\d*\.?\d+)(px|rem|em)$/);
  if (!m) return null;
  const num = parseFloat(m[1]);
  if (!Number.isFinite(num)) return null;
  if (m[2] === "px") return Math.round(num * 100) / 100;
  return Math.round(num * rootPx * 100) / 100;
}
function spacingClassPx(token, rootPx = 16) {
  const body = stripVariants(token);
  const neg = isNegative(token);
  const parts = body.split("-");
  for (let len = Math.min(3, parts.length - 1); len >= 1; len -= 1) {
    const prefix = parts.slice(0, len).join("-");
    if (!SPACING_PREFIXES.includes(prefix)) continue;
    const suffix = parts.slice(len).join("-");
    let px = null;
    if (suffix in SPACING_SCALE) px = SPACING_SCALE[suffix];
    else if (suffix.startsWith("[") && suffix.endsWith("]")) px = lengthToPx(suffix.slice(1, -1), rootPx);
    if (px === null) return null;
    return neg ? -px : px;
  }
  return null;
}
function radiusClassPx(token, rootPx = 16) {
  const body = stripVariants(token);
  for (const side of RADIUS_SIDES) {
    const prefix = `rounded${side}`;
    if (body === prefix) return RADIUS_SCALE[""];
    if (body.startsWith(`${prefix}-`)) {
      const suffix = body.slice(prefix.length + 1);
      if (suffix in RADIUS_SCALE) return RADIUS_SCALE[suffix];
      if (suffix.startsWith("[") && suffix.endsWith("]")) return lengthToPx(suffix.slice(1, -1), rootPx);
      return null;
    }
  }
  return null;
}
function nearestSpacingSuffix(px) {
  let best = "0";
  let bestDiff = Infinity;
  for (const [suffix, value] of Object.entries(SPACING_SCALE)) {
    if (suffix === "px") continue;
    const diff = Math.abs(value - px);
    if (diff < bestDiff || diff === bestDiff && value < SPACING_SCALE[best]) {
      best = suffix;
      bestDiff = diff;
    }
  }
  return best;
}
function nearestRadiusSuffix(px) {
  let best = "";
  let bestDiff = Infinity;
  for (const [suffix, value] of Object.entries(RADIUS_SCALE)) {
    if (suffix === "full") continue;
    const diff = Math.abs(value - px);
    if (diff < bestDiff) {
      best = suffix;
      bestDiff = diff;
    }
  }
  return best;
}

// shared/walk.ts
import fs from "node:fs";
import path from "node:path";
var DEFAULT_IGNORED_DIRS = /* @__PURE__ */ new Set([
  "node_modules",
  ".git",
  ".hg",
  ".svn",
  "dist",
  "build",
  "out",
  ".next",
  ".nuxt",
  ".output",
  ".svelte-kit",
  "coverage",
  "vendor",
  ".cache",
  ".turbo",
  ".vercel",
  "target",
  ".idea",
  ".vscode",
  "__pycache__",
  ".designdrift",
  "storybook-static"
]);
var KIND_BY_EXT = {
  ".css": "css",
  ".scss": "css",
  ".less": "css",
  ".html": "markup",
  ".htm": "markup",
  ".vue": "markup",
  ".svelte": "markup",
  ".jsx": "jsx",
  ".tsx": "jsx",
  ".js": "script",
  ".mjs": "script",
  ".cjs": "script",
  ".ts": "script",
  ".mts": "script"
};
var SUPPORTED_EXTENSIONS = Object.keys(KIND_BY_EXT);
function toPosix(p) {
  return p.split(path.sep).join("/");
}
function isIgnoredFile(name) {
  const lower = name.toLowerCase();
  if (lower.endsWith(".min.css") || lower.endsWith(".min.js") || lower.endsWith(".map")) return true;
  if (lower.endsWith(".d.ts")) return true;
  if (lower.endsWith(".lock") || lower === "package-lock.json" || lower === "pnpm-lock.yaml" || lower === "yarn.lock") return true;
  return false;
}
function globToRegExp(glob) {
  const escaped = glob.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "\xA7\xA7").replace(/\*/g, "[^/]*").replace(/§§/g, ".*").replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`);
}
var DesignDriftError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "DesignDriftError";
  }
};
function walkProject(root, options = {}) {
  const absRoot = path.resolve(root);
  let stat;
  try {
    stat = fs.statSync(absRoot);
  } catch {
    throw new DesignDriftError("io", `Directory not found: ${root}`);
  }
  if (!stat.isDirectory()) throw new DesignDriftError("io", `Not a directory: ${root}`);
  const maxBytes = options.maxFileBytes ?? 512 * 1024;
  const maxFiles = options.maxFiles ?? 2e4;
  const excludes = (options.exclude ?? []).map(globToRegExp);
  const includes = options.include && options.include.length > 0 ? options.include.map(globToRegExp) : null;
  const files = [];
  const visit = (dir) => {
    if (files.length >= maxFiles) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    for (const entry of entries) {
      if (files.length >= maxFiles) return;
      const abs = path.join(dir, entry.name);
      const rel = toPosix(path.relative(absRoot, abs));
      if (entry.isDirectory()) {
        if (entry.name.startsWith(".")) continue;
        if (DEFAULT_IGNORED_DIRS.has(entry.name)) continue;
        if (excludes.some((re) => re.test(rel) || re.test(`${rel}/`))) continue;
        visit(abs);
        continue;
      }
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      const kind = KIND_BY_EXT[ext];
      if (!kind) continue;
      if (isIgnoredFile(entry.name)) continue;
      if (excludes.some((re) => re.test(rel))) continue;
      if (includes && !includes.some((re) => re.test(rel))) continue;
      let size = 0;
      try {
        size = fs.statSync(abs).size;
      } catch {
        continue;
      }
      if (size > maxBytes) continue;
      let text = "";
      try {
        text = fs.readFileSync(abs, "utf8");
      } catch {
        continue;
      }
      if (text.includes("\0")) continue;
      files.push({ abs, rel, ext, kind, text, lines: countLines(text) });
    }
  };
  visit(absRoot);
  files.sort((a, b) => a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0);
  return files;
}
function countLines(text) {
  if (!text) return 0;
  let n = 1;
  for (let i = 0; i < text.length; i += 1) if (text.charCodeAt(i) === 10) n += 1;
  if (text.endsWith("\n")) n -= 1;
  return Math.max(1, n);
}
function makeLineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) if (text.charCodeAt(i) === 10) starts.push(i + 1);
  return (offset) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if (starts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
}

// free-src/scan.ts
var COLOR_PROPS = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left|color|block|inline)|outline|outline-color|box-shadow|text-shadow|fill|stroke|caret-color|accent-color|text-decoration-color|column-rule|column-rule-color|scrollbar-color)$/i;
var COLOR_UTILS = /* @__PURE__ */ new Set(["bg", "text", "border", "border-t", "border-r", "border-b", "border-l", "ring", "outline", "fill", "stroke", "from", "via", "to", "decoration", "caret", "accent"]);
var SPACING_PROPS = /^(padding|padding-(top|right|bottom|left)|margin|margin-(top|right|bottom|left)|gap|row-gap|column-gap)$/i;
var RADIUS_PROPS = /^border-(top-left|top-right|bottom-left|bottom-right)?-?radius$/i;
function snippet(text, line) {
  if (line <= 0) return "";
  const raw = (text.split("\n")[line - 1] ?? "").trim().replace(/\s+/g, " ");
  return raw.length > 160 ? `${raw.slice(0, 159)}\u2026` : raw;
}
function colorsIn(value) {
  const out = [];
  const re = /#[0-9a-fA-F]{3,8}\b|(?:rgba?|hsla?)\(/g;
  let m;
  while (m = re.exec(value)) {
    if (m[0].startsWith("#")) {
      out.push(m[0]);
      continue;
    }
    let depth = 0;
    let i = m.index;
    for (; i < value.length; i += 1) {
      if (value[i] === "(") depth += 1;
      else if (value[i] === ")") {
        depth -= 1;
        if (depth === 0) {
          i += 1;
          break;
        }
      }
    }
    out.push(value.slice(m.index, i));
    re.lastIndex = i;
  }
  return out;
}
function buildCtx(root, files) {
  const rules = [];
  const decls = [];
  const classes = [];
  const elements = [];
  const inline = [];
  let lines = 0;
  for (const file of files) {
    lines += file.lines;
    const lineOf = makeLineIndex(file.text);
    const pushRules = (parsed) => {
      for (const r of parsed) {
        rules.push({ ...r, rel: file.rel });
        for (const d of r.decls) decls.push({ ...d, rel: file.rel, file });
      }
    };
    if (file.kind === "css") {
      pushRules(parseCss(file.text, lineOf, 0));
      continue;
    }
    const mx = extractMarkup(file.text, lineOf);
    for (const b of mx.styleBlocks) pushRules(parseCss(b.text, lineOf, b.offset));
    for (const c of mx.classes) {
      const tokens = c.value.split(/\s+/).filter(Boolean);
      if (tokens.length) classes.push({ tokens, line: c.line, file });
    }
    for (const el of mx.elements) elements.push({ tag: el.tag, className: el.className, role: el.role, line: el.line, file });
    for (const s of mx.inlineStyles) inline.push({ prop: s.prop, value: s.value, line: s.line, file });
  }
  return { root, files, rules, decls, classes, elements, inline, lines };
}
function isOffGrid(px) {
  const abs = Math.abs(px);
  if (abs <= 2 || abs % 4 === 0) return false;
  return !(abs === 6 || abs === 10 || abs === 14);
}
function coreRules(ctx) {
  const out = [];
  for (const d of ctx.decls) {
    if (d.prop.startsWith("--") || !COLOR_PROPS.test(d.prop)) continue;
    const seen = /* @__PURE__ */ new Set();
    for (const raw of colorsIn(d.value)) {
      const parsed = parseColor(raw);
      if (!parsed) continue;
      const hex = rgbaToHex(parsed).toLowerCase();
      if (seen.has(hex)) continue;
      seen.add(hex);
      out.push({
        rule: "hardcoded-color",
        severity: "high",
        title: `Hardcoded color ${raw}`,
        message: `${d.prop}: ${raw} is a raw color literal in ${d.selector ? `\`${d.selector}\`` : "CSS"} \u2014 it bypasses the design tokens.`,
        suggestion: "Use a design token (a CSS variable or a Tailwind color class) instead of a raw value.",
        file: d.rel,
        line: d.line,
        value: raw,
        context: `${d.prop}: ${d.value}`
      });
    }
  }
  for (const rec of ctx.classes) {
    for (const token of rec.tokens) {
      const arb = parseArbitrary(token);
      if (!arb || !COLOR_UTILS.has(arb.prefix)) continue;
      if (!/^(#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?)\([^)]*\))$/.test(arb.value)) continue;
      const parsed = parseColor(arb.value);
      if (!parsed) continue;
      out.push({
        rule: "hardcoded-color",
        severity: "high",
        title: `Arbitrary color class ${token}`,
        message: `\`${token}\` hardcodes ${rgbaToHex(parsed).toLowerCase()} inside a Tailwind utility \u2014 it will not follow theme changes.`,
        suggestion: "Use a Tailwind color token (e.g. bg-blue-500) or a theme color instead of an arbitrary value.",
        file: rec.file.rel,
        line: rec.line,
        value: arb.value,
        context: token
      });
    }
  }
  for (const s of ctx.inline) {
    if (!COLOR_PROPS.test(s.prop)) continue;
    const seen = /* @__PURE__ */ new Set();
    for (const raw of colorsIn(s.value)) {
      const parsed = parseColor(raw);
      if (!parsed) continue;
      const hex = rgbaToHex(parsed).toLowerCase();
      if (seen.has(hex)) continue;
      seen.add(hex);
      out.push({
        rule: "hardcoded-color",
        severity: "high",
        title: `Hardcoded color ${raw} in inline style`,
        message: `style={{ ${s.prop}: ${raw} }} hardcodes a raw color literal in JSX.`,
        suggestion: "Use a design token instead of an inline color literal.",
        file: s.file.rel,
        line: s.line,
        value: raw,
        context: `${s.prop}: ${s.value}`
      });
    }
  }
  const addSpacing = (prop, value, rel, line, kind, original) => {
    if (!SPACING_PROPS.test(prop)) return;
    if (/var\(|calc\(|clamp\(|env\(/i.test(value)) return;
    for (const part of value.trim().split(/\s+/)) {
      const px = lengthToPx(part);
      if (px === null || !isOffGrid(px)) continue;
      const abs = Math.abs(px);
      const suffix = nearestSpacingSuffix(abs);
      const step = SPACING_SCALE[suffix] ?? Math.max(4, Math.round(abs / 4) * 4);
      out.push({
        rule: "spacing-off-scale",
        severity: "medium",
        title: `Off-scale spacing ${abs}px`,
        message: `${kind === "tailwind" ? `class "${original}"` : `${prop}: ${value}`} uses ${abs}px \u2014 not on the 4px spacing scale.`,
        suggestion: kind === "tailwind" ? `Use the nearest Tailwind step (${step}px \u2192 \`${suffix}\`).` : `Round to the 4px grid: ${Math.max(4, Math.round(abs / 4) * 4)}px (Tailwind ${suffix} = ${step}px).`,
        file: rel,
        line,
        value: `${abs}px`,
        context: `${prop}: ${value}`
      });
    }
  };
  for (const d of ctx.decls) addSpacing(d.prop, d.value, d.rel, d.line, "css", d.prop);
  for (const s of ctx.inline) addSpacing(s.prop, s.value, s.file.rel, s.line, "css", s.prop);
  for (const rec of ctx.classes) {
    for (const token of rec.tokens) {
      const arb = parseArbitrary(token);
      if (!arb) continue;
      const px = spacingClassPx(token);
      if (px === null || !isOffGrid(px)) continue;
      addSpacing("padding", arb.value, rec.file.rel, rec.line, "tailwind", token);
    }
  }
  const rad = [];
  const addRad = (prop, value, rel, line) => {
    if (!RADIUS_PROPS.test(prop) || /var\(|%/.test(value)) return;
    for (const part of value.trim().split(/\s+/)) {
      const px = lengthToPx(part);
      if (px !== null) rad.push({ px, file: rel, line, context: `${prop}: ${value}` });
    }
  };
  for (const d of ctx.decls) addRad(d.prop, d.value, d.rel, d.line);
  for (const s of ctx.inline) addRad(s.prop, s.value, s.file.rel, s.line);
  for (const rec of ctx.classes) {
    for (const token of rec.tokens) {
      const px = radiusClassPx(token);
      if (px !== null) rad.push({ px, file: rec.file.rel, line: rec.line, context: `class "${token}"` });
    }
  }
  const radCounts = /* @__PURE__ */ new Map();
  for (const o of rad) radCounts.set(o.px, (radCounts.get(o.px) ?? 0) + 1);
  const radDistinct = [...radCounts.keys()].sort((a, b) => a - b);
  if (radDistinct.length > 5) {
    out.push({
      rule: "radius-drift",
      severity: "low",
      title: `${radDistinct.length} distinct border-radius values`,
      message: `The codebase uses ${radDistinct.length} different radii (${radDistinct.map((p) => `${p}px`).join(", ")}). A coherent system keeps 3\u20134 steps.`,
      suggestion: "Collapse to a small radius scale and reference it through tokens.",
      file: "(project)",
      line: 0
    });
  }
  for (const o of rad) {
    if (radCounts.get(o.px) !== 1) continue;
    const suffix = nearestRadiusSuffix(o.px);
    const nearestPx = RADIUS_SCALE[suffix];
    out.push({
      rule: "radius-drift",
      severity: "low",
      title: `One-off radius ${o.px}px`,
      message: `${o.context} is the only place using a ${o.px}px radius.`,
      suggestion: nearestPx === void 0 ? "Use a scale step or a radius token." : `Use an existing step: nearest is ${suffix === "" ? "rounded" : `rounded-${suffix}`} (${nearestPx}px).`,
      file: o.file,
      line: o.line,
      value: `${o.px}px`,
      context: o.context
    });
  }
  const normShadow = (v) => v.trim().toLowerCase().replace(/\s*,\s*/g, ", ").replace(/\s+/g, " ").replace(/0px/g, "0");
  const sh = [];
  for (const d of ctx.decls) {
    if (d.prop.toLowerCase() !== "box-shadow" || /var\(/.test(d.value) || d.value.trim() === "none") continue;
    sh.push({ key: normShadow(d.value), label: d.value.trim(), file: d.rel, line: d.line, context: `box-shadow: ${d.value}`, custom: true });
  }
  for (const s of ctx.inline) {
    if (s.prop.toLowerCase() !== "box-shadow" || /var\(/.test(s.value) || s.value.trim() === "none") continue;
    sh.push({ key: normShadow(s.value), label: s.value.trim(), file: s.file.rel, line: s.line, context: `boxShadow: ${s.value}`, custom: true });
  }
  for (const rec of ctx.classes) {
    for (const token of rec.tokens) {
      const body = stripVariants(token);
      const m = body.match(/^shadow-(sm|md|lg|xl|2xl|inner)$/);
      if (m) sh.push({ key: `tw:${m[1]}`, label: `shadow-${m[1]}`, file: rec.file.rel, line: rec.line, context: `class "${token}"`, custom: false });
      else if (body === "shadow") sh.push({ key: "tw:base", label: "shadow", file: rec.file.rel, line: rec.line, context: `class "${token}"`, custom: false });
      else {
        const arb = parseArbitrary(token);
        if (arb && arb.prefix === "shadow" && /\d/.test(arb.value)) {
          const val = arb.value.replace(/_/g, " ").trim();
          sh.push({ key: normShadow(val), label: val, file: rec.file.rel, line: rec.line, context: `class "${token}"`, custom: true });
        }
      }
    }
  }
  const shCounts = /* @__PURE__ */ new Map();
  for (const o of sh) shCounts.set(o.key, (shCounts.get(o.key) ?? 0) + 1);
  const shDistinct = [...shCounts.keys()];
  if (shDistinct.length > 5) {
    out.push({
      rule: "shadow-drift",
      severity: "low",
      title: `${shDistinct.length} distinct box-shadows`,
      message: `The codebase defines ${shDistinct.length} different shadows \u2014 elevation stops reading as a system.`,
      suggestion: "Define a 3\u20134 step elevation scale and reuse it.",
      file: "(project)",
      line: 0
    });
  }
  if (shDistinct.length > 2) {
    for (const o of sh) {
      if (!o.custom || shCounts.get(o.key) !== 1) continue;
      out.push({
        rule: "shadow-drift",
        severity: "low",
        title: "One-off shadow definition",
        message: `${o.context} is a one-off shadow that appears nowhere else (${shDistinct.length} distinct shadows in total).`,
        suggestion: "Move it to a shared shadow token or a Tailwind shadow-* step.",
        file: o.file,
        line: o.line,
        value: o.label,
        context: o.context
      });
    }
  }
  const focusRules = ctx.rules.filter((r) => /:focus(-visible|-within)?\b/.test(r.selector));
  let globalVisible = false;
  let globalKill = null;
  for (const r of focusRules) {
    for (const d of r.decls) {
      const p = d.prop.toLowerCase();
      const v = d.value.toLowerCase().trim();
      if (p === "outline" || p === "outline-width" || p === "outline-style") {
        if (v !== "none" && v !== "0" && v !== "0px" && v !== "hidden") globalVisible = true;
      } else if ((p === "box-shadow" || p === "border-color" || p === "background" || p === "background-color") && v !== "none") {
        globalVisible = true;
      }
    }
    const kills = r.decls.some((d) => d.prop.toLowerCase() === "outline" && /^(none|0|0px)$/.test(d.value.toLowerCase().trim()));
    const replaces = r.decls.some((d) => ["box-shadow", "border-color", "background", "background-color"].includes(d.prop.toLowerCase()) && d.value.toLowerCase().trim() !== "none");
    if (kills && !replaces && !globalKill) globalKill = r;
  }
  if (globalKill) {
    out.push({
      rule: "missing-focus",
      severity: "high",
      title: "Global focus outline removed without replacement",
      message: `\`${globalKill.selector}\` sets outline: none with no replacement focus style \u2014 keyboard users lose all focus feedback.`,
      suggestion: "Keep the outline or replace it with a visible ring in :focus-visible.",
      file: globalKill.rel,
      line: globalKill.line,
      value: "outline: none",
      context: globalKill.selector
    });
  }
  const VISIBLE_FOCUS = /^focus(-visible|-within)?:(ring|outline|border|bg|text|underline|shadow)/;
  const KILL_CLASS = /^(focus:|focus-visible:)?outline-none$/;
  const perFile = /* @__PURE__ */ new Map();
  for (const el of ctx.elements) {
    const tokens = el.className ? el.className.split(/\s+/).filter(Boolean) : [];
    const hasVisible = tokens.some((t) => VISIBLE_FOCUS.test(t));
    const hasKill = tokens.some((t) => KILL_CLASS.test(t));
    if (hasKill && !hasVisible) {
      out.push({
        rule: "missing-focus",
        severity: "high",
        title: "Focus outline removed without replacement",
        message: `<${el.tag}${el.role === "button" ? ' role="button"' : ""}> uses outline-none but adds no focus-visible style.`,
        suggestion: "Add a visible focus style: focus-visible:outline-none focus-visible:ring-2.",
        file: el.file.rel,
        line: el.line,
        value: "outline-none",
        context: el.className ?? ""
      });
      continue;
    }
    if (!hasVisible && !globalVisible) {
      const prev = perFile.get(el.file.rel);
      perFile.set(el.file.rel, { count: (prev?.count ?? 0) + 1, line: prev?.line ?? el.line });
    }
  }
  for (const [file, info] of perFile) {
    out.push({
      rule: "missing-focus",
      severity: "high",
      title: `${info.count} interactive element${info.count === 1 ? "" : "s"} without a focus style`,
      message: `${info.count} interactive element${info.count === 1 ? "" : "s"} in this file have no focus-visible class, and the project defines no global :focus-visible rule.`,
      suggestion: "Style focus with focus-visible:ring-2, or add a global :focus-visible outline.",
      file,
      line: info.line,
      value: `${info.count}`
    });
  }
  return out;
}
var SEV_RANK = { high: 3, medium: 2, low: 1 };
var RULE_ORDER = Object.fromEntries(FREE_RULES.map((r, i) => [r.id, i]));
function gradeForScore(score) {
  if (score >= 90) return { letter: "A", label: "Cohesive" };
  if (score >= 75) return { letter: "B", label: "Minor drift" };
  if (score >= 55) return { letter: "C", label: "Drifting" };
  if (score >= 35) return { letter: "D", label: "Inconsistent" };
  return { letter: "F", label: "Design chaos" };
}
function scanFree(root, options = {}) {
  const abs = path2.resolve(root);
  const files = walkProject(abs, options);
  const ctx = buildCtx(path2.basename(abs) || abs, files);
  const raw = coreRules(ctx).sort((a, b) => {
    const s = SEV_RANK[b.severity] - SEV_RANK[a.severity];
    if (s !== 0) return s;
    const r = (RULE_ORDER[a.rule] ?? 99) - (RULE_ORDER[b.rule] ?? 99);
    if (r !== 0) return r;
    if (a.file !== b.file) return a.file < b.file ? -1 : 1;
    return a.line - b.line;
  });
  const ordinals = /* @__PURE__ */ new Map();
  const findings = raw.map((f) => {
    const group = `${f.rule}|${f.file}|${f.value ?? ""}`;
    const n = ordinals.get(group) ?? 0;
    ordinals.set(group, n + 1);
    const id = `DD-${createHash("sha1").update(`${group}|${n}`).digest("hex").slice(0, 8).toUpperCase()}`;
    let snip = f.snippet;
    if (snip === void 0) {
      if (f.file === "(project)" || f.line <= 0) snip = "";
      else {
        const file = files.find((x) => x.rel === f.file);
        snip = file ? snippet(file.text, f.line) : "";
      }
    }
    return { ...f, id, snippet: snip };
  });
  let ded = 0;
  let max = 0;
  for (const r of FREE_RULES) {
    const count = findings.filter((f) => f.rule === r.id).length;
    max += r.maxDeduction;
    if (count > 0) ded += r.maxDeduction * Math.min(1, count / r.saturation);
  }
  const score = Math.max(0, Math.min(100, Math.round(100 * (1 - ded / max))));
  const high = findings.filter((f) => f.severity === "high").length;
  const medium = findings.filter((f) => f.severity === "medium").length;
  const low = findings.filter((f) => f.severity === "low").length;
  const top = findings.slice(0, FREE_FINDING_LIMIT);
  return {
    ok: true,
    tier: "free",
    tool: "crisp-designdrift",
    version: "1.0.0",
    root: ctx.root,
    scanned_at: (options.scannedAt ?? /* @__PURE__ */ new Date()).toISOString(),
    score,
    grade: gradeForScore(score),
    totals: { files: files.length, lines: ctx.lines, findings: findings.length, high, medium, low },
    by_rule: Object.fromEntries(FREE_RULES.map((r) => [r.id, findings.filter((f) => f.rule === r.id).length])),
    rules_evaluated: FREE_RULES.map((r) => r.id),
    findings: top,
    shown: top.length,
    total_findings: findings.length,
    note: `Free edition: 5 core rules and the top ${FREE_FINDING_LIMIT} findings.`
  };
}

// free-src/cli.ts
function helpText() {
  return `${PRODUCT_NAME} v${VERSION} (Free edition) \u2014 find design drift in AI-generated UI code (HTML \xB7 CSS \xB7 JSX/TSX \xB7 Tailwind)

Usage
  crisp-designdrift scan [dir] [options]     Score the codebase and print the top ${FREE_FINDING_LIMIT} drift findings
  crisp-designdrift design-md [dir] [--out DESIGN.md]   Print a basic DESIGN.md skeleton
  crisp-designdrift rules [--json]            List the ${FREE_RULES.length} core drift rules in this Free edition
  crisp-designdrift --version | --help

Options
  --json                              Print the scan result as JSON (still capped at top ${FREE_FINDING_LIMIT})
  --out <file>                        Write the output to a file
  --min-severity <low|medium|high>    Only include findings at or above this severity
  --exclude <glob[,glob]>             Skip extra paths (repeatable)
  --no-color                          Disable ANSI colors

Free edition
  ${FREE_RULES.length} core rules: ${FREE_RULES.map((r) => r.id).join(", ")}
  Top ${FREE_FINDING_LIMIT} findings + drift score (0\u2013100) + DESIGN.md skeleton. No account, no network, no telemetry.

${upgradeText()}
`;
}
function parse(argv) {
  const flags = { command: "", json: false, exclude: [], noColor: false };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const eq = arg.indexOf("=");
    const val = () => {
      if (eq >= 0) return arg.slice(eq + 1);
      if (i + 1 >= argv.length) throw new Error(`${arg} needs a value`);
      i += 1;
      return argv[i];
    };
    if (arg === "--help" || arg === "-h") {
      positional.unshift("help");
    } else if (arg === "--version" || arg === "-V") {
      positional.unshift("version");
    } else if (arg === "--json") {
      flags.json = true;
    } else if (arg === "--no-color") {
      flags.noColor = true;
    } else if (arg === "--out" || arg.startsWith("--out=")) {
      flags.out = val();
    } else if (arg === "--min-severity" || arg.startsWith("--min-severity=")) {
      const v = val().toLowerCase();
      if (v !== "low" && v !== "medium" && v !== "high") throw new Error(`--min-severity must be low, medium or high (got "${v}")`);
      flags.minSeverity = v;
    } else if (arg === "--exclude" || arg.startsWith("--exclude=")) {
      flags.exclude.push(...val().split(",").map((s) => s.trim()).filter(Boolean));
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length > 0) flags.command = positional[0].toLowerCase();
  if (positional.length > 1) flags.target = positional[1];
  return flags;
}
function runFreeCli(argv, env = process.env) {
  let flags;
  try {
    flags = parse(argv);
  } catch (error) {
    process.stderr.write(`error: ${error.message}
Run with --help for usage.
`);
    return 2;
  }
  const color = !flags.noColor && Boolean(process.stdout.isTTY) && !env.NO_COLOR;
  const command = flags.command || "scan";
  const target = flags.target ?? ".";
  try {
    if (command === "help" || command === "--help") {
      process.stdout.write(helpText());
      return 0;
    }
    if (command === "version" || command === "--version") {
      process.stdout.write(`${VERSION}
`);
      return 0;
    }
    if (command === "rules") {
      if (flags.json) {
        process.stdout.write(JSON.stringify({ rules: FREE_RULES }, null, 2) + "\n");
      } else {
        process.stdout.write(`${PRODUCT_NAME} \u2014 ${FREE_RULES.length} core drift rules (Free edition)

`);
        for (const r of FREE_RULES) process.stdout.write(`  ${r.id.padEnd(20)} ${r.severity.padEnd(6)}  ${r.title}
      ${r.summary}
`);
        process.stdout.write("\n");
      }
      return 0;
    }
    if (command === "design-md") {
      const md = freeDesignMdSkeleton(path3.basename(path3.resolve(target)) || target);
      if (flags.out) {
        fs2.mkdirSync(path3.dirname(path3.resolve(flags.out)), { recursive: true });
        fs2.writeFileSync(flags.out, md, "utf8");
        process.stdout.write(`Wrote DESIGN.md skeleton \u2192 ${flags.out}
`);
      } else {
        process.stdout.write(md);
      }
      return 0;
    }
    if (command !== "scan") {
      process.stderr.write(`error: unknown command "${command}". Run with --help for usage.
`);
      return 2;
    }
    const result = scanFree(target, { exclude: flags.exclude.length ? flags.exclude : void 0 });
    const outText = flags.json ? JSON.stringify(renderFreeJson(result, { minSeverity: flags.minSeverity }), null, 2) + "\n" : renderFreeConsole(result, { color, minSeverity: flags.minSeverity });
    if (flags.out) {
      fs2.mkdirSync(path3.dirname(path3.resolve(flags.out)), { recursive: true });
      fs2.writeFileSync(flags.out, outText, "utf8");
      process.stdout.write(`Wrote ${flags.json ? "JSON" : "report"} \u2192 ${flags.out} (score ${result.score}/100 \xB7 ${result.total_findings} findings)
`);
    } else {
      process.stdout.write(outText);
    }
    return 0;
  } catch (error) {
    process.stderr.write(`error: ${error.message}
`);
    return 2;
  }
}
var isMain = (() => {
  try {
    const entry = process.argv[1] ? path3.resolve(process.argv[1]) : "";
    return entry.endsWith("crisp-designdrift.mjs") || entry.endsWith("cli.ts") || entry.endsWith("free-cli.mjs");
  } catch {
    return true;
  }
})();
if (isMain) {
  process.exitCode = runFreeCli(process.argv.slice(2), process.env);
}
export {
  helpText,
  runFreeCli
};
