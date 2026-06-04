from state import DecisionBoundary, GraphState


def decision_boundary(state: GraphState) -> GraphState:
    recommendation = state.get("recommendation")
    new_top = recommendation.second_option_id if recommendation else "O2"
    boundary = DecisionBoundary(
        field="risk_preference",
        current_value="중간",
        flip_value="높음",
        new_top_option_id=new_top,
        explanation="리스크 허용도가 높아지면 연구형 MVP 단독보다 AI 스타트업 인턴 또는 병행 경로의 우선순위가 올라갈 수 있음.",
    )
    return {"decision_boundary": boundary}

