# Personalized Career Decision Agent — MVP 설계 계획서

## Context

이 프로젝트는 연세대학교 DLI Lab 컨택용 연구형 포트폴리오 MVP다. 사용자는 물리학과 3학년이며 코딩 경험은 AI 도구 기반 바이브코딩 위주이지만, 처음부터 LangGraph로 구현한다는 강한 제약을 갖고 있다. 핵심 차별화는 "단순한 진로 챗봇"이 아니라 **개인 프로필 × 외부 환경 × 상호작용 추론(interaction reasoning) × RAG 근거 × 다기준 의사결정**을 한 그래프 안에서 보여주는 것이다. 2~3주 안에 로컬에서 동작하는 MVP를 만들고, 그 결과물을 교수님 컨택 메일과 GitHub 포트폴리오에 사용하는 것이 목표다.

작업 디렉토리(`C:\Users\markm\Desktop\창업\AI agent 기반 진로 설계 도우미`)는 현재 비어 있으므로 모든 산출물은 신규 작성된다.

---

## 1. 프로젝트 한 문단 재정의

**Personalized Career Decision Agent**는 사용자의 자연어 고민을 받아 개인 프로필(전공·관심사·역량·리스크 성향 등)과 외부 환경 프로필(경제·AI 트렌드·노동시장·자동화 위험 등)을 분리해서 구조화한 뒤, 두 프로필 사이의 **상호작용**을 명시적으로 추론하여 다기준 점수표와 실행 계획이 포함된 진로 추천을 생성하는 LangGraph 기반 의사결정 에이전트다. 본 프로젝트는 "추천을 잘 맞추는 시스템"을 목표로 하지 않으며, **"개인 요인과 외부 요인의 상호작용을 명시적 추론 단계로 분리하면 LLM 의사결정의 개인화·근거성·미래지향성이 개선된다"**는 가설을 검증하는 연구형 MVP다.

---

## 2. DLI Lab과의 연결성

DLI Lab의 핵심 키워드(personalized AI, user modeling, RAG, recommendation, decision-making, insight generation)와 본 프로젝트의 매핑:

| DLI 키워드 | 본 프로젝트 매핑 |
|---|---|
| Personalized AI | User Profile Parser Node로 명시적 user representation 구축 |
| User modeling | major/year/skills/risk_preference/money_goal 등 다차원 latent factor화 |
| RAG | Chroma 기반 markdown KB로 외부 환경/연구실/진로 근거 인용 |
| Recommendation | 다기준 weighted scoring + interaction-grounded rationale |
| Decision-making | 점수 합산이 아닌 interaction reasoning 기반 옵션 생성·선별 |
| Insight generation | Interaction Analyzer Node가 "왜 이 조합이 의미 있는가"를 명시 출력 |

컨택 메일에서 강조할 한 줄: *"단일 LLM 호출이나 vanilla RAG가 다루기 어려운 user × context interaction을 LangGraph의 명시적 노드로 외화(externalize)하여 추적 가능하고 평가 가능한 의사결정 파이프라인으로 만들었다."*

---

## 3. MVP 범위 정의

**포함 (Must)**
1. Streamlit 단일 페이지 입력/출력 UI
2. LangGraph 9개 노드 + **conditional edge ≥ 1개** (선형 그래프가 아닌 진짜 그래프)
3. Chroma + markdown 로컬 RAG (직접 작성한 KB)
4. User Profile Parser / External Context Parser
5. **Interaction Analyzer (5~6 템플릿)** — 핵심 차별 노드
6. Option Generator → Scorer (6 기준 / Low·Med·High 버킷) → Recommender → Evaluator (체크리스트형) 사슬
7. **Baseline 비교 모드** — 같은 입력을 (a) 단일 LLM 호출, (b) 단순 RAG, (c) 풀 그래프 3가지로 돌려 side-by-side 비교 (★ 연구 서사 강화)
8. **Decision Boundary 출력** — "어떤 user 필드가 바뀌면 1순위가 뒤집히는가" 한 줄 (★ DLI 어필 포인트)
9. 모든 중간 결과를 structured JSON으로 `outputs/`에 저장 + 최종 결과 markdown/table 렌더링
10. 샘플 입력 2~3개 + 그에 대한 baseline vs full-graph 비교 출력 저장
11. GitHub용 README (연구 가설/아키텍처/baseline 결과/한계)

**제외 (v2 이후)**
- 실시간 웹검색·경제 API·자동 크롤링
- 로그인·사용자 DB·FastAPI 백엔드·배포
- Multi-agent debate
- 자동 평가 벤치마크·정량적 A/B 테스트

**MVP 성공 기준 (모두 객관적·체크리스트 기반으로 변경)**
- 9개 노드 + conditional edge가 모두 통과해 markdown 결과를 낸다.
- Recommendation의 rationale에 user 필드 ≥1, context 필드 ≥1, interaction_insight ID ≥1, 검색 doc_id ≥1이 **인용된다 (정규식 검증)**.
- 1순위와 2순위의 weighted_score 차이 ≥ 0.3.
- 동일 입력 2회 실행 시 1·2순위 옵션 동일.
- **Baseline 모드와 풀 그래프 모드의 추천이 서로 다른 사례가 ≥ 1개 존재** (실험적 발견).
- Decision boundary가 비어있지 않고 실제로 user 필드를 인용한다.

---

## 4. 전체 LangGraph 아키텍처

