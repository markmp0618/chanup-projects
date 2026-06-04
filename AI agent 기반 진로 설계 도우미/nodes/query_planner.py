from state import GraphState


def query_planner(state: GraphState) -> GraphState:
    queries = [
        "DLI Lab personalized AI decision making RAG",
        "물리학 전공 AI Agent 진로 차별화",
        "AI 스타트업 인턴 MVP 포트폴리오",
        "AI Agent market evaluation automation risk",
        "연구실 컨택 GitHub 포트폴리오 LangGraph",
        "AI for Science personalized AI 학부생 경로",
    ]
    return {
        "search_queries": queries,
        "retry_query_count": state.get("retry_query_count", 0),
    }

