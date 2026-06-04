# Personalized Career Decision Agent — Project Memory

> 이 파일은 매 대화에 자동 로드된다. 의도적으로 짧게 유지. **상세 설계는 [plan.md](plan.md) 참조.**

## What this project is

연세대 DLI Lab 컨택용 연구형 LangGraph MVP. 사용자의 진로 고민에 대해 **개인 프로필 × 외부 환경 × 상호작용 추론 × RAG × 다기준 의사결정**을 한 그래프 안에서 보여주는 시스템. "진로 챗봇"이 아니라 *"interaction reasoning을 명시 노드로 외화한 의사결정 파이프라인"* 으로 포지셔닝.

**연구 가설:** 개인 요인과 외부 요인의 상호작용을 명시적 추론 단계로 분리하면 LLM 의사결정의 개인화·근거성·미래지향성이 개선된다. 이를 baseline (single LLM, simple RAG) vs full graph 비교로 검증.

## Confirmed tech stack

- **노드 추론**: Anthropic `claude-sonnet-4-6` (`langchain-anthropic`)
- **임베딩**: OpenAI `text-embedding-3-small` (`langchain-openai`)
- **그래프**: LangGraph + `langchain-core`
- **벡터 DB**: Chroma (`langchain-chroma`, `chromadb`)
- **UI**: Streamlit
- **검증**: pydantic, pytest
- 기타: `python-dotenv`, `tiktoken`

`.env`에 `ANTHROPIC_API_KEY` + `OPENAI_API_KEY` 둘 다 필요.

## High-level architecture (요약)

```
user_input + mode → [baseline_llm | baseline_rag | full_graph]

full_graph (9 nodes + 1 boundary node):
  user_profile_parser → external_context_parser → query_planner
    → retriever ──(empty? → query_planner, max 1회)
    → interaction_analyzer ★ (5~6 templates + free-form)
    → option_generator → scorer (L/M/H 버킷, 6 기준)
    → recommender → decision_boundary ★ → evaluator (체크리스트)
    ──(fail ≥ 2 → option_generator, max 1회)
```

- **★ Interaction Analyzer**: 핵심 차별 노드. `I1/I2/I4/I7/I10` + `I-extra` 인사이트 출력.
- **★ Decision Boundary**: "어떤 user 필드가 바뀌면 1순위가 뒤집히는가" 자동 출력.
- **Conditional edges 2개**: retriever 빈결과 재시도, evaluator 실패 시 refinement.
- **Baseline 분기**: 같은 입력을 3 모드로 돌려 비교 (★ 연구 서사 핵심).

## 절대 어기지 말아야 할 5가지 (Hard Rules)

1. **JSON 출력은 항상 Anthropic `tool_use` (bind_tools + Pydantic schema)** — `JsonOutputParser` 직접 파싱 금지.
2. **JSON 키는 영어, 값은 한국어** — 모든 프롬프트 끝에 명시. tool_use schema도 영어 키만.
3. **Scoring은 L/M/H 버킷 → 1/3/5 매핑** — LLM에게 직접 1~5 점수를 묻지 말 것 (precision theater).
4. **Conditional edge 회귀는 max 1회** (`refinement_count`, `retry_query_count` state 필드로 가드).
5. **Evaluator는 체크리스트형** (6 항목 pass/fail + evidence). 1~5 자가 점수 금지 (sycophancy).

## Project structure