```
              user_input + mode ∈ {baseline_llm, baseline_rag, full_graph}
                                    │
                          ┌─────────┴────────┐
                          ▼                  ▼
              ┌──────────────────┐    ┌──────────────────────┐
              │ baseline branch  │    │ full graph branch    │
              │ (1~2개 노드)      │    │  (9개 노드, ★)        │
              └──────────┬───────┘    └──────────┬───────────┘
                         │                       ▼
                         │            user_profile_parser
                         │                       ▼
                         │            external_context_parser
                         │                       ▼
                         │            query_planner
                         │                       ▼
                         │            retriever  ──┐
                         │                ▼        │ (★ conditional edge #1)
                         │         retrieved 비어있나? ─┘
                         │            yes → query_planner로 회귀 (max 1회)
                         │                       ▼
                         │            interaction_analyzer  ★
                         │                       ▼
                         │            option_generator
                         │                       ▼
                         │            scorer (6 기준 / L·M·H 버킷)
                         │                       ▼
                         │            recommender
                         │                       ▼
                         │            decision_boundary (★ 새 노드)
                         │                       ▼
                         │            evaluator (체크리스트)
                         │                       ▼ (★ conditional edge #2)
                         │            체크리스트 fail ≥ 2? ──┐
                         │            yes → option_generator로 회귀 │
                         │                       ▼ (max 1회)        │
                         └──────────┬────────────┘                   │
                                    ▼                                │
                              merge_results (UI에서 side-by-side)    │
                                    ▼                                │
                                  END                                │
                                                                     │
```

핵심 변경 (원본 대비):
- **두 종류의 conditional edge 추가** → LangGraph 선택의 정당성 확보
  1. `retriever`가 빈 결과면 `query_planner`로 1회 회귀 (쿼리 자동 재생성)
  2. `evaluator` 체크리스트 실패 ≥ 2개면 `option_generator`로 1회 회귀 (자동 refinement)
- **Baseline 분기**가 같은 그래프 내에 있어 동일한 입력으로 3가지 모드 비교 가능
- **decision_boundary**는 recommender와 evaluator 사이의 가벼운 노드 (LLM 1회 호출, "1위와 2위 사이에서 가장 민감한 user 필드 1개 + flip 시나리오")
- 모든 노드는 동일한 `GraphState`를 읽고 자기 영역만 갱신 (LangGraph state reducer 패턴)

---

## 5. Graph State Schema 설계

Python `TypedDict` (LangGraph가 권장하는 패턴)로 정의. 모든 필드는 `Optional`로 두고 노드가 채운다.

```python
# state.py (pseudo)
class GraphState(TypedDict, total=False):
    # 입력
    user_input: str
    mode: Literal["baseline_llm", "baseline_rag", "full_graph"]
    weights: dict[str, float]            # 6 기준에 대한 가중치
    refinement_count: int                # conditional loop 안전장치 (max 1)
    retry_query_count: int               # 마찬가지 (max 1)

    # 노드별 산출물 (모두 structured JSON)
    user_profile: UserProfile            # major, year, interests, skills,
                                         # goals, constraints, risk_preference,
                                         # money_goal, work_style, uncertainty
    external_context: ExternalContext    # economy, ai_trends, job_market,
                                         # startup_env, automation_risk,
                                         # promising_fields
    search_queries: list[str]
    retrieved_docs: list[RetrievedDoc]   # {source, title, chunk, score, metadata}
    interaction_insights: list[Insight]  # ★ 핵심 산출물 (5~6개 템플릿 기반, §7)

    options: list[CareerOption]
    scores: list[OptionScore]            # option_id → 6개 기준 L/M/H + rationale
    recommendation: Recommendation       # 1순위/2순위/보류/비추천 + 실행계획
    decision_boundary: DecisionBoundary  # ★ 새 필드: {field, current, flip_to, new_top}
    evaluation: ChecklistEvaluation      # ★ 체크리스트 6항목 pass/fail + evidence

    # Baseline 결과 (비교용, mode != full_graph일 때만 채워짐)
    baseline_llm_output: Optional[BaselineOutput]
    baseline_rag_output: Optional[BaselineOutput]

    # 메타
    trace_id: str
    errors: list[str]                    # 노드별 실패 메시지(있어도 진행)
```

원칙:
- 각 노드는 **읽기 의존성만** 있고, 자기 키만 쓴다 → 테스트 시 다른 노드를 mock하지 않고 dict만 넣어주면 된다.
- 모든 산출물은 `outputs/<trace_id>/<node>.json`으로도 dump → 재현/디버깅용.
- `errors` 리스트는 부분 실패를 허용 (예: retriever가 빈 결과여도 다음 노드가 진행).

---

## 6. 노드별 역할 / 입력 / 출력 / 실패 가능성 / 테스트 방법

