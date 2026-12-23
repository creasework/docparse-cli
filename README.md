# docparse-cli

Zero-dependency Node.js CLI to batch-convert **PDF/image invoices and receipts** into deterministic **JSON**, **accounting CSV**, or **French FEC-ready exports** via [DocParse](https://docparse.creasework.com) (Creasework).

No LLM hallucinations. Zero third-party AI API calls — processed on Creasework's own server (OVHcloud Canada). Extracts vendor name, EU/FR VAT (`TVA` / `SIRET` / `SIREN`), invoice number, ISO dates, subtotal/tax/total, `IBAN`/`BIC`, PO number, and line items.


> **Not a developer? Try the [No-Code Batch PDF → Excel/FEC Workspace →](https://docparse.creasework.com/workspace)**  
> Drag & drop up to **5 invoices free** (or **25** with an API key) in your browser → export formula-safe **Excel CSV** (UTF-8 BOM) or **balanced 18-column DGFiP French FEC**.

## Quick Start

```bash
# 1. Mint a free API key (15 docs/mo, no signup)
node docparse.js free-key
export DOCPARSE_API_KEY="YOUR_KEY"

# 2. Parse a single PDF invoice to JSON
node docparse.js parse ./invoice.pdf

# 3. Batch-convert a folder of PDF/PNG/JPG invoices to French FEC
node docparse.js parse ./invoices/ --format fec --out fec-export.csv

# 4. Batch-convert to standard Accounting CSV
node docparse.js parse ./invoices/ --format csv --out accounting.csv

# 5. Parse a remote PDF URL
node docparse.js url https://example.com/invoice.pdf --format json
```

*(Or link globally with `npm link` to run `docparse ...` directly.)*

## Pricing (EUR — 2 Months Free on Annual)

| Plan | Monthly *(FOUNDING20 × 3 mo)* | Annual | Included / mo |
| :--- | ---: | ---: | ---: |
| **Free** | €0 | €0 | **15 docs** (no signup) |
| **Solo** | **€7.20/mo** *(reg. €9)* | €90/yr | **120 docs** (JSON, CSV, French FEC) |
| **Starter** | **€23.20/mo** *(reg. €29)* | €290/yr | **500 docs** (JSON, CSV, French FEC) |
| **Pro** *(Most Popular)* | **€63.20/mo** *(reg. €79)* | €790/yr | **2,500 docs** + batch/webhook workflows |
| **Agency** | **€159.20/mo** *(reg. €199)* | €1,990/yr | **10,000 docs** |

**Plans (20% off first 3 mo auto-applied via `FOUNDING20`):** [Solo €7.20/mo](https://docparse.creasework.com/pricing?ref=github) · [Starter €23.20/mo](https://docparse.creasework.com/pricing?ref=github) · [**Pro €63.20/mo**](https://docparse.creasework.com/pricing?ref=github) · [Agency €159.20/mo](https://docparse.creasework.com/pricing?ref=github) · [All plans & live demo](https://docparse.creasework.com/pricing)

## Support & License

MIT © [Creasework](https://creasework.com) · [docparse.creasework.com](https://docparse.creasework.com) · `hello@creasework.com`
