# Data Source Maturity Assessment Framework

**Owner:** Data Office
**Version:** 1.0
**Last updated:** 2026-07-10

---

## 1. Purpose

The Data Office produces reports that depend on data collected from many different sources. The reliability of those reports can never exceed the reliability of the sources behind them. This framework provides a consistent, repeatable way to:

- Assess every data source against a common set of criteria.
- Assign each source a maturity category: **Mature**, **Medium Maturity**, or **Less Mature**.
- Communicate to report consumers how much confidence they can place in data from each source.
- Prioritize improvement efforts and track progress over time.

## 2. Scope

The framework applies to **any source that feeds a Data Office report**, including:

- Internal operational systems (ERP, HR, finance, CRM, etc.)
- External/partner data feeds (APIs, file exchanges, portals)
- Manually collected data (spreadsheets, surveys, email submissions)
- Open/public data sets

A "data source" is assessed at the level at which it is delivered and governed — typically one system, feed, or dataset per assessment.

## 3. Maturity Categories

| Category | Meaning | Typical use in reporting |
|---|---|---|
| **Mature** | Governed, documented, high-quality, delivered reliably and on time through automated channels. | Can be used in official/statutory reports with standard controls. |
| **Medium Maturity** | Usable and generally reliable, but with notable gaps (e.g., partial documentation, manual delivery, occasional quality issues). | Can be used in reports with documented caveats and additional validation checks. |
| **Less Mature** | Significant gaps in ownership, quality, timeliness, or delivery. High manual effort or high risk of error. | Use only when no alternative exists; findings must be flagged as low-confidence, and an improvement plan is required. |

## 4. Assessment Dimensions

Each source is scored on **eight dimensions**. Each dimension is scored **1 to 5** using the level descriptions below.

### Dimension summary and weights

| # | Dimension | What it measures | Weight |
|---|---|---|---|
| D1 | Governance & Ownership | Is there a named owner and steward accountable for the source? | 15% |
| D2 | Data Quality | Accuracy, completeness, consistency, and validity of the data. | 20% |
| D3 | Timeliness & Freshness | Is data delivered on schedule and current enough for reporting needs? | 15% |
| D4 | Delivery & Integration | How the data reaches the Data Office (manual vs. automated). | 10% |
| D5 | Documentation & Metadata | Data dictionary, definitions, business rules, known limitations. | 10% |
| D6 | Reliability & Continuity | Stability of the feed, SLAs, history of outages or breaking changes. | 10% |
| D7 | Security & Compliance | Classification, access control, privacy and regulatory compliance. | 10% |
| D8 | Lineage & Auditability | Can values in reports be traced back to their origin? | 10% |

Weights can be tuned by the Data Office, but must sum to 100% and be applied consistently across all sources in the same assessment cycle.

### D1 — Governance & Ownership

| Score | Level description |
|---|---|
| 1 | No identifiable owner; nobody answers questions about the data. |
| 2 | Informal contact person only; no accountability for quality. |
| 3 | Named owner exists but role and responsibilities are not formalized. |
| 4 | Formal owner and data steward assigned with defined responsibilities. |
| 5 | Formal ownership, stewardship, and an operating governance process (issue escalation, change approval, periodic review). |

### D2 — Data Quality

| Score | Level description |
|---|---|
| 1 | Frequent, material errors; data regularly contradicts other sources. |
| 2 | Quality is unknown — no checks performed; issues discovered only when reports are challenged. |
| 3 | Basic checks performed manually; known issues exist but are manageable and documented. |
| 4 | Systematic quality checks (completeness, validity, consistency) with measured results meeting agreed thresholds. |
| 5 | Automated quality monitoring with defined KPIs, alerting, root-cause resolution, and a track record of meeting targets. |

### D3 — Timeliness & Freshness

