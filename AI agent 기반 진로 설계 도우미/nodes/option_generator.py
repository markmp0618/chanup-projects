from state import CareerOption, GraphState


def option_generator(state: GraphState) -> GraphState:
    options = [
        CareerOption(
            option_id="O1",
            title="DLI Lab 컨택용 LangGraph 연구형 MVP 완성",
            category="research",
            description="interaction reasoning이 드러나는 진로 의사결정 에이전트를 완성해 연구실 컨택 신호로 사용",
            first_30_days=["Phase 1-3 구현", "샘플 결과 저장", "README 연구 질문 정리"],
            main_risk="구현 범위가 커져 완성도가 낮아질 수 있음",
            evidence_doc_ids=["paths/dli_contact_path#goal"],
            related_insight_ids=["I2", "I7", "I10"],
        ),
        CareerOption(
            option_id="O2",
            title="AI 스타트업 인턴 지원",
            category="startup",
            description="빠른 MVP 제작 경험을 바탕으로 초기 AI 스타트업 인턴에 지원",
            first_30_days=["포트폴리오 정리", "지원할 팀 20곳 리스트업", "짧은 데모 영상 제작"],
            main_risk="기술 깊이가 부족하게 보일 수 있음",
            evidence_doc_ids=["paths/internship_path#goal"],
            related_insight_ids=["I1", "I4"],
        ),
        CareerOption(
            option_id="O3",
            title="연구실 컨택과 제품 실험 병행",
            category="hybrid",
            description="DLI 컨택용 MVP를 만들면서 작은 사용자 문제 기반 제품 실험도 진행",
            first_30_days=["연구형 MVP 완성", "사용자 5명 인터뷰", "작은 제품 가설 1개 검증"],
            main_risk="초점이 흐려질 수 있음",
            evidence_doc_ids=["paths/hybrid_startup_research#goal"],
            related_insight_ids=["I4", "I10"],
        ),
    ]
    return {"options": options, "refinement_count": state.get("refinement_count", 0)}

