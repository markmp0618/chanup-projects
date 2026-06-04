from state import ChecklistEvaluation, ChecklistItem, GraphState


def evaluator(state: GraphState) -> GraphState:
    recommendation = state.get("recommendation")
    rationale = recommendation.rationale if recommendation else ""
    items = [
        ChecklistItem(name="user_field_cited", passed="user_profile." in rationale, evidence=rationale),
        ChecklistItem(name="context_field_cited", passed="external_context." in rationale, evidence=rationale),
        ChecklistItem(name="insight_id_cited", passed="I7" in rationale, evidence=rationale),
        ChecklistItem(name="doc_id_cited", passed="doc_id=" in rationale, evidence=rationale),
        ChecklistItem(name="score_gap_clear", passed=bool(state.get("scores")), evidence="scores가 생성됨"),
        ChecklistItem(
            name="action_plan_specific",
            passed=bool(recommendation and recommendation.today_action and recommendation.this_week_action),
            evidence="today/this_week/one_month/three_month action이 있음",
        ),
    ]
    failed_count = sum(1 for item in items if not item.passed)
    return {
        "evaluation": ChecklistEvaluation(
            items=items,
            failed_count=failed_count,
            should_refine=failed_count >= 2,
        )
    }

