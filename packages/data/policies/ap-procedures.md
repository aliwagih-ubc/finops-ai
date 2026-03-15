# Accounts Payable Procedures

**Policy Number:** FIN-002
**Effective Date:** January 1, 2025
**Owner:** Controller
**Last Reviewed:** Q4 2024

---

## 1. Purpose

This document establishes procedures for the processing, approval, and payment of vendor invoices. These procedures support accurate financial reporting, maintain strong internal controls, and ensure compliance with SOX Section 404.

---

## 2. Invoice Intake

### 2.1 Accepted Invoice Formats
- PDF invoices sent to ap@company.com
- EDI (Electronic Data Interchange) from approved high-volume vendors
- Vendor portal submissions via NetSuite supplier portal
- Physical invoices (scanned and uploaded within 2 business days)

### 2.2 Required Invoice Fields
All invoices must contain:
- Vendor name and address
- Invoice number (unique per vendor)
- Invoice date
- Payment due date
- Itemized description of goods or services
- Unit prices and quantities
- Subtotal, applicable taxes, and total amount
- Purchase Order (PO) number (required for all PO-backed purchases)
- Remittance information (bank account or check address)

Invoices missing required fields are returned to the vendor within **2 business days** with a request for correction.

---

## 3. Three-Way Match

All PO-backed invoices require a three-way match before payment:

1. **Purchase Order** — approved PO on file in NetSuite
2. **Receiving Report** — confirmation that goods/services were received
3. **Vendor Invoice** — invoice amounts match PO within tolerance

### 3.1 Matching Tolerances
| Variance Type | Acceptable Tolerance |
|--------------|---------------------|
| Amount variance | ±$50 or ±0.5%, whichever is less |
| Quantity variance | ±2% |
| Date variance (invoice vs. PO) | ±30 days |

Variances outside these tolerances require Controller approval before payment.

### 3.2 Non-PO Invoices
Invoices without a PO (e.g., utilities, professional services) require:
- Manager approval of the invoice
- Valid GL account coding
- Cost center assignment
- Confirmation that services were received

---

## 4. Approval Workflow

| Invoice Amount | Required Approver |
|---------------|------------------|
| Up to $10,000 | Cost center manager |
| $10,001 – $50,000 | Director or VP of the department |
| $50,001 – $250,000 | CFO |
| Over $250,000 | CFO + CEO |

All approvals are recorded in NetSuite with timestamp and approver ID. Approvals cannot be retroactive — invoices must be approved before payment is released.

---

## 5. Payment Terms

Standard payment terms by vendor category:

| Vendor Category | Payment Terms |
|----------------|--------------|
| Renovation contractors | Net 30 (from invoice date) |
| Title and escrow | Due at closing |
| Technology / SaaS | Net 30 |
| Professional services (legal, audit) | Net 45 |
| Utilities | Net 15 |
| New vendors (first 3 invoices) | Net 45 pending credit review |

Early payment discounts (e.g., 2/10 Net 30) should be taken when the discount exceeds the company's cost of capital. Contact Treasury for guidance.

### 5.1 Payment Hold
Payments may be placed on hold for:
- Invoice disputes (quantity, quality, amount)
- Vendor compliance issues (missing W-9, expired insurance certificate)
- Active vendor audit

---

## 6. Vendor Onboarding Requirements

New vendors must complete onboarding before any invoice can be processed:
- W-9 form (U.S. vendors) or W-8 form (international vendors)
- Certificate of Insurance (minimum $1M general liability for renovation vendors)
- ACH authorization form or check payment preference
- Vendor agreement or MSA signed by an authorized company signatory

Onboarding is managed by Procurement. AP will not process invoices from vendors without a complete profile in NetSuite.

---

## 7. Duplicate Invoice Controls

The AP system performs automatic duplicate detection based on:
- Vendor ID + Invoice Number (exact match)
- Vendor ID + Invoice Amount + Invoice Date (fuzzy match within 5 days)

Suspected duplicates are flagged for AP Specialist review before processing. Confirmed duplicates are rejected and the vendor is notified.

---

## 8. Month-End Cutoff

- Invoice cutoff for the current period: **last business day of the month at 5:00 PM PT**
- Invoices received after cutoff are accrued in the current period if goods/services were received before month-end
- Accrual threshold: all known invoices over **$10,000** must be accrued; below $10,000 is optional based on materiality
- Accruals are reversed in the first week of the following month upon receipt of the actual invoice

---

## 9. 1099 Reporting

AP is responsible for annual 1099 reporting for all U.S. vendors paid more than $600 in a calendar year for services (non-employees). W-9 collection is mandatory for all service vendors at onboarding. 1099s are filed by January 31 of the following year.

---

## 10. Questions

For invoice status inquiries, vendors should email ap@company.com or call the AP hotline. Response time is 1 business day.
