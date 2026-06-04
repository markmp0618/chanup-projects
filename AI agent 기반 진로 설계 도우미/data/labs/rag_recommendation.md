# RAG for Recommendation

## Why RAG matters

RAG는 추천 이유가 모델 내부 기억에만 의존하지 않도록 외부 문서를 검색해 근거를 붙이는 방식이다. 진로 추천에서는 연구실 정보, 시장 동향, 직무 요구 역량, 학습 경로 문서가 검색 대상이 된다.

## Limitation

단순 RAG는 관련 문서를 잘 찾더라도 사용자 요인과 외부 요인의 상호작용을 자동으로 분리해서 설명하지 못할 수 있다. 따라서 본 프로젝트는 RAG 다음에 interaction_analyzer 노드를 둔다.

## Evidence note

doc_id: labs/rag_recommendation#why-rag-matters

