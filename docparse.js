#!/usr/bin/env node
'use strict';
// Zero-dependency CLI for DocParse (Creasework — https://docparse.creasework.com).
// Batch-converts PDF/image invoices & receipts into deterministic JSON, accounting CSV, or 18-col French FEC.
// Hosted on OVHcloud Canada — zero third-party LLM calls.

const fs = require('fs');
const path = require('path');

const DEFAULT_BASE = 'https://docparse.creasework.com';
const SUPPORTED_EXTS = new Map([
  ['.pdf', 'application/pdf'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.txt', 'text/plain'],
  ['.eml', 'message/rfc822'],
]);
const MAX_FILES = 200;
const MAX_BYTES = 10 * 1024 * 1024;
const PRICING_URL = `${DEFAULT_BASE}/pricing?ref=github`;
const SUITE_PRICING_URL = 'https://creasework.com/pricing/';

function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function collectFiles(targetPath) {
  const st = fs.statSync(targetPath);
  if (st.isFile()) {
    const ext = path.extname(targetPath).toLowerCase();
    if (!SUPPORTED_EXTS.has(ext)) {
      throw new Error(`Unsupported file extension "${ext}". Supported: ${[...SUPPORTED_EXTS.keys()].join(', ')}`);
    }
    return [targetPath];
  }
  const out = [];
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (out.length >= MAX_FILES) return;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile() && SUPPORTED_EXTS.has(path.extname(ent.name).toLowerCase())) out.push(full);
    }
  };
  walk(targetPath);
  return out;
}

function getKey(flags) {
  return String(flags['api-key'] || process.env.DOCPARSE_API_KEY || '').trim();
}

function requireKey(flags) {
  const k = getKey(flags);
  if (!k) {
    console.error('Missing API key. Pass --api-key KEY or set DOCPARSE_API_KEY.');
    console.error('Free key (15 docs/mo, no signup): docparse free-key');
    console.error(`Solo €7.20/mo (120 docs, FOUNDING20): ${PRICING_URL}`);
    console.error(`Builder Pass €23.20/mo (all 7 APIs / 83 MCP tools, 7/7 instant): ${SUITE_PRICING_URL}`);
    process.exit(1);
  }
  return k;
}

function printHttpError(status, body, label) {
  let msg = body.slice(0, 240);
  try {
    const j = JSON.parse(body);
    if (j && (j.error || j.message)) msg = j.error || j.message;
  } catch {}
  console.error(`Error (${label}, HTTP ${status}): ${msg}`);
  if (status === 401 || status === 402 || status === 429) {
    console.error(`Upgrade (FOUNDING20 -20% × 3 mo): Solo €7.20/mo / Starter €23.20/mo ${PRICING_URL} | Builder Pass €23.20/mo (7/7 instant) ${SUITE_PRICING_URL}`);
  }
}

