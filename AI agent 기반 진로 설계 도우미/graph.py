from langgraph.graph import END, StateGraph

from config import DEFAULT_WEIGHTS
from nodes.decision_boundary import decision_boundary
from nodes.evaluator import evaluator
from nodes.external_context_parser import external_context_parser
from nodes.interaction_analyzer import interaction_analyzer
from nodes.option_generator import option_generator
from nodes.query_planner import query_planner
from nodes.recommender import recommender
from nodes.retriever import retriever
from nodes.scorer import scorer
from nodes.user_profile_parser import user_profile_parser
from state import GraphState


def should_retry_retrieval(state: GraphState) -> str:
    if not state.get("retrieved_docs") and state.get("retry_query_count", 0) < 1:
        return "retry"
    return "continue"


def should_refine(state: GraphState) -> str:
    evaluation = state.get("evaluation")
    if evaluation and evaluation.should_refine and state.get("refinement_count", 0) < 1:
        return "refine"
    return "end"


def increment_retry_query_count(state: GraphState) -> GraphState:
    return {"retry_query_count": state.get("retry_query_count", 0) + 1}


def increment_refinement_count(state: GraphState) -> GraphState:
    return {"refinement_count": state.get("refinement_count", 0) + 1}


def build_graph():
    workflow = StateGraph(GraphState)
    workflow.add_node("user_profile_parser", user_profile_parser)
    workflow.add_node("external_context_parser", external_context_parser)
    workflow.add_node("query_planner", query_planner)
    workflow.add_node("retriever", retriever)
    workflow.add_node("increment_retry_query_count", increment_retry_query_count)
    workflow.add_node("interaction_analyzer", interaction_analyzer)
    workflow.add_node("option_generator", option_generator)
    workflow.add_node("scorer", scorer)
    workflow.add_node("recommender", recommender)
    workflow.add_node("decision_boundary", decision_boundary)
    workflow.add_node("evaluator", evaluator)
    workflow.add_node("increment_refinement_count", increment_refinement_count)

    workflow.set_entry_point("user_profile_parser")
    workflow.add_edge("user_profile_parser", "external_context_parser")
    workflow.add_edge("external_context_parser", "query_planner")
    workflow.add_edge("query_planner", "retriever")
    workflow.add_conditional_edges(
        "retriever",
        should_retry_retrieval,
        {"retry": "increment_retry_query_count", "continue": "interaction_analyzer"},
    )
    workflow.add_edge("increment_retry_query_count", "query_planner")
    workflow.add_edge("interaction_analyzer", "option_generator")
    workflow.add_edge("option_generator", "scorer")
    workflow.add_edge("scorer", "recommender")
    workflow.add_edge("recommender", "decision_boundary")
    workflow.add_edge("decision_boundary", "evaluator")
    workflow.add_conditional_edges(
        "evaluator",
        should_refine,
        {"refine": "increment_refinement_count", "end": END},
    )
    workflow.add_edge("increment_refinement_count", "option_generator")
    return workflow.compile()


app_graph = build_graph()


def run_full_graph(user_input: str, weights: dict[str, float] | None = None) -> GraphState:
    initial_state: GraphState = {
        "user_input": user_input,
        "mode": "full_graph",
        "weights": weights or DEFAULT_WEIGHTS,
        "refinement_count": 0,
        "retry_query_count": 0,
        "trace_id": "phase1_stub",
        "errors": [],
    }
    return app_graph.invoke(initial_state)

