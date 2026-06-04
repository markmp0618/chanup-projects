from state import GraphState, UserProfile


def user_profile_parser(state: GraphState) -> GraphState:
    user_input = state.get("user_input", "")
    profile = UserProfile(
        major="물리학",
        academic_year="3학년",
        interests=["AI Agent", "AI 창업", "personalized AI"],
        skills=["AI 도구 기반 MVP 제작", "n8n", "Supabase", "Vercel"],
        goals=["DLI Lab 컨택", "GitHub 포트폴리오", "진로 우선순위 결정"],
        constraints=["깊은 CS 지식 부족", "리스크를 과도하게 지고 싶지 않음"],
        risk_preference="중간",
        money_goal="단기 수익보다 장기 기회와 학습 우선",
        work_style="빠르게 만들고 피드백으로 개선",
        uncertainty=["연구실 컨택, 인턴, 개인 제품 개발 중 우선순위"],
    )
    if not user_input:
        profile.uncertainty.append("입력이 비어 있음")
    return {"user_profile": profile}

