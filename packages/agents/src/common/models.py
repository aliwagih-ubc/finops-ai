from dataclasses import dataclass, field, asdict
from enum import Enum


class Severity(Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class ReviewStatus(Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    EDITED = "edited"


@dataclass
class AuditEntry:
    timestamp: str
    agent: str
    action: str
    input_summary: str
    output_summary: str
    confidence: float
    review_status: str = ReviewStatus.PENDING.value
    reviewed_by: str = ""

    def to_dict(self):
        return asdict(self)


@dataclass
class JournalEntry:
    date: str
    description: str
    debit_account: str
    debit_amount: float
    credit_account: str
    credit_amount: float
    memo: str
    confidence: float
    reasoning: str
    needs_review: bool
    source_transaction_id: str


@dataclass
class ReconMatch:
    source_a_id: str
    source_b_id: str
    match_type: str
    confidence: float
    amount_diff: float
    notes: str


@dataclass
class FluxItem:
    line_item: str
    section: str
    current_period: float
    prior_period: float
    variance_dollar: float
    variance_percent: float
    is_material: bool
    narrative: str = ""


@dataclass
class PolicyResult:
    answer: str
    sources: list = field(default_factory=list)
    draft_email: str = ""


@dataclass
class EmailTriage:
    classification: str
    confidence: float
    summary: str
    draft_response: str = ""
    policy_sources: list = field(default_factory=list)