| Score | Level description |
|---|---|
| 1 | Delivery is unpredictable; data often arrives too late to be used. |
| 2 | Data usually arrives, but delays are common and require chasing. |
| 3 | Delivery mostly on schedule; freshness is adequate for the report but with little margin. |
| 4 | Agreed delivery schedule that is consistently met; freshness matches reporting requirements. |
| 5 | Guaranteed schedule (SLA) with monitoring; freshness exceeds requirements (e.g., near-real-time where daily is needed). |

### D4 — Delivery & Integration

| Score | Level description |
|---|---|
| 1 | Ad-hoc manual collection (email attachments, retyping from documents). |
| 2 | Manual file uploads/downloads on a routine basis; format varies. |
| 3 | Standardized files exchanged through an agreed channel and fixed format/template. |
| 4 | Automated transfer (API, database link, managed file transfer) with a stable schema. |
| 5 | Fully automated pipeline with schema/contract validation, failure alerting, and versioned change management. |

### D5 — Documentation & Metadata

| Score | Level description |
|---|---|
| 1 | No documentation; meaning of fields is tribal knowledge. |
| 2 | Fragmented notes; definitions ambiguous or out of date. |
| 3 | Core fields documented (data dictionary exists) but coverage is partial. |
| 4 | Complete, current data dictionary including business definitions, units, refresh rules, and known limitations. |
| 5 | Documentation maintained in a catalog/metadata tool, versioned, reviewed on a schedule, and linked to reports that consume the source. |

### D6 — Reliability & Continuity

| Score | Level description |
|---|---|
| 1 | Feed breaks frequently; unannounced structural changes are common. |
| 2 | Occasional breaks or format changes with no advance notice. |
| 3 | Generally stable; changes are usually communicated, though informally. |
| 4 | Stable feed with formal change notification and reasonable notice periods. |
| 5 | SLA-backed availability, formal change management, and a continuity plan (backup route or fallback source). |

### D7 — Security & Compliance

| Score | Level description |
|---|---|
| 1 | No classification or access control; sensitive data may be exposed. |
| 2 | Ad-hoc controls; compliance status unknown. |
| 3 | Data classified and basic access controls applied; main regulatory requirements identified. |
| 4 | Access management, retention, and privacy requirements implemented and periodically reviewed. |
| 5 | Full compliance evidenced (audits/attestations), least-privilege access, and monitored usage. |

### D8 — Lineage & Auditability

| Score | Level description |
|---|---|
| 1 | Impossible to trace a reported figure back to its origin. |
| 2 | Tracing is possible only through manual reconstruction by specific individuals. |
| 3 | Lineage documented at dataset level (source → transformations → report). |
| 4 | Field-level lineage documented; transformations reproducible. |
| 5 | Automated lineage capture; any reported figure can be traced end-to-end on demand. |

## 5. Scoring and Categorization

### 5.1 Calculate the weighted score

For each source:

```
Weighted score (%) = Σ (dimension score × dimension weight) / 5 × 100
```

Example: if every dimension scores 3, the weighted score is 3/5 = **60%**.

### 5.2 Assign the category

| Weighted score | Category |
|---|---|
| **80% and above** | Mature |
| **50% – 79%** | Medium Maturity |
| **Below 50%** | Less Mature |

### 5.3 Gating rules (overrides)

Averages can hide critical weaknesses, so the following overrides apply after the score is calculated:

1. **Any dimension scored 1** → the source cannot be classified higher than **Medium Maturity**.
2. **D1 (Governance) or D2 (Data Quality) scored 2 or below** → the source cannot be classified higher than **Medium Maturity**.
3. **Two or more dimensions scored 1** → the source is classified **Less Mature** regardless of the weighted score.

Record both the raw weighted score and the final (post-gating) category on the scorecard.

## 6. Assessment Process