| # | Node | 입력 (state 키) | 출력 (state 키) | 실패 가능성 | 테스트 방법 |
|---|------|----------------|----------------|-------------|-------------|
| 1 | user_profile_parser | `user_input` | `user_profile` | LLM이 JSON 깨뜨림, 모호 입력에서 빈 필드 | pydantic 검증 + 3개 sample 입력 골든 테스트 |
| 2 | external_context_parser | (KB market/trends 발췌 + LLM 요약) | `external_context` | KB 문서 누락, 요약 환각 | KB 문서 카테고리당 ≥1 존재 검증 |
| 3 | query_planner | `user_profile`, `external_context` | `search_queries` (5~8개) | 너무 일반적/너무 좁은 쿼리 | 어휘 중복률 < 0.6 |
| 4 | retriever | `search_queries` | `retrieved_docs` | 임베딩 차원 mismatch, 빈 결과 | top_k=5 보장, source folder 다양성 ≥ 3 |
| 4.5 | **(conditional)** retrieved_docs 비어있고 retry_query_count==0 | — | `query_planner`로 회귀 | 무한 루프 | max_retry=1 강제 |
| 5 | **interaction_analyzer** ★ | `user_profile`, `external_context`, `retrieved_docs` | `interaction_insights` (5~6개) | LLM이 "단순 합산형" 답을 함 | user 필드 + context 필드 모두 인용되는지 정규식 검증 |
| 6 | option_generator | 위 모두 | `options` (4~6개) | 옵션 다양성 부족 | research/startup/hybrid 카테고리 ≥1씩 |
| 7 | scorer | `options`, `user_profile`, `external_context`, `interaction_insights` | `scores` | LLM 점수 잡음 | **L/M/H → 1/3/5 매핑** + rationale에 insight_id 인용 강제 |
| 8 | recommender | `scores`, `options` | `recommendation` | 1순위 ≠ 최고점수 | 1순위 = max(weighted_score), 4단계 timeline 모두 존재 |
| 9 | **decision_boundary** ★ | `recommendation`, `scores`, `user_profile` | `decision_boundary` | 모든 필드가 둔감하게 나옴 | output에 실제 user 필드명 등장하고 flip 시나리오 비어있지 않음 |
| 10 | **evaluator (체크리스트)** ★ | state 전체 | `evaluation` (6 항목 pass/fail + evidence) | sycophancy | 정규식·구조 검증 기반이므로 자체 sycophancy 없음 |
| 10.5 | **(conditional)** fail ≥ 2 and refinement_count==0 | — | `option_generator`로 회귀 | 무한 루프 | max_iter=1 강제 |
| B1 | baseline_llm | `user_input` | `baseline_llm_output` | — | 단일 LLM 호출, 자유 텍스트 추천 |
| B2 | baseline_rag | `user_input`, retrieved_docs | `baseline_rag_output` | — | 검색 + 단일 LLM 호출 (interaction reasoning 없음) |

**테스트 전략 요약**
- `tests/test_nodes.py`: 각 노드를 fixture state로 단독 호출 (LLM 응답은 1차로는 mock 없이 실 호출 → 비싸면 cassette/replay).
- `tests/test_graph.py`: end-to-end 1회 + 결정적인 부분(쿼리 개수, 카테고리 다양성)만 assert.
- 골든 샘플: `outputs/sample_*.json`을 정답이 아니라 **참조 출력(reference)** 으로 두고 회귀 시 diff 시각 검토.

---

## 7. Interaction Analyzer Node — 깊은 설계 ★

이 노드가 본 프로젝트의 연구적 차별점이다. 단순 점수 합산형 시스템이 못 하는 일을 한다.

### 7.1 입력
- `user_profile` (구조화 JSON)
- `external_context` (구조화 JSON)
- `retrieved_docs` (top-k 문서 청크)

### 7.2 어떤 interaction을 보는가 — Interaction Matrix (5~6 templates로 축소)

사전 정의된 **interaction template 5종 + 자유 발견 1종**을 LLM에게 제시한다. 11종에서 의미 중복을 제거하고 본 사용자(물리학 + AI 창업/연구 양쪽 관심)에 가장 변별력이 큰 축만 남겼다. 11종 전체는 §부록 C에 보존.

| ID | Template | 예시 산출물 | 왜 남겼나 |
|----|----------|-------------|----------|
| I1 | user_interest × market_growth | "AI Agent 관심 × LLM Agent 시장 성장 → high alignment, but crowded entry" | 시장 적합성 — 거의 모든 진로에 적용 |
| I2 | user_major × field_fit | "Physics × AI for Science / 복잡계 시뮬 → strong differentiator vs 일반 CS 출신" | **본 사용자의 핵심 차별화 축** (물리학) |
| I4 | risk_preference × path_volatility | "낮은 risk × 풀타임 창업 → 부적합, MVP+인턴 hybrid 권장" | 추천이 가장 크게 갈라지는 축 |
| I7 | research_interest × automation_resilience | "Personalized AI 연구 × LLM 자동화 위험 → meta-skill로 방어 가능" | DLI Lab 어필 + 미래지향 점수의 핵심 |
| I10 | future_trend × option_value | "AGI 불확실성 × 일반 데이터 분석 → 옵션 가치 낮음" | 단순 추천기와 가장 차별화되는 reasoning |
| I-extra | (free-form) | LLM이 위 5종에 안 맞는 인사이트 자유 생성 | scaffold ↔ open-ended 균형 |

**중요한 구조적 변화:** 각 insight는 출력에 `id` 필드를 갖고, 이 `id`가 scorer의 rationale에서 인용된다 (정규식으로 강제 검증). 즉 interaction → scoring으로 이어지는 데이터 결선이 명시적이다 — 이게 "interaction이 점수에 어떻게 반영되는가"의 답이다.

### 7.3 출력 JSON 스키마

