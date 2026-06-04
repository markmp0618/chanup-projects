from state import GraphState, Recommendation


def recommender(state: GraphState) -> GraphState:
    scores = sorted(state.get("scores", []), key=lambda item: item.weighted_score, reverse=True)
    top = scores[0].option_id if scores else "O1"
    second = scores[1].option_id if len(scores) > 1 else "O2"
    recommendation = Recommendation(
        top_option_id=top,
        second_option_id=second,
        defer_or_avoid=["지금 당장 풀타임 창업으로 모든 리스크를 지는 선택은 보류"],
        rationale=(
            "user_profile.major=물리학, external_context.ai_trends=AI Agent/evaluation 흐름, "
            "insight_id=I7, doc_id=trends/evaluation_trend#core-idea를 근거로 "
            "연구형 MVP 완성이 가장 강한 첫 신호다."
        ),
        today_action="README의 research question과 architecture 초안을 정리한다.",
        this_week_action="LangGraph stub 그래프와 Streamlit hello를 완성한다.",
        one_month_action="RAG, interaction analyzer, scorer까지 연결한 샘플 결과를 만든다.",
        three_month_action="DLI Lab 컨택 메일과 GitHub 포트폴리오를 정리한다.",
    )
    return {"recommendation": recommendation}

