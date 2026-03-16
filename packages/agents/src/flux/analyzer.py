from openai import OpenAI
from common.models import FluxItem
from config import OPENAI_API_KEY, MODEL_SMART, FLUX_DOLLAR_THRESHOLD, FLUX_PERCENT_THRESHOLD

_client = None


def get_client() -> OpenAI:
    global _client
    if _client is None:
        _client = OpenAI(api_key=OPENAI_API_KEY)
    return _client


def compute_variances(
    data: list[dict],
    dollar_threshold: float = FLUX_DOLLAR_THRESHOLD,
    pct_threshold: float = FLUX_PERCENT_THRESHOLD,
) -> list[FluxItem]:
    by_item: dict[str, dict] = {}
    for row in data:
        by_item.setdefault(row["line_item"], {})[row["period"]] = row

    periods = sorted({row["period"] for row in data})
    if len(periods) < 2:
        return []
    prior, current = periods[0], periods[1]

    items = []
    for line_item, period_data in by_item.items():
        if prior not in period_data or current not in period_data:
            continue
        prior_amt = period_data[prior]["amount"]
        current_amt = period_data[current]["amount"]
        section = period_data[current]["section"]

        var_dollar = current_amt - prior_amt
        var_pct = var_dollar / prior_amt if prior_amt != 0 else 0.0

        is_material = (
            abs(var_dollar) >= dollar_threshold
            and abs(var_pct) >= pct_threshold
        )

        items.append(FluxItem(
            line_item=line_item,
            section=section,
            current_period=current_amt,
            prior_period=prior_amt,
            variance_dollar=var_dollar,
            variance_percent=round(var_pct, 4),
            is_material=is_material,
        ))

    return sorted(items, key=lambda x: abs(x.variance_dollar), reverse=True)


def generate_narrative(item: FluxItem) -> str:
    client = get_client()
    direction = "increased" if item.variance_dollar > 0 else "decreased"
    response = client.chat.completions.create(
        model=MODEL_SMART,
        max_tokens=250,
        messages=[{"role": "user", "content": f"""You are writing the MD&A section of a 10-Q filing for a real estate technology company.
Write a 2-3 sentence narrative explaining this variance:

Line item: {item.line_item} ({item.section})
Prior period: ${item.prior_period:,.0f}
Current period: ${item.current_period:,.0f}
Variance: ${item.variance_dollar:,.0f} ({item.variance_percent:.1%}) — {direction}

Write in formal SEC filing style. Focus on likely business drivers. Do not speculate beyond what the data implies."""}],
    )
    return response.choices[0].message.content.strip()
