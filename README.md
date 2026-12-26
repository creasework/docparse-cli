# docparse-cli

Zero-dependency Node.js CLI to batch-convert **PDF/image invoices and receipts** into deterministic **JSON**, **accounting CSV**, or **balanced 18-column French DGFiP FEC exports** via [DocParse](https://docparse.creasework.com) (Creasework).

No LLM hallucinations. Zero third-party AI API calls — processed on Creasework's dedicated server (**OVHcloud Canada**). Extracts vendor name, EU/FR VAT (`TVA` / `SIRET` / `SIREN`), invoice number, ISO dates, subtotal/tax/total, `IBAN`/`BIC`, PO number, and line items.

> **Not a developer? Try the [No-Code Batch PDF → Excel/FEC Workspace →](https://docparse.creasework.com/workspace)**  
> Drag & drop up to **5 invoices free** (or **25** with an API key) in your browser → export formula-safe **Excel CSV** (UTF-8 BOM) or **balanced 18-column DGFiP French FEC**.

## Quick Start

```bash
# 1. Mint a free API key (15 docs/mo, no signup)
node docparse.js free-key
export DOCPARSE_API_KEY="YOUR_KEY"

# 2. Parse a single PDF invoice to JSON
node docparse.js parse ./invoice.pdf

# 3. Batch-convert a folder of PDF/PNG/JPG invoices to 18-column French FEC
node docparse.js parse ./invoices/ --format fec --out fec-export.txt

# 4. Batch-convert to standard Accounting CSV
node docparse.js parse ./invoices/ --format csv --out accounting.csv

# 5. Parse a remote PDF URL
node docparse.js url https://example.com/invoice.pdf --format json
```

*(Or link globally with `npm link` to run `docparse ...` directly.)*

## Remote MCP Server (3 Tools, OAuth 2.1 + PKCE S256) & No-Code Workspace

- **Remote MCP:** `https://docparse.creasework.com/mcp` ([setup guide](https://docparse.creasework.com/mcp-server))
- **No-Code Batch PDF→FEC Workspace (no signup):** `https://docparse.creasework.com/workspace`
- **France 2026 Companion Pre-Validation (Factur-X / SIRET / IBAN):** `https://vatproof.creasework.com/france-2026-readiness` *(pre-validation tool — not a certified French PDP)*

## Pricing (EUR — `FOUNDING20` -20% × 3 mo Auto-Applied · Annual = 2 Months Free)

| Plan | Founding (`× 3 mo`) | Regular Monthly | Annual | Included / mo |
| :--- | ---: | ---: | ---: | :--- |
| **Free** | €0 | €0 | €0 | **15 docs** (no signup) |
| **Solo** | **€7.20/mo** | €9/mo | €90/yr | **120 docs** (JSON, CSV, 18-col FEC) |
| **Starter** | **€23.20/mo** | €29/mo | €290/yr | **500 docs** (JSON, CSV, 18-col FEC) |
| **Pro** | **€63.20/mo** | €79/mo | €790/yr | **2,500 docs** + batch/webhook workflows |
| **Agency** | **€159.20/mo** | €199/mo | €1,990/yr | **10,000 docs** |
| **Creasework Builder Pass** *(Recommended)* | **€23.20/mo** | €29/mo | €290/yr | **All 7 Creasework APIs & 83 MCP tools** (**7/7 instant keys**) |

- **DocParse Plans & Live Demo:** https://docparse.creasework.com/pricing?ref=github
- **Builder Pass (€23.20/mo, 7/7 instant) & All-Access Agency Pass (€159.20/mo):** https://creasework.com/pricing/

## Support & License

MIT © [Creasework](https://creasework.com) · [docparse.creasework.com](https://docparse.creasework.com) · `hello@creasework.com`
