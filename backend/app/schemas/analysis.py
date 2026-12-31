"""
Pydantic schemas for Gemini loan agreement risk analysis (Phase 3).

Strict structured output models ensure the LLM response is validated before
being stored or sent to the React frontend.
"""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field

RiskLevel = Literal["HIGH RISK", "MEDIUM RISK", "LOW RISK"]

NOT_SPECIFIED = "Not specified in the agreement"


class LoanDetailItem(BaseModel):
    value: str = Field(
        default=NOT_SPECIFIED,
        description=(
            "Exact detail extracted from the agreement, or exactly "
            "'Not specified in the agreement' if missing."
        ),
    )
    page_number: Optional[int] = Field(
        default=None,
        description="1-based page number where this detail appears, or null if not specified.",
    )
    evidence_quote: Optional[str] = Field(
        default=None,
        description="Short verbatim quote from the agreement supporting this value, or null.",
    )


class LoanDetails(BaseModel):
    lender_name: LoanDetailItem = Field(default_factory=LoanDetailItem)
    loan_amount: LoanDetailItem = Field(default_factory=LoanDetailItem)
    interest_rate: LoanDetailItem = Field(default_factory=LoanDetailItem)
    repayment_conditions: LoanDetailItem = Field(default_factory=LoanDetailItem)
    emi_details: LoanDetailItem = Field(default_factory=LoanDetailItem)
    late_payment_penalties: LoanDetailItem = Field(default_factory=LoanDetailItem)
    processing_fees: LoanDetailItem = Field(default_factory=LoanDetailItem)
    hidden_or_additional_charges: LoanDetailItem = Field(default_factory=LoanDetailItem)
    foreclosure_and_prepayment_conditions: LoanDetailItem = Field(default_factory=LoanDetailItem)
    default_conditions: LoanDetailItem = Field(default_factory=LoanDetailItem)
    bank_rights_and_borrower_obligations: LoanDetailItem = Field(default_factory=LoanDetailItem)


class RiskyClause(BaseModel):
    clause_category: str = Field(
        description=(
            "Category such as Interest Rate, Late Payment Penalties, Processing Fees, "
            "Hidden or Additional Charges, Foreclosure & Prepayment, Default Conditions, "
            "Repayment Conditions, EMI Details, Bank Rights, Borrower Obligations, or General Terms."
        )
    )
    original_clause_text: str = Field(
        description="Exact verbatim clause excerpt copied from the extracted PDF text."
    )
    page_number: int = Field(
        description="1-based page number from the '--- Page N ---' marker containing this clause."
    )
    risk_level: RiskLevel = Field(
        description="Must be exactly 'HIGH RISK', 'MEDIUM RISK', or 'LOW RISK'."
    )
    risk_reason: str = Field(
        description=(
            "Specific, factual explanation for why this clause carries that risk level. "
            "Do not classify as risky solely because of a large amount. "
            "Do not claim legal invalidity without reliable legal support."
        )
    )
    simple_english_explanation: str = Field(
        description="Clear, plain-English explanation understandable to a non-lawyer borrower."
    )
    possible_impact: str = Field(
        description="Concrete practical or financial impact this clause could have on the borrower."
    )
    suggested_question: str = Field(
        description="A specific, polite question the borrower should ask the lender before signing."
    )


class MissingOrUnclearItem(BaseModel):
    item: str = Field(
        description="Name of the missing or unclear term (e.g., Loan Amount, EMI Amount, Prepayment Fee)."
    )
    status: str = Field(
        description="Either 'Not specified in the agreement' or 'Unclear / Incomplete'."
    )
    why_it_matters: str = Field(
        description="Brief explanation of why this omission or ambiguity matters to the borrower."
    )
    suggested_question: str = Field(
        description="Specific question the borrower should ask the lender to clarify this."
    )


class ChunkAnalysisResult(BaseModel):
    """Structured output schema passed to Gemini for each document chunk."""

    chunk_summary: str = Field(
        description="Brief factual 2-3 sentence summary of the loan terms found in this section."
    )
    loan_details: LoanDetails = Field(default_factory=LoanDetails)
    clauses: List[RiskyClause] = Field(default_factory=list)
    missing_or_unclear: List[MissingOrUnclearItem] = Field(default_factory=list)


class AnalysisResponse(BaseModel):
    """Validated final response returned by POST /analyze/{document_id}."""

    document_id: str
    filename: str
    page_count: int
    model_used: str
    analyzed_at: str
    chunks_processed: int
    overall_risk_level: RiskLevel
    overall_risk_summary: str
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int
    total_clauses: int
    loan_details: LoanDetails
    clauses: List[RiskyClause]
    missing_or_unclear: List[MissingOrUnclearItem]
    disclaimer: str = (
        "This AI-generated summary is for educational understanding only and is not legal or "
        "financial advice. Always verify terms against the original signed agreement and consult "
        "a qualified advisor if needed."
    )
