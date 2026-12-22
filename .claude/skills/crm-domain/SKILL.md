---
name: crm-domain
description: Data model, pipeline rules, automation, consent and integrations for CRM systems, plus how to choose between Twenty, Frappe CRM, Odoo CRM, HubSpot, Salesforce and custom code. Use for any CRM, sales, support or marketing automation feature.
---

# CRM domain

## Buy, extend or build

| Option | Fits | Watch |
|---|---|---|
| HubSpot, Zoho, Pipedrive, Salesforce | Fast start, many ready integrations | Cost per user, limits per plan, export options |
| Twenty | Open source, custom objects and apps defined in code | Mostly AGPL with some commercial files (verify). PostgreSQL and Redis. |
| Frappe CRM | Simple sales pipeline, ERPNext users | Lighter on complex enterprise needs. Verify licence. |
| Odoo CRM | The firm already runs Odoo | Tied to Odoo |
| Custom | The sales process itself is the product | Email sync, calling and deduplication are bigger than they look |

For Twenty app work, read the current official skills in the `twentyhq/twenty` repository under `packages/twenty-agent-skills`, plus the official documentation.

## Data model

- **Company, Contact, Lead, Deal, Activity, Product, Quote, Ticket, Campaign, User, Team**
- A person can belong to several companies over time. Use a link table with role and dates.
- Keep Lead apart from Contact until qualified, or use one Contact with a lifecycle stage. Choose one model and write it down.
- A deal stage change is an event. Store from, to, when and who. Reports on speed and conversion need this history.
- Custom fields need types, validation and permissions. Avoid one table of loose key and value rows for core data.

## Pipeline rules

- Each stage has an entry condition that can be checked, not a feeling.
- Require a reason for lost deals from a short list.
- Forecast = value times stage probability. Show the raw total too.
- Assignment rules: round robin, territory or load. Always define a fallback owner.
- Every open deal has a next activity and date.

## Data quality

Normalise email and phone (E.164) on entry. Detect duplicates before saving. A merge keeps history and can be undone. Log every import with a way to roll it back.

## Automation

Each rule has a trigger, conditions, actions, an owner, a log and a stop switch. Prevent loops and double sends with idempotency keys. Test on a small group first.

## Consent and privacy

- Store consent per channel and purpose with source, time and wording.
- Respect unsubscribe at once, across all tools. Marketing email needs SPF, DKIM, DMARC and one-click unsubscribe.
- Support export and erasure of a person's data. Set retention times.
- Rules differ by country, for example GDPR, India's DPDP Act and CAN-SPAM. Have a professional confirm.
- Do not scrape or buy contact lists.

## Access

Roles by team and record owner, limits on export, and field-level limits for sensitive data. Test that one salesperson cannot open another team's record through the API.

## Integrations

Email and calendar, telephony and WhatsApp through official APIs, web forms, billing or ERP, support desk. Decide one source of truth per field. Handle sync conflicts, rate limits and retries.

## Measures

Lead response time, conversion per stage, sales cycle length, win rate, pipeline coverage, first reply and resolution time, churn. Define each formula once.