| Step | Activity | Responsible |
|---|---|---|
| 1 | Maintain the inventory of data sources used in reports (one row per source). | Data Office |
| 2 | Schedule the assessment; gather evidence (delivery logs, quality check results, documentation, incident history). | Assessor (Data Office analyst) |
| 3 | Score each dimension with the source owner/steward present where possible. Every score of 3 or below must include a written justification. | Assessor + Source owner |
| 4 | Apply weights and gating rules; assign the category. | Assessor |
| 5 | Review and approve the result. | Data Office manager |
| 6 | Publish the category in the source inventory and reflect it in report caveats. | Data Office |
| 7 | Agree an improvement plan for any source below Mature (owner, actions, target dimension scores, target date). | Source owner + Data Office |

**Evidence over opinion:** scores of 4 or 5 must be supported by evidence (e.g., quality metrics, SLA documents, catalog entries), not just the owner's assertion.

### Reassessment cadence

| Category | Reassess |
|---|---|
| Mature | Every 12 months, or upon a major change/incident. |
| Medium Maturity | Every 6 months. |
| Less Mature | Every 3 months, tied to the improvement plan milestones. |

## 7. Using the Category in Reports

- **Mature** sources: no special caveat required; standard validation applies.
- **Medium Maturity** sources: reports must note the limitation relevant to the reader (e.g., "figures from source X are subject to manual collection and may be revised").
- **Less Mature** sources: figures must be clearly flagged as low-confidence; the report should state the known limitation and whether an improvement plan is in progress. Where feasible, corroborate against a second source before publication.

## 8. Scorecard Template

A ready-to-use Excel workbook is provided at [`templates/data-source-maturity-framework.xlsx`](templates/data-source-maturity-framework.xlsx). It contains four sheets — Overview, Scorecard (per-source assessment with automatic score, gating, and category calculation), Source Inventory (all sources in one list with automatic categorization and next-reassessment dates), and Scoring Guide (the level descriptions from section 4). A plain CSV version of the scorecard is also available at [`templates/data-source-assessment-scorecard.csv`](templates/data-source-assessment-scorecard.csv).

One completed scorecard per source per assessment cycle. Store completed scorecards with the source inventory so trends are visible over time.

### Quick reference — worked example

| Dimension | Weight | Score (1–5) | Weighted points (score × weight) |
|---|---|---|---|
| D1 Governance & Ownership | 15% | 4 | 0.60 |
| D2 Data Quality | 20% | 4 | 0.80 |
| D3 Timeliness & Freshness | 15% | 3 | 0.45 |
| D4 Delivery & Integration | 10% | 5 | 0.50 |
| D5 Documentation & Metadata | 10% | 3 | 0.30 |
| D6 Reliability & Continuity | 10% | 4 | 0.40 |
| D7 Security & Compliance | 10% | 4 | 0.40 |
| D8 Lineage & Auditability | 10% | 2 | 0.20 |
| **Total** | 100% | — | **3.65 / 5 = 73%** |

Weighted score 73% → Medium Maturity band. No gating rule triggers (no score of 1; D1/D2 above 2), so the final category is **Medium Maturity**, with an improvement plan focused on lineage (D8) and documentation (D5).

## 9. Improvement Pathways (typical actions per category)

**Less Mature → Medium Maturity**
- Assign a named owner and steward (D1).
- Fix the delivery channel: replace ad-hoc collection with a fixed template and schedule (D3, D4).
- Create a minimum data dictionary for the fields used in reports (D5).
- Introduce basic completeness/validity checks on receipt (D2).

**Medium Maturity → Mature**
- Automate delivery and add schema validation (D4, D6).
- Define quality KPIs with thresholds and monitor them (D2).
- Formalize SLAs and change notification with the provider (D3, D6).
- Register the source in the data catalog with full metadata and lineage (D5, D8).
- Close any security/compliance review actions (D7).

## 10. Governance of the Framework

- The Data Office owns this framework, including weights, thresholds, and gating rules.
- Changes require Data Office manager approval and are versioned in this document.
- Category results are published internally so report producers and consumers share a single view of source reliability.
