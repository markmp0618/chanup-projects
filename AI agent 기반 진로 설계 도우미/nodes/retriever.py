from state import GraphState, RetrievedDoc


def retriever(state: GraphState) -> GraphState:
    docs = [
        RetrievedDoc(
            doc_id="labs/dli_lab#research-focus",
            source="data/labs/dli_lab.md",
            title="DLI Lab Overview",
            chunk="DLI Lab 연결점은 personalized AI, user modeling, RAG, decision-making이다.",
            score=0.91,
            category="labs",
        ),
        RetrievedDoc(
            doc_id="paths/hybrid_startup_research#goal",
            source="data/paths/hybrid_startup_research.md",
            title="Hybrid Startup and Research",
            chunk="연구형 MVP와 작은 제품 실험을 병행하면 리스크를 낮추며 option value를 보존한다.",
            score=0.88,
            category="paths",
        ),
        RetrievedDoc(
            doc_id="trends/evaluation_trend#core-idea",
            source="data/trends/evaluation_trend.md",
            title="AI Evaluation",
            chunk="LLM 앱 개발에서 evaluation은 점점 중요한 역량이 되고 있다.",
            score=0.84,
            category="trends",
        ),
    ]
    return {"retrieved_docs": docs}

