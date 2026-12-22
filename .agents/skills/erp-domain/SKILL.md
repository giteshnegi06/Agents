---
name: erp-domain
description: Business rules, data flows and controls for ERP systems covering finance, inventory, purchasing, sales, manufacturing, HR and tax, plus how to choose between Odoo, ERPNext and custom code. Use for any ERP feature or integration.
---

# ERP domain

## Buy, extend or build

| Option | Fits | Watch |
|---|---|---|
| Odoo (20 current, September 2026) | Broad needs, many apps, large partner network | Community and Enterprise differ. Upgrades of custom modules cost money. Needs PostgreSQL. |
| ERPNext (16 current major) with Frappe | Open-source first, manufacturing, trading, services | Fewer partners in some regions. Uses MariaDB. |
| Microsoft Dynamics, SAP, NetSuite | Larger firms with audit and group reporting needs | Licence and rollout cost |
| Custom | One unusual core process | Do not rebuild general ledger, payroll or tax. Integrate them. |

Verify versions, editions, prices and local tax support at decision time. Extend through modules or custom apps. Never patch the platform's core.

## Core flows

- **Order to cash**: quotation, order, delivery, invoice, payment, reconciliation
- **Procure to pay**: request, order, receipt, supplier invoice, three-way match, payment
- **Plan to produce**: bill of materials, work order, material issue, output, scrap, cost
- **Record to report**: journals, period close, trial balance, statements
- **Hire to retire**: employee, contract, attendance, leave, payroll, exit

## Rules that must hold

- Every journal entry balances. Debits equal credits, in company currency too.
- Posted entries cannot be edited. Correct them with a reversal.
- Stock is a ledger of movements. Quantity on hand is calculated or reconciled from it, never typed in.
- Fix the costing method per item group (FIFO, moving average, standard). A change needs an accountant.
- Closed periods reject new postings.
- Document numbers follow local law. Some countries require no gaps.
- Keep the exchange rate used on each document. Define rounding per line or per document once.
- Units of measure convert with exact factors.
- Two people for risky steps: the person who creates a supplier should not approve its payment.
- Every change to money, stock, price or permission has an audit record: who, when, old value, new value.

## Tax and law

Tax, e-invoicing, payroll and record-keeping rules depend on the country and change often. Ask which countries apply. Research the official source, give its date, store rates with valid-from dates, and have a local accountant confirm. Never hard-code a rate.

## Rollout

Clean master data first. Load opening balances and match them to the old trial balance. Run a trial migration at least twice. Prefer phases over one big switch. Plan training and a cut-off date.

## Tests to require

Partial delivery, partial payment, return after invoice, back-dated entry, currency gain or loss, negative stock attempt, two people posting at once, period close, and rounding on many lines.