```json
{
  "interaction_insights": [
    {
      "id": "I4",
      "factors": {
        "user": ["risk_preference: low", "startup_interest: high"],
        "context": ["AI startup funding: tightening 2025-2026"]
      },
      "direction": "negative-conditional",
      "implication": "풀타임 창업은 리스크/자금 환경 모두에서 부적합. MVP 검증 + 인턴 병행 path가 같은 목표를 더 낮은 리스크로 달성.",
      "actionable_signal": "주말 MVP 1개 + AI 스타트업 인턴 동시 진행",
      "evidence_doc_ids": ["paths/hybrid_path.md#section-2", "market/startup_funding_environment.md#trend-2026"],
      "confidence": 0.78
    },
    ...
  ],
  "summary": "사용자 프로필의 핵심 긴장은 (낮은 리스크 × 창업 욕구) 및 (단기 수익 × 연구 관심)이며, …"
}
```

### 7.4 Prompt 전략

1. **System prompt**: "너는 의사결정 분석가다. 점수를 합산하지 말고, 두 요인 사이의 비선형 상호작용(상쇄/증폭/조건부)을 찾아라."
2. **Few-shot**: 위 11개 템플릿 중 3개를 양질의 예시 출력과 함께 보여준다.
3. **강제 인용**: 각 insight는 user 필드 ≥1개 + context 필드 ≥1개 + (가능하면) doc_id ≥1개를 인용해야 한다 (스키마 강제).
4. **부정 사례 명시**: "단순히 '둘 다 좋다'고 말하지 말 것. 조건/예외/상쇄를 한 번이라도 언급할 것."
5. **출력 강제**: JSON mode (Anthropic tool use 또는 OpenAI structured outputs).

### 7.5 Scoring에 어떻게 반영하는가

Scorer는 각 옵션 점수를 매길 때, 해당 옵션과 관련된 `interaction_insights`의 ID 리스트를 같이 넘긴다. Rationale 필드에 **반드시 인용된 insight_id가 들어가야** 한다. 즉 점수가 interaction을 통해 정당화되는 경로가 강제된다 — 이 부분이 "단순 추천기"와의 구조적 차이다.

---

## 8. Chroma RAG 설계

### 8.1 문서 구조 (이미 사용자가 정의한 폴더 그대로)

`data/{labs,careers,paths,skills,market,trends}/*.md` — 처음에는 폴더당 5~7개 markdown을 직접 작성. 분량은 파일당 300~800자 정도로 가볍게 시작.

### 8.2 Chunking 전략

- **Markdown header-aware splitter** (LangChain `MarkdownHeaderTextSplitter`) → `##`, `###` 단위로 1차 분할.
- 그 후 `RecursiveCharacterTextSplitter`로 chunk_size=600, overlap=80.
- 너무 큰 chunk를 만들면 semantic dilution, 너무 작으면 맥락 끊김 → 600자가 한국어/영어 혼용에서 안정적.

### 8.3 Metadata 설계

각 chunk에 다음 metadata를 부여한다 (필터링과 출처 인용에 사용):

```python
{
  "source": "data/labs/dli.md",
  "category": "labs",          # labs | careers | paths | skills | market | trends
  "title": "DLI Lab Overview",
  "section": "Research focus",  # markdown header에서 추출
  "doc_id": "labs/dli#research-focus",
  "lang": "ko",
  "freshness": "2026-04"        # 수기 작성 시각
}
```

### 8.4 Retrieval Strategy

- 임베딩: `text-embedding-3-small` (OpenAI) 또는 `voyage-3-lite` (Anthropic 친화). 1차로는 OpenAI small 추천 (저렴+품질 충분).
- 쿼리당 `top_k=5`, query_planner가 5~8 쿼리 → 합쳐서 dedup 후 max 12 chunk.
- **Hybrid filter**: 일부 쿼리는 `category` metadata로 필터 (예: 연구실 관련 쿼리 → category=labs).
- MVP에서는 reranker 생략 (v2에서 cohere rerank 추가 가능).

### 8.5 Ingest 파이프라인

`rag/ingest.py` 한 번 실행 → `./chroma_store/` 디렉토리에 persist. 파일 추가 시 재실행. KB 변경 감지는 v2.

---

## 9. Scoring System 설계 (11 → 6 기준 + L/M/H 버킷)

### 9.1 평가 기준 (6개로 축소)

| 기준 | 의미 | 방향 | 어떤 11종 항목을 흡수했나 |
|------|------|------|----------|
| personal_fit | 사용자 프로필과의 적합도 (관심·전공·일하는 방식 모두 포함) | ↑ | personal_fit, learning_value 일부, work_style |
| market_potential | 시장 성장성 + 창업/연구 경로의 활성도 | ↑ | market_potential, startup_relevance, research_relevance 일부 |
| future_resilience | 자동화/AGI 대비 내성 + 옵션 가치 | ↑ | future_resilience, option_value |
| feasibility | 현재 제약(학점·시간·역량) 하의 실행 가능성 | ↑ | feasibility, learning_value 나머지 |
| risk_level | 실패·손실·매몰 가능성 | ↓ | risk_level |
| time_to_signal | 의미 있는 결과(인턴 합격·MVP 출시 등)까지 소요 | ↓ | time_to_signal, income_potential 일부 |

### 9.2 점수화 방식 — L/M/H 버킷

LLM이 "정밀한 4 vs 3"을 만들어내는 가짜 정밀도(precision theater)를 방지한다.

