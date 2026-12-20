# docparse-cli

Zero-dependency Node.js CLI to batch-convert **PDF/image invoices and receipts** into deterministic **JSON**, **accounting CSV**, or **French FEC-ready exports** via [DocParse](https://docparse.creasework.com) (Creasework).

No LLM hallucinations. Zero third-party AI API calls — processed on Creasework's own server (OVHcloud Canada). Extracts vendor name, EU/FR VAT (`TVA` / `SIRET` / `SIREN`), invoice number, ISO dates, subtotal/tax/total, `IBAN`/`BIC`, PO number, and line items.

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

| Plan | Monthly | Annual | Included / mo |
| :--- | ---: | ---: | ---: |
| **Free** | €0 | €0 | **15 docs** (no signup) |
| **Starter** | **€29/mo** | €290/yr | **500 docs** (JSON, CSV, French FEC) |
| **Pro** *(Most Popular)* | **€79/mo** | €790/yr | **2,500 docs** + batch/webhook workflows |
| **Agency** | **€199/mo** | €1,990/yr | **10,000 docs** |

**1-Click Subscribe (mints API key automatically):** [Starter €29/mo](https://docparse.creasework.com/buy/instant?pack=starter_monthly&ref=github) · [**Pro €79/mo**](https://docparse.creasework.com/buy/instant?pack=pro_monthly&ref=github) · [Agency €199/mo](https://docparse.creasework.com/buy/instant?pack=agency_monthly&ref=github) · [All plans & live demo](https://docparse.creasework.com/pricing)

## Support & License

MIT © [Creasework](https://creasework.com) · [docparse.creasework.com](https://docparse.creasework.com) · `hello@creasework.com`
