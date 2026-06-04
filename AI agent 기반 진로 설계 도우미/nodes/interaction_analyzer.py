from state import GraphState, Insight


def interaction_analyzer(state: GraphState) -> GraphState:
    insights = [
        Insight(
            id="I1",
            factors={
                "user": ["interests: AI Agent"],
                "context": ["ai_trends: AI Agent 시장 성장"],
            },
            direction="positive-conditional",
            implication="AI Agent 관심은 시장 흐름과 맞지만 단순 wrapper는 차별화가 약해 평가 설계가 필요함.",
            actionable_signal="LangGraph trace와 evaluator를 포트폴리오 전면에 배치",
            evidence_doc_ids=["market/ai_agent_market#trend"],
            confidence=0.78,
        ),
        Insight(
            id="I2",
            factors={
                "user": ["major: 물리학"],
                "context": ["promising_fields: AI for Science"],
            },
            direction="differentiating",
            implication="물리학 배경은 일반 AI 앱 제작자와 다른 연구형 포지셔닝을 만들 수 있음.",
            actionable_signal="physics-trained reasoning과 personalized AI를 연결해 설명",
            evidence_doc_ids=["careers/ai_for_science#role-summary"],
            confidence=0.74,
        ),
        Insight(
            id="I4",
            factors={
                "user": ["risk_preference: 중간"],
                "context": ["startup_env: 풀타임 창업 변동성 높음"],
            },
            direction="negative-conditional",
            implication="즉시 풀타임 창업보다 연구실 컨택과 MVP 검증 병행이 더 안정적임.",
            actionable_signal="DLI 컨택용 MVP를 먼저 완성하고 작은 제품 실험을 병행",
            evidence_doc_ids=["paths/hybrid_startup_research#goal"],
            confidence=0.82,
        ),
        Insight(
            id="I7",
            factors={
                "user": ["goals: DLI Lab 컨택"],
                "context": ["automation_risk: 평가 설계가 중요"],
            },
            direction="resilience",
            implication="평가 가능한 의사결정 파이프라인은 자동화 시대에 방어력 있는 역량 신호가 됨.",
            actionable_signal="baseline comparison과 checklist evaluator를 README에 명시",
            evidence_doc_ids=["trends/evaluation_trend#core-idea"],
            confidence=0.8,
        ),
        Insight(
            id="I10",
            factors={
                "user": ["uncertainty: 연구와 창업 사이 선택"],
                "context": ["future_trend: personalization 중요성 증가"],
            },
            direction="option-value",
            implication="personalized career agent는 연구와 창업 양쪽에 신호를 남기는 선택지임.",
            actionable_signal="연구형 MVP를 제품화 가능한 데모로 설계",
            evidence_doc_ids=["trends/personalization_trend#core-idea"],
            confidence=0.76,
        ),
    ]
    return {"interaction_insights": insights}

