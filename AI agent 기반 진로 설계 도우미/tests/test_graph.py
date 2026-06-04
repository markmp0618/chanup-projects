from graph import run_full_graph


def test_full_graph_stub_runs_end_to_end():
    result = run_full_graph("연세대 물리학과 3학년이고 AI Agent 진로를 고민합니다.")

    assert result["user_profile"].major == "물리학"
    assert len(result["search_queries"]) >= 5
    assert len(result["retrieved_docs"]) >= 1
    assert len(result["interaction_insights"]) >= 5
    assert len(result["options"]) >= 3
    assert len(result["scores"]) == len(result["options"])
    assert result["recommendation"].top_option_id
    assert result["decision_boundary"].field == "risk_preference"
    assert result["evaluation"].failed_count == 0

