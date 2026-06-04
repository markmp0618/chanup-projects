from config import DEFAULT_WEIGHTS
from state import CriterionScore, GraphState, OptionScore


UP = {"Low": 1, "Medium": 3, "High": 5}
DOWN = {"Low": 5, "Medium": 3, "High": 1}
INVERTED = {"risk_level", "time_to_signal"}


def calculate_weighted_score(buckets: dict[str, CriterionScore], weights: dict[str, float]) -> float:
    total_weight = sum(weights.values())
    score = 0.0
    for criterion, weight in weights.items():
        table = DOWN if criterion in INVERTED else UP
        score += weight * table[buckets[criterion].bucket]
    return round(score / total_weight, 2)


def scorer(state: GraphState) -> GraphState:
    weights = state.get("weights") or DEFAULT_WEIGHTS
    raw = {
        "O1": {
            "personal_fit": ("High", "I2, I7 근거로 연구형 포지셔닝과 잘 맞음"),
            "market_potential": ("Medium", "I1 관점에서 시장성은 있으나 직접 수익화는 느림"),
            "future_resilience": ("High", "I7 근거로 평가 설계 역량이 방어력 있음"),
            "feasibility": ("Medium", "I10 관점에서 범위를 줄이면 가능함"),
            "risk_level": ("Low", "I4 근거로 풀타임 창업보다 리스크가 낮음"),
            "time_to_signal": ("Medium", "I7 근거로 README와 샘플 결과까지 시간이 필요함"),
        },
        "O2": {
            "personal_fit": ("Medium", "I1 근거로 빠른 제작 경험과 맞음"),
            "market_potential": ("High", "I1 근거로 AI Agent 시장 수요와 직접 연결됨"),
            "future_resilience": ("Medium", "I7 관점에서 평가 설계를 보강해야 함"),
            "feasibility": ("Medium", "I4 근거로 포트폴리오가 준비되면 가능함"),
            "risk_level": ("Medium", "I4 관점에서 팀과 역할에 따라 변동성이 있음"),
            "time_to_signal": ("Low", "I1 근거로 지원과 인터뷰 신호가 빠를 수 있음"),
        },
        "O3": {
            "personal_fit": ("High", "I10 근거로 연구와 창업 선택지를 모두 보존함"),
            "market_potential": ("Medium", "I1 근거로 제품 실험을 붙이면 시장 신호를 얻을 수 있음"),
            "future_resilience": ("High", "I7, I10 근거로 개인화와 평가 역량을 함께 보여줌"),
            "feasibility": ("Medium", "I4 근거로 초점 관리가 필요함"),
            "risk_level": ("Medium", "I4 관점에서 병행 부담이 있음"),
            "time_to_signal": ("Medium", "I10 근거로 두 산출물을 모두 만들려면 시간이 필요함"),
        },
    }
    scores = []
    for option_id, criteria in raw.items():
        buckets = {
            key: CriterionScore(bucket=value, rationale=rationale)
            for key, (value, rationale) in criteria.items()
        }
        scores.append(
            OptionScore(
                option_id=option_id,
                buckets=buckets,
                weighted_score=calculate_weighted_score(buckets, weights),
            )
        )
    return {"scores": scores}