- LLM에게 각 (옵션 × 기준)에 대해 **`Low | Medium | High` 셋 중 하나**와 한 줄 rationale을 묻는다.
- 코드에서 `{"Low": 1, "Medium": 3, "High": 5}`로 변환.
- `risk_level` / `time_to_signal`은 `{"Low": 5, "Medium": 3, "High": 1}` (즉 Low가 좋은 것).
- 이 단순화로 같은 입력 재실행 시 안정성이 크게 올라간다 (실증된 LLM 평가 패턴).

### 9.3 기본 가중치 + UI 슬라이더 (6개)

```python
DEFAULT_WEIGHTS = {
  "personal_fit":      1.5,   # 본 사용자: AI 창업 + 연구 양립 → 적합도가 가장 중요
  "market_potential":  1.0,
  "future_resilience": 1.2,   # 자동화 시대 가설 반영
  "feasibility":       1.0,
  "risk_level":        1.0,
  "time_to_signal":    0.8,
}
```

UI는 이 6개에 대한 슬라이더를 그대로 노출 (0.5~2.0 range).

### 9.4 weighted_score 계산

```python
def weighted_score(buckets: dict[str, str], weights: dict) -> float:
    UP   = {"Low": 1, "Medium": 3, "High": 5}
    DOWN = {"Low": 5, "Medium": 3, "High": 1}
    INVERTED = {"risk_level", "time_to_signal"}
    total_w = sum(weights.values())
    s = 0.0
    for k, w in weights.items():
        table = DOWN if k in INVERTED else UP
        s += w * table[buckets[k]]
    return round(s / total_w, 2)            # 1.0 ~ 5.0
```

각 옵션은 `weighted_score` + 6개 raw bucket + rationale(insight_id 인용) 보존 → UI에서 표.

### 9.5 Scorer 프롬프트 강제 사항

1. 각 (옵션 × 기준)의 rationale 안에 **`I1`/`I2`/`I4`/`I7`/`I10` 중 적어도 하나의 insight_id를 인용**해야 함 (인용 없으면 빈 문자열 반환 → 코드에서 fail로 표시).
2. "옵션 간 차별화 강제": 모든 옵션이 같은 버킷이면 안 됨 (검증).
3. 출력은 Anthropic tool_use schema로 강제, 키는 영어.

---

## 10. Streamlit UI 설계

### 10.1 단일 페이지 레이아웃

```
┌──────────────────────────────────────────────────────────────┐
│ Personalized Career Decision Agent                           │
│ (sidebar) ─ 6개 weight sliders, run button,                  │
│            ☑ Run baseline_llm  ☑ Run baseline_rag            │
├──────────────────────────────────────────────────────────────┤
│ [Tab 1: Input]                                               │
│   - st.text_area("당신의 상황과 고민을 자유롭게 적어주세요") │
│   - sample input 버튼 2~3개                                   │
│ [Tab 2: Pipeline trace]                                       │
│   - expander: User Profile (JSON)                             │
│   - expander: External Context (JSON)                         │
│   - expander: Interaction Insights (★ 강조, 5~6개 카드 형태)   │
│   - expander: Retrieved Sources (title + snippet + 카테고리)   │
│   - expander: Conditional edges 트리거 로그 (재시도/refine 여부)│
│ [Tab 3: Recommendation]                                       │
│   - 1순위/2순위 카드 + rationale에 인용된 insight_id 강조       │
│   - ★ Decision Boundary 카드: "{field}가 {current}→{flip_to}로 │
│     바뀌면 1순위가 {new_top}으로 변경"                          │
│   - 보류/비추천 콜랩스                                         │
│   - Today / This week / 1m / 3m 체크리스트                      │
│ [Tab 4: Scoring table]                                        │
│   - st.dataframe: row=옵션, col=6개 기준(L/M/H) + weighted     │
│   - 색상: weighted_score 기준 그라데이션                        │
│ [Tab 5: ★ Baseline comparison]                                │
│   - 좌: baseline_llm 출력 (자유 텍스트)                         │
│   - 중: baseline_rag 출력 (RAG로만)                             │
│   - 우: full graph 출력 (interaction reasoning 포함)            │
│   - 하단: "어떤 점에서 다르다 / 같다"를 LLM이 한 단락 자동 요약    │
│ [Tab 6: Evaluator checklist]                                  │
│   - 6개 체크 항목 ✅/❌ + evidence 인용 텍스트                   │
│   - fail이 있었다면 refinement 후 재평가 결과까지 같이 표시       │
└──────────────────────────────────────────────────────────────┘
```

### 10.2 동작 흐름

1. 입력 → "Run agent" 클릭 → `with st.status("running...")` 안에서 노드별 진행 단계 표시.
2. 각 노드 완료 시 state를 `st.session_state`에 저장.
3. 결과 탭은 모두 `st.session_state`에서 읽음 → 새로고침 없이 탭 이동 가능.
4. 마지막에 `st.download_button`으로 markdown 결과 다운로드 + JSON dump 다운로드.

### 10.3 UI 단순화 원칙

- 페이지 라우팅 없음 (Streamlit 단일 파일).
- 차트는 Streamlit 내장만 (`st.bar_chart`, `st.dataframe`) — Plotly 불필요.
- Sidebar의 weights는 0.5~2.0 슬라이더 11개 + reset 버튼.

---

## 11. 구현 로드맵

### Phase 0 — 기획·KB 작성 (Day 1~2)
- 폴더 구조 생성, `requirements.txt`, `.env.example` 작성.
- `data/**` 마크다운 30~40개 직접 작성 (랩 5, 진로 6, 경로 6, 스킬 7, 시장 5, 트렌드 7).
  - **이 단계가 가장 시간 소모적**. AI 도움을 받아 초안 작성 후 본인 시각으로 다듬는다.
