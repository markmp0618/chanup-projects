from typing import Literal, Optional, TypedDict

from pydantic import BaseModel, Field


Bucket = Literal["Low", "Medium", "High"]
Mode = Literal["baseline_llm", "baseline_rag", "full_graph"]


class UserProfile(BaseModel):
    major: str = "unknown"
    academic_year: str = "unknown"
    interests: list[str] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    goals: list[str] = Field(default_factory=list)
    constraints: list[str] = Field(default_factory=list)
    risk_preference: str = "unknown"
    money_goal: str = "unknown"
    work_style: str = "unknown"
    uncertainty: list[str] = Field(default_factory=list)


class ExternalContext(BaseModel):
    economy: list[str] = Field(default_factory=list)
    ai_trends: list[str] = Field(default_factory=list)
    job_market: list[str] = Field(default_factory=list)
    startup_env: list[str] = Field(default_factory=list)
    automation_risk: list[str] = Field(default_factory=list)
    promising_fields: list[str] = Field(default_factory=list)


class RetrievedDoc(BaseModel):
    doc_id: str
    source: str
    title: str
    chunk: str
    score: float = 0.0
    category: str = "unknown"


class Insight(BaseModel):
    id: str
    factors: dict[str, list[str]] = Field(default_factory=dict)
    direction: str
    implication: str
    actionable_signal: str
    evidence_doc_ids: list[str] = Field(default_factory=list)
    confidence: float = 0.0


class CareerOption(BaseModel):
    option_id: str
    title: str
    category: str
    description: str
    first_30_days: list[str] = Field(default_factory=list)
    main_risk: str = ""
    evidence_doc_ids: list[str] = Field(default_factory=list)
    related_insight_ids: list[str] = Field(default_factory=list)


class CriterionScore(BaseModel):
    bucket: Bucket
    rationale: str


class OptionScore(BaseModel):
    option_id: str
    buckets: dict[str, CriterionScore]
    weighted_score: float


class Recommendation(BaseModel):
    top_option_id: str
    second_option_id: str
    defer_or_avoid: list[str] = Field(default_factory=list)
    rationale: str
    today_action: str
    this_week_action: str
    one_month_action: str
    three_month_action: str


class DecisionBoundary(BaseModel):
    field: str
    current_value: str
    flip_value: str
    new_top_option_id: str
    explanation: str


class ChecklistItem(BaseModel):
    name: str
    passed: bool
    evidence: str


class ChecklistEvaluation(BaseModel):
    items: list[ChecklistItem]
    failed_count: int
    should_refine: bool


class BaselineOutput(BaseModel):
    mode: Literal["baseline_llm", "baseline_rag"]
    recommendation: str
    rationale: str
    next_steps: list[str] = Field(default_factory=list)


class GraphState(TypedDict, total=False):
    user_input: str
    mode: Mode
    weights: dict[str, float]
    refinement_count: int
    retry_query_count: int
    user_profile: UserProfile
    external_context: ExternalContext
    search_queries: list[str]
    retrieved_docs: list[RetrievedDoc]
    interaction_insights: list[Insight]
    options: list[CareerOption]
    scores: list[OptionScore]
    recommendation: Recommendation
    decision_boundary: DecisionBoundary
    evaluation: ChecklistEvaluation
    baseline_llm_output: Optional[BaselineOutput]
    baseline_rag_output: Optional[BaselineOutput]
    trace_id: str
    errors: list[str]

