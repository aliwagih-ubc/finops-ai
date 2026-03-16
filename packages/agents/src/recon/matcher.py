from datetime import datetime
from common.models import ReconMatch
from config import RECON_AMOUNT_TOLERANCE, RECON_DATE_WINDOW_DAYS


def _gl_amount(g: dict) -> float:
    return abs(g.get("credit", 0) - g.get("debit", 0))


def exact_match(bank: list[dict], gl: list[dict]) -> list[ReconMatch]:
    matches = []
    gl_by_ref = {g["reference"]: g for g in gl if g.get("reference")}
    matched_gl = set()

    for b in bank:
        ref = b.get("reference", "")
        if ref and ref in gl_by_ref and ref not in matched_gl:
            g = gl_by_ref[ref]
            gl_amt = _gl_amount(g)
            bank_amt = abs(b["amount"])
            if abs(bank_amt - gl_amt) <= RECON_AMOUNT_TOLERANCE and b["date"] == g["date"]:
                matches.append(ReconMatch(
                    source_a_id=b["id"],
                    source_b_id=g["id"],
                    match_type="exact",
                    confidence=1.0,
                    amount_diff=0.0,
                    notes="Exact match on reference, amount, and date",
                ))
                matched_gl.add(ref)

    return matches


def fuzzy_match(
    bank: list[dict],
    gl: list[dict],
    date_window: int = RECON_DATE_WINDOW_DAYS,
    amount_tolerance: float = RECON_AMOUNT_TOLERANCE,
    already_matched_bank: set | None = None,
    already_matched_gl: set | None = None,
) -> list[ReconMatch]:
    matches = []
    matched_b = set(already_matched_bank or [])
    matched_g = set(already_matched_gl or [])

    for b in bank:
        if b["id"] in matched_b:
            continue
        b_date = datetime.fromisoformat(b["date"])
        b_amt = abs(b["amount"])

        best = None
        best_score = 0.0

        for g in gl:
            if g["id"] in matched_g:
                continue
            g_date = datetime.fromisoformat(g["date"])
            g_amt = _gl_amount(g)

            date_diff = abs((b_date - g_date).days)
            amt_diff = abs(b_amt - g_amt)
            amt_pct = amt_diff / max(b_amt, 1)

            if date_diff <= date_window and (amt_diff <= amount_tolerance or amt_pct < 0.01):
                score = 1.0 - (date_diff / (date_window + 1)) * 0.3 - min(amt_pct, 0.1) * 0.7
                if score > best_score:
                    best_score = score
                    best = (g, amt_diff, date_diff)

        if best:
            g, amt_diff, date_diff = best
            matches.append(ReconMatch(
                source_a_id=b["id"],
                source_b_id=g["id"],
                match_type="fuzzy",
                confidence=round(best_score, 3),
                amount_diff=round(amt_diff, 2),
                notes=f"Fuzzy: date diff {date_diff}d, amount diff ${amt_diff:.2f}",
            ))
            matched_b.add(b["id"])
            matched_g.add(g["id"])

    return matches


def reconcile(bank: list[dict], gl: list[dict]) -> list[ReconMatch]:
    exact = exact_match(bank, gl)
    matched_bank = {m.source_a_id for m in exact}
    matched_gl = {m.source_b_id for m in exact}

    remaining_bank = [b for b in bank if b["id"] not in matched_bank]
    remaining_gl = [g for g in gl if g["id"] not in matched_gl]
    fuzzy = fuzzy_match(remaining_bank, remaining_gl)
    matched_bank.update(m.source_a_id for m in fuzzy)
    matched_gl.update(m.source_b_id for m in fuzzy)

    unmatched = []
    for b in bank:
        if b["id"] not in matched_bank:
            unmatched.append(ReconMatch(
                source_a_id=b["id"], source_b_id="",
                match_type="unmatched_bank", confidence=0.0,
                amount_diff=abs(b["amount"]),
                notes=f"No GL match: {b.get('description', '')}",
            ))
    for g in gl:
        if g["id"] not in matched_gl:
            unmatched.append(ReconMatch(
                source_a_id="", source_b_id=g["id"],
                match_type="unmatched_gl", confidence=0.0,
                amount_diff=_gl_amount(g),
                notes=f"No bank match: {g.get('description', '')}",
            ))

    return exact + fuzzy + unmatched