- `prompts/*.md` 8개 초안 작성.
- 샘플 입력 3개 작성 (`outputs/sample_inputs.md`).

### Phase 1 — LangGraph skeleton (Day 3~4)
- `state.py`로 GraphState/Pydantic 모델 정의.
- 9개 노드를 모두 **echo stub**으로 만들어 그래프 컴파일 + end-to-end "hello" 통과.
- `app.py`에서 stub 결과를 화면에 띄움 → 가장 먼저 "전체가 돈다"는 확신을 얻음.

### Phase 2 — RAG (Day 5~6)
- `rag/ingest.py` + `rag/vector_store.py` 작성, Chroma persist.
- `nodes/retriever.py`만 진짜 동작하게 구현, 나머지는 아직 stub.
- 테스트: 임의 쿼리에 top-5 결과 반환되는지.

### Phase 3 — Agent nodes (Day 7~13)
순서를 지킬 것 (의존성 역방향 디버깅 어려움):
1. user_profile_parser (LLM JSON tool_use)
2. external_context_parser
3. query_planner
4. **interaction_analyzer** (가장 공들일 노드, 1.5일 할당)
5. option_generator
6. scorer (L/M/H 버킷)
7. recommender
8. **decision_boundary** (가벼운 LLM 호출 1회)
9. **evaluator (체크리스트)** — LLM 자가평가 대신 정규식·구조 검증
10. **conditional edge 2개 연결 + max_count 가드**

각 노드 구현 후 단독 실행 → JSON 검증 → 그래프 통합.

### Phase 3.5 — Baseline branches (Day 14)
- `baseline_llm`: 단일 ChatAnthropic 호출, 시스템 프롬프트는 "당신은 진로 상담사입니다, 자유롭게 추천하세요"
- `baseline_rag`: retriever 결과를 그대로 컨텍스트로 넣고 단일 LLM 호출 (interaction reasoning 없음)
- 같은 입력에 대해 3 모드를 비교할 수 있는 `compare_modes()` 헬퍼 추가

### Phase 4 — UI (Day 15~17)
- 6개 탭 구현 (Input / Trace / Recommendation+Decision Boundary / Scoring / Baseline comparison / Checklist).
- 6개 weight 슬라이더, sample input 버튼.
- markdown/JSON 다운로드 버튼.

### Phase 5 — 평가·README·컨택 (Day 18~21)
- 샘플 입력 2~3개로 baseline vs full-graph 비교 결과 `outputs/`에 정리.
- "전체 그래프가 baseline보다 차별화된 사례" 1개 이상 발견·기록 (실험적 발견).
- 프롬프트 1~2회 튜닝.
- README 작성 (§14 구조 + baseline 결과 포함).
- DLI 컨택 메일 초안 (§15).
- (남는 시간) 추가 KB / 데모 영상.

---

## 12. 2주 vs 3주 버전 차이

(개정: 핵심 5개 항목 — baseline 비교 / 6 기준 / 체크리스트 evaluator / conditional edge / decision boundary — 는 **두 버전 모두 포함**. 차이는 KB 분량과 부가 기능에서만 둠.)

| 항목 | 2주 버전 | 3주 버전 |
|------|----------|----------|
| KB 분량 | 카테고리당 2~3개, 총 ~15개 | 카테고리당 3~4개, 총 ~20개 |
| Interaction templates | 5종 + free-form | 동일 |
| Scoring 기준 | 6개 (L/M/H 버킷) | 동일 |
| Baseline 비교 | 2모드 (full + baseline_llm) | 3모드 (full + baseline_llm + baseline_rag) |
| Conditional edges | 1개 (evaluator → refinement) | 2개 (+ retriever 빈 결과 → query_planner) |
| Decision boundary | 1순위 vs 2순위 1개 | 1·2·3순위 각각 |
| UI 탭 | 4탭 (Input / Recommendation / Scoring / Baseline) | 6탭 (+ Trace / Checklist) |
| Sample inputs | 1개 | 3개 |
| README | 핵심만 + baseline 결과 1개 | 다이어그램·한계·연구가설·baseline 비교표 |

권장: **3주 버전**으로 시작하되, Day 14에 점검해서 늦으면 자동으로 2주 버전 항목으로 축소.

---

## 13. 초보자가 막힐 지점과 해결 전략

| 막히는 지점 | 증상 | 해결 |
|-------------|------|------|
| LangGraph state 갱신 | 노드 출력이 다음 노드에 안 보임 | 노드는 **부분 dict**를 return해야 함. `return state`가 아니라 `return {"user_profile": ...}`. |
| LLM이 JSON 깨뜨림 | parse 에러 | Anthropic `tool_use` / OpenAI `response_format=json_schema` 사용. 직접 파싱 금지. |
| Chroma 임베딩 차원 불일치 | ingest 후 query 시 에러 | embedding model을 `config.py` 한 곳에서만 지정, ingest와 query가 동일 객체 import. |
| 한글 마크다운 splitter 깨짐 | chunk가 한 글자만 잘림 | `RecursiveCharacterTextSplitter` separators에 `["\n\n","\n","。","、"," ",""]` 추가. |
| Streamlit 재실행 무한루프 | 그래프가 매 키 입력마다 돈다 | 무거운 호출은 `if st.button("Run"):` 안에만, 결과는 `st.session_state`. |
| API 비용 폭주 | 디버그 중 같은 호출 반복 | 노드별 결과 디스크 캐시 (`outputs/<trace_id>/`) → 재실행 시 캐시 hit 시 LLM skip. |
| 환경변수 못 읽음 | `OPENAI_API_KEY` None | `python-dotenv` `load_dotenv()`를 `app.py` 최상단에 호출. |
| Windows 경로 문제 | Chroma persist 경로 깨짐 | `pathlib.Path` 사용, 절대경로 변환. |
| 시간 부족 | KB 작성에 한 주 다 씀 | KB는 양보다 질 — 카테고리당 3개씩만 깊게 쓰고 나머지는 placeholder. |