async function parseFile(base, apiKey, filePath, fmt) {
  const buf = fs.readFileSync(filePath);
  if (buf.length > MAX_BYTES) {
    throw new Error(`${path.basename(filePath)} exceeds 10 MB limit (${buf.length} bytes).`);
  }
  const ext = path.extname(filePath).toLowerCase();
  const contentType = SUPPORTED_EXTS.get(ext) || 'application/octet-stream';
  const res = await fetch(`${base}/v1/parse?format=${encodeURIComponent(fmt)}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': contentType,
      'X-Filename': path.basename(filePath),
    },
    body: buf,
    signal: AbortSignal.timeout(45000),
  });
  const text = await res.text();
  if (!res.ok) {
    printHttpError(res.status, text, path.basename(filePath));
    return null;
  }
  return fmt === 'json' ? JSON.parse(text) : text;
}

function mergeTabular(chunks) {
  if (!chunks.length) return '';
  const lines = [];
  chunks.forEach((chunk, idx) => {
    const rows = String(chunk).replace(/\r\n/g, '\n').trimEnd().split('\n').filter(Boolean);
    if (!rows.length) return;
    if (idx === 0) lines.push(...rows);
    else lines.push(...rows.slice(1));
  });
  return lines.join('\n') + '\n';
}

function usage() {
  console.log(`docparse-cli — Deterministic Invoice & Receipt Extractor (JSON / CSV / 18-col FEC, Creasework)

Usage:
  docparse free-key                                  Mint a free API key (15 docs/mo)
  docparse parse <file|dir> [--format json|csv|fec] [--out path] [--api-key KEY] [--base URL]
  docparse url <https://.../invoice.pdf> [--format json|csv|fec] [--out path]
  docparse account                                   Check remaining quota & plan

Env:
  DOCPARSE_API_KEY   Your DocParse API key
  DOCPARSE_BASE_URL  Override API base URL (default ${DEFAULT_BASE})

Plans (FOUNDING20 -20% × 3 mo auto-applied; 2 mo free annual):
  Solo    €7.20/mo  (reg. €9,  120 docs/mo)                   ${PRICING_URL}
  Starter €23.20/mo (reg. €29, 500 docs/mo)                   ${PRICING_URL}
  Pro     €63.20/mo (reg. €79, 2,500 docs/mo)                 ${PRICING_URL}
  Builder €23.20/mo (all 7 APIs / 83 MCP tools, 7/7 instant)  ${SUITE_PRICING_URL}`);
}

async function main() {
  const { pos, flags } = parseArgs(process.argv.slice(2));
  const cmd = pos[0];
  const base = String(flags.base || process.env.DOCPARSE_BASE_URL || DEFAULT_BASE).replace(/\/+$/, '');
  const fmt = String(flags.format || 'json').toLowerCase();
  if (!['json', 'csv', 'fec'].includes(fmt)) {
    throw new Error(`Invalid --format "${fmt}". Use json, csv, or fec.`);
  }

  if (!cmd || cmd === 'help' || flags.help || flags.h) {
    usage();
    return;
  }

  if (cmd === 'free-key') {
    const res = await fetch(`${base}/v1/keys/free`, { method: 'POST', signal: AbortSignal.timeout(15000) });
    const text = await res.text();
    if (!res.ok) { printHttpError(res.status, text, 'free-key'); process.exit(1); }
    const data = JSON.parse(text);
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  if (cmd === 'account') {
    const apiKey = requireKey(flags);
    const res = await fetch(`${base}/v1/account`, {
      headers: { 'Authorization': `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    if (!res.ok) { printHttpError(res.status, text, 'account'); process.exit(1); }
    console.log(text);
    return;
  }

  if (cmd === 'url') {
    const targetUrl = pos[1];
    if (!targetUrl) { console.error('Usage: docparse url <https://.../invoice.pdf>'); process.exit(1); }
    const apiKey = requireKey(flags);
    const res = await fetch(`${base}/v1/parse/url?format=${encodeURIComponent(fmt)}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: targetUrl, format: fmt }),
      signal: AbortSignal.timeout(45000),
    });
    const text = await res.text();
    if (!res.ok) { printHttpError(res.status, text, targetUrl); process.exit(1); }
    if (flags.out) {
      fs.writeFileSync(flags.out, text, 'utf8');
      console.error(`Wrote ${flags.out}`);
    } else {
      process.stdout.write(text.endsWith('\n') ? text : text + '\n');
    }
    return;
  }

  if (cmd === 'parse') {
    const target = pos[1];
    if (!target) { console.error('Usage: docparse parse <file|dir> [--format json|csv|fec] [--out path]'); process.exit(1); }
    const apiKey = requireKey(flags);
    const files = collectFiles(target);
    if (!files.length) { console.error(`No supported invoice/receipt files found in ${target}`); process.exit(1); }

    const results = [];
    let failed = 0;
    for (const f of files) {
      console.error(`Parsing ${path.basename(f)} ...`);
      const out = await parseFile(base, apiKey, f, fmt);
      if (out === null) { failed++; continue; }
      results.push(fmt === 'json' ? { file: path.basename(f), ...out } : out);
    }

    if (!results.length) { process.exit(1); }
    const output = fmt === 'json'
      ? JSON.stringify(files.length === 1 && !fs.statSync(target).isDirectory() ? results[0] : results, null, 2) + '\n'
      : mergeTabular(results);

    if (flags.out) {
      fs.writeFileSync(flags.out, output, 'utf8');
      console.error(`Wrote ${results.length} parsed document(s) to ${flags.out}${failed ? ` (${failed} failed)` : ''}.`);
    } else {
      process.stdout.write(output);
    }
    if (failed) process.exitCode = 1;
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  usage();
  process.exit(1);
}

main().catch(err => {
  console.error(`Fatal: ${err && err.message ? err.message : String(err)}`);
  process.exit(1);
});
