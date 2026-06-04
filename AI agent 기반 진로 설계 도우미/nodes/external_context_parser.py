from state import ExternalContext, GraphState


def external_context_parser(state: GraphState) -> GraphState:
    context = ExternalContext(
        economy=["AI 투자는 활발하지만 단순 데모보다 검증된 사용자 가치가 중요함"],
        ai_trends=["AI Agent, personalization, evaluation 역량의 중요성이 증가함"],
        job_market=["초기 AI 스타트업은 빠른 프로토타이핑과 제품 감각을 선호함"],
        startup_env=["학부생에게는 풀타임 창업보다 MVP 검증과 인턴 병행이 리스크가 낮음"],
        automation_risk=["기초 코딩만으로는 차별화가 약하고 평가 설계와 문제정의가 중요함"],
        promising_fields=["AI Agent", "Personalized AI", "AI for Science", "AI Evaluation"],
    )
    return {"external_context": context}