---

## 14. README 구조

```markdown
# Personalized Career Decision Agent

> A research-oriented LangGraph MVP exploring whether
> *user profile × external context × interaction reasoning*
> produces more grounded career recommendations than vanilla LLMs/RAG.

## 1. Research Question
## 2. System Overview (architecture diagram)
## 3. Why this is not just a chatbot
   - Explicit user modeling
   - Explicit external context modeling
   - Interaction Analyzer node (★)
   - Multi-criteria scoring with rationale
## 4. Tech stack
## 5. Project structure
## 6. Quickstart
   - clone / venv / pip install / .env / `python rag/ingest.py` / `streamlit run app.py`
## 7. Sample run (screenshots + sample_result.md link)
## 8. Baseline comparison findings (★)
   - Same input → (a) single LLM, (b) simple RAG, (c) full graph
   - Qualitative differences (citation density, interaction reasoning, decision boundary)
   - At least one input where the recommendation itself diverges
## 9. Limitations
   - Static KB, no live web data
   - Small KB (intentionally; designed as plug-in)
   - Evaluator is checklist-based (objective but narrow)
   - n=2~3 sample inputs only — qualitative, not statistical
## 10. Future work
   - Live macro/AI-trend feeds
   - LLM-judge with multi-agent debate
   - User study with actual undergraduates
## 11. Connection to DLI Lab research
```

---

## 15. DLI 컨택 메일에서 이 프로젝트 설명 방법

핵심 톤: "진로 상담 앱을 만들었습니다"가 아니라 **"DLI Lab의 personalized AI / decision-making / RAG / insight generation 주제와 직접 연결되는 small-scale prototype을 직접 설계·구현해 보았습니다"**.

**메일 본문 스니펫 (한국어, baseline 비교 결과 포함):**

> 교수님 연구실의 personalized AI 및 decision-making 연구에 깊이 흥미를 느껴, 이를 실험적으로 구현해 본 작은 프로토타입을 함께 첨부합니다. 'Personalized Career Decision Agent'는 사용자 프로필(개인 요인)과 외부 환경(경제·AI 산업·노동시장)을 별개의 latent representation으로 분리 추출하고, 그 두 표상의 **상호작용을 명시적인 LangGraph 노드로 외화(externalize)** 한 후, RAG 근거와 다기준 점수화를 통해 추천을 생성하는 의사결정 파이프라인입니다.
>
> 같은 입력을 (a) 단일 LLM 호출, (b) 단순 RAG, (c) 본 그래프 세 모드로 비교한 결과, interaction reasoning 모드에서만 추천 사유가 user 필드와 외부 context 필드를 함께 인용하며, 일부 사례에서는 baseline과 1순위 추천 자체가 달라지는 현상을 관찰했습니다. 또한 시스템은 자기 의사결정 경계를 출력합니다(어떤 user 필드가 바뀌면 추천이 뒤집히는지 자동 식별). 이는 의사결정의 **추적 가능성·평가 가능성·설명 가능성**을 확보하기 위한 시도였으며, DLI Lab의 *user modeling / decision making / insight generation* 연구 흐름과 직접 연결됩니다. (GitHub: …)

부속 첨부:
- 1쪽 분량 1-pager PDF (아키텍처 다이어그램 + 연구 질문 + 한계).
- GitHub README 링크.
- (선택) 1~2분 데모 영상 링크.

---

## 16. 구현 시작 전 체크리스트

- [ ] Python 3.11+ 설치 확인
- [ ] OS 한글 경로(`창업/AI agent…`)에서 venv가 정상 동작하는지 확인 — 깨지면 영문 경로로 프로젝트 폴더 이동
- [ ] `.env`에 LLM API 키 1개 + (선택) embedding API 키
- [x] **LLM 제공자 확정**: 노드 추론 = **Anthropic Claude Sonnet 4.6 (`claude-sonnet-4-6`)**, 임베딩 = **OpenAI `text-embedding-3-small`**. `.env`에 `ANTHROPIC_API_KEY` + `OPENAI_API_KEY` 두 개 모두 설정.
- [ ] `requirements.txt` (확정 stack):
  - `langgraph`, `langchain-core`, `langchain-anthropic`, `langchain-openai` (embedding 전용), `langchain-chroma`, `chromadb`, `pydantic`, `python-dotenv`, `streamlit`, `tiktoken`
