from state import BaselineOutput, GraphState


def baseline_llm(state: GraphState) -> GraphState:
    output = BaselineOutput(
        mode="baseline_llm",
        recommendation="DLI Lab 컨택용 연구형 MVP를 먼저 완성하는 경로를 추천합니다.",
        rationale="현재 목표와 포트폴리오 목적에 가장 직접적으로 연결됩니다.",
        next_steps=["README 정리", "샘플 실행 결과 만들기", "컨택 메일 초안 작성"],
    )
    return {"baseline_llm_output": output}


def baseline_rag(state: GraphState) -> GraphState:
    output = BaselineOutput(
        mode="baseline_rag",
        recommendation="검색된 문서 기준으로 연구실 컨택과 하이브리드 경로를 우선 고려하세요.",
        rationale="RAG 문서가 DLI 컨택, hybrid path, AI evaluation의 중요성을 지지합니다.",
        next_steps=["관련 KB 문서 인용", "GitHub 포트폴리오 정리", "인턴 지원 후보 조사"],
    )
    return {"baseline_rag_output": output}