```
plan.md                     # 풀 설계 문서
CLAUDE.md                   # 이 파일
.env / .env.example
requirements.txt
config.py                   # 모델 ID, 경로 상수, 단일 ChatAnthropic 인스턴스
state.py                    # GraphState TypedDict + Pydantic models
graph.py                    # 노드 등록 + edge 정의 + compile
app.py                      # Streamlit 진입점 (6 tabs)
nodes/
  user_profile_parser.py
  external_context_parser.py
  query_planner.py
  retriever.py
  interaction_analyzer.py   # ★
  option_generator.py
  scorer.py
  recommender.py
  decision_boundary.py      # ★ 새 노드
  evaluator.py              # 체크리스트형
  baseline.py               # baseline_llm + baseline_rag (그래프 외부)
rag/
  ingest.py                 # data/** → Chroma persist (one-shot)
  vector_store.py           # Chroma client 싱글턴
  retriever.py              # 쿼리 → top-k chunk
prompts/                    # 코드와 분리된 프롬프트 템플릿 10개 (.md)
data/{labs,careers,paths,skills,market,trends}/*.md   # 직접 작성한 KB
outputs/<trace_id>/         # 노드별 JSON dump (캐시 + 재현)
tests/test_{graph,nodes}.py
README.md
.gitignore
```

## Build order (Phase별)

- **Phase 0 (Day 1~2)**: 폴더 + KB 마크다운 ~20개 + 프롬프트 초안 + 샘플 입력 2~3개
- **Phase 1 (Day 3~4)**: GraphState/Pydantic + 9 노드 echo stub + Streamlit hello
- **Phase 2 (Day 5~6)**: `rag/ingest.py` + Chroma persist + retriever 진짜 구현
- **Phase 3 (Day 7~13)**: 노드 9개 + decision_boundary 순차 구현, conditional edge 2개 연결
- **Phase 3.5 (Day 14)**: `baseline_llm` + `baseline_rag` + `compare_modes()`
- **Phase 4 (Day 15~17)**: Streamlit 6 탭, 6 슬라이더, 다운로드 버튼
- **Phase 5 (Day 18~21)**: 샘플 실행·튜닝·README·DLI 컨택 메일

권장 3주 버전으로 시작, Day 14에 점검 후 늦으면 자동 축소 (KB ~15개, 2 모드, 1 conditional edge, 4 탭).

## Implementation gotchas (자주 막히는 지점)

- **LangGraph 노드는 부분 dict를 return** (`return state` 아님): `return {"user_profile": ...}`.
- **Chroma 임베딩 차원 불일치** 방지: embedding model을 `config.py` 한 곳에서만 정의해 ingest/query가 동일 인스턴스 import.
- **한글 markdown chunk 깨짐**: `RecursiveCharacterTextSplitter` separators에 `["\n\n","\n","。","、"," ",""]` 추가.
- **Streamlit 무한 재실행**: 무거운 호출은 `if st.button(...)` 안에만, 결과는 `st.session_state`.
- **API 비용 폭주**: `outputs/<trace_id>/<node>.json` 캐시 → 재실행 시 cache hit이면 LLM skip.
- **한국어 경로 (`창업/...`)**: Chroma persist가 비-ASCII 경로에서 종종 깨짐. 필요 시 `C:\dev\career-agent`로 이동.
- **JSON 키 한국어화 방지**: 프롬프트 끝에 *"키는 영어, 값은 한국어"* 명시 + schema 강제.

## Success criteria (체크리스트)

- 9개 노드 + decision_boundary + conditional edge가 모두 통과해 markdown 출력
- Recommendation rationale에 user 필드 + context 필드 + insight_id + doc_id 모두 인용 (정규식 검증)
- 1순위 vs 2순위 weighted_score 차이 ≥ 0.3
- 동일 입력 2회 실행 시 1·2순위 동일 (안정성)
- Baseline 모드와 full_graph 모드 추천이 다른 사례 ≥ 1개 (실험적 발견)
- Decision boundary가 실제 user 필드명을 인용

## User context

- 연세대 물리학과 3학년, AI 창업·AI Agent 관심.
- 코딩 경험: AI 도구 기반 바이브코딩 위주 (n8n, Supabase, Vercel, Cursor, Claude Code, Lovable).
- AIHub라는 AI 활용 플랫폼 6개월 제작 경험.
- 깊은 코딩보다는 "AI 도구로 빠르게 동작하는 것 만들기"에 익숙.
- 이 프로젝트는 **DLI Lab 컨택 + GitHub 포트폴리오** 용도.
- 한국어로 대화하되 코드·식별자는 영어 사용.