- [ ] 노드 LLM 호출은 모두 `ChatAnthropic(model="claude-sonnet-4-6")` 단일 인스턴스를 `config.py`에서 export → 노드 파일들이 import해서 재사용 (비용·일관성).
- [ ] 구조화 출력은 Anthropic **tool use**(`bind_tools` + Pydantic schema)로 통일 — `JsonOutputParser` 직접 파싱 금지.
- [ ] 샘플 입력 3개를 한국어로 미리 적어둔다 (자기 자신/친구/상상의 다른 학과 학생).
- [ ] KB 마크다운 폴더 6개 생성, 각 폴더당 placeholder 1개씩 먼저 만들어 ingest 파이프라인부터 검증.
- [ ] Git 저장소 초기화 (`git init`) + `.gitignore` (`.env`, `chroma_store/`, `outputs/<trace_id>/`).
- [ ] 첫 커밋: skeleton + README placeholder.

---

## 부록 A — Critical files to be created

| 경로 | 역할 |
|------|------|
| `state.py` | GraphState TypedDict + pydantic models |
| `config.py` | 모델 ID, embedding 모델, 경로 상수 |
| `graph.py` | 노드 등록 + edge 정의 + compile |
| `app.py` | Streamlit 진입점 |
| `rag/ingest.py` | data/** → Chroma persist (one-shot script) |
| `rag/vector_store.py` | Chroma client 싱글턴 |
| `rag/retriever.py` | 쿼리 → top-k chunk |
| `nodes/*.py` (10개: 기존 9 + decision_boundary) | 각 노드 구현 |
| `nodes/baseline.py` | baseline_llm + baseline_rag 두 함수 (그래프 외부) |
| `prompts/*.md` (10개: + decision_boundary, + checklist_evaluator) | 프롬프트 템플릿 (코드와 분리) |
| `data/**.md` | 직접 작성한 KB (Phase 0의 핵심 산출물) |
| `outputs/sample_*.json/md` | 샘플 실행 결과 (포트폴리오용) |
| `tests/test_graph.py` | end-to-end 1회 + 결정적 검증 |
| `tests/test_nodes.py` | 노드 단독 검증 |
| `README.md` | §14 구조 |
| `requirements.txt` | 의존성 |
| `.env.example` | API 키 템플릿 |
| `.gitignore` | 비밀/캐시 제외 |

---

## 17. 추가 고려사항 (제안만 보존, 이번 plan에는 미반영)

다음 4가지는 검토 결과 효율을 더 높일 수 있다고 판단했지만, 사용자 결정에 따라 이번 plan에는 정식 반영하지 않고 메모로만 보존한다. 구현 중 일정에 여유가 생기면 도입을 다시 검토할 것.

- **(4) KB 분량 추가 축소**: 현 plan은 ~20개로 줄였으나 더 줄일 여지 있음. KB 직접 작성이 일정 1순위 위험 요소이므로, "swappable plug-in"으로 README에 명시하는 것만으로도 양적 부담을 정당화 가능.
- **(6) UI 슬라이더 추가 단순화**: 6 슬라이더 → 상위 의도 슬라이더 3개 ("수익 vs 학습", "안정 vs 모험", "연구 vs 창업")로 매핑하면 사용자 경험과 인터뷰 설명력이 모두 좋아짐. 내부 가중치는 dict 매핑 한 줄로 처리.
- **(8) 한국어 경로 회피**: 작업 디렉토리가 `C:\Users\markm\Desktop\창업\AI agent…`인데 Chroma persist는 종종 비-ASCII 경로에서 깨짐. 시작 직전에 `C:\dev\career-agent` 같은 ASCII 경로로 옮기는 것을 강력 권장 — 이번 plan의 "구현 시작 전 체크리스트"에 이미 한 줄 들어 있음.
- **(9) 한국어 프롬프트 → JSON 키 한국어화**: Claude는 한국어 프롬프트 시 가끔 JSON 키도 한국어로 반환. **모든 prompt 끝에 "키는 영어, 값은 한국어로 출력하라" 명시 + tool_use schema에 영어 키만 정의** — Phase 3 진입 전 체크리스트로 추가 권장.

---

## 부록 B — 검증 방법 (end-to-end)

1. `python rag/ingest.py` 실행 → `chroma_store/` 생성, 청크 수 ≥ 50.
2. `streamlit run app.py` → sample_input #1 → "Run" (full_graph 모드).
3. Pipeline trace 탭에서 9개 노드 + decision_boundary가 모두 JSON이 채워졌는지.
4. Interaction Insights 5~6개에 user 필드 + context 필드 + doc_id가 모두 인용되었는지.
5. Scorer rationale에 insight_id (`I1`/`I2`/`I4`/`I7`/`I10`/`I-extra` 중)가 인용되었는지 (정규식).
6. Scoring 표에서 옵션별 weighted_score 분산 ≥ 0.3.
7. Recommendation의 1순위 = max(weighted_score), 2순위와 격차 ≥ 0.3.
8. Decision Boundary 출력에 실제 user 필드명이 등장 + flip 시나리오 비어있지 않음.
9. **Evaluator 체크리스트 6항목 중 ≥ 5 pass**.
10. 같은 입력 재실행 시 1·2순위 옵션 동일 (안정성).
11. **Baseline_llm 모드를 같은 입력으로 돌렸을 때 추천 사유에 user 필드 + context 필드 + doc_id 인용이 동시에 나타나지 않음을 확인** (full graph 차별점 입증).
12. **샘플 입력 ≥ 1개에서 baseline과 full graph의 1순위 옵션이 다른 사례 발견·기록**.
13. `tests/test_graph.py` 통과.
14. README의 Quickstart대로 처음부터 동작하는지 검증.
