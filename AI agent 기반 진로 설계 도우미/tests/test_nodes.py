from nodes.scorer import calculate_weighted_score
from state import CriterionScore


def test_weighted_score_inverts_risk_and_time():
    weights = {
        "personal_fit": 1.0,
        "market_potential": 1.0,
        "future_resilience": 1.0,
        "feasibility": 1.0,
        "risk_level": 1.0,
        "time_to_signal": 1.0,
    }
    buckets = {
        "personal_fit": CriterionScore(bucket="High", rationale="I1"),
        "market_potential": CriterionScore(bucket="High", rationale="I1"),
        "future_resilience": CriterionScore(bucket="High", rationale="I1"),
        "feasibility": CriterionScore(bucket="High", rationale="I1"),
        "risk_level": CriterionScore(bucket="Low", rationale="I4"),
        "time_to_signal": CriterionScore(bucket="Low", rationale="I4"),
    }

    assert calculate_weighted_score(buckets, weights) == 5.0

