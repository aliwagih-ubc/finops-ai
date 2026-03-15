import json
from dataclasses import asdict
from anthropic import Anthropic
from common.models import ReconMatch
from config import ANTHROPIC_API_KEY, MODEL_FAST, RECON_AMOUNT_TOLERANCE

_client = None


def get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _client


def extract_invoice_data(invoice_text: str) -> dict:
    """Extract structured data from raw invoice text using Claude."""
    client = get_client()
    response = client.messages.create(
        model=MODEL_FAST,
        max_tokens=400,
        messages=[{"role": "user", "content": f"""Extract structured data from this invoice text.

INVOICE TEXT:
{invoice_text}

Respond with ONLY valid JSON:
{{
  "vendor": "<vendor name>",
  "invoice_number": "<invoice number>",
  "date": "<YYYY-MM-DD>",
  "po_number": "<PO number or empty string>",
  "subtotal": <number>,
  "tax": <number>,
  "total": <number>,
  "line_items": [{{"description": "...", "quantity": 1, "unit_price": 0.0, "total": 0.0}}]
}}"""}],
    )
    raw = response.content[0].text.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw)


def match_invoice_to_po(invoice: dict, pos: list[dict]) -> ReconMatch:
    """Match an invoice against purchase orders. Returns best match or unmatched."""
    po_number = invoice.get("po_number", "")
    inv_total = invoice.get("total_amount", 0)
    vendor = invoice.get("vendor", "")

    # Exact PO number match
    for po in pos:
        if po_number and po["po_number"] == po_number:
            amt_diff = abs(inv_total - po["total_amount"])
            within_tolerance = (
                amt_diff <= RECON_AMOUNT_TOLERANCE
                or amt_diff / max(inv_total, 1) <= 0.005  # 0.5%
            )
            match_type = "exact" if within_tolerance else "fuzzy"
            return ReconMatch(
                source_a_id=invoice["id"],
                source_b_id=po["id"],
                match_type=match_type,
                confidence=1.0 if within_tolerance else 0.7,
                amount_diff=round(amt_diff, 2),
                notes=f"PO match: {po_number}, amount diff ${amt_diff:.2f}",
            )

    # Fuzzy: same vendor + similar amount
    for po in pos:
        if po["vendor"].lower() == vendor.lower():
            amt_diff = abs(inv_total - po["total_amount"])
            if amt_diff / max(inv_total, 1) <= 0.05:  # within 5%
                return ReconMatch(
                    source_a_id=invoice["id"],
                    source_b_id=po["id"],
                    match_type="fuzzy",
                    confidence=0.6,
                    amount_diff=round(amt_diff, 2),
                    notes=f"Vendor match (no PO#): {vendor}, amount diff ${amt_diff:.2f}",
                )

    return ReconMatch(
        source_a_id=invoice["id"],
        source_b_id="",
        match_type="unmatched_invoice",
        confidence=0.0,
        amount_diff=inv_total,
        notes=f"No matching PO found for {vendor} ${inv_total:,.2f}",
    )
