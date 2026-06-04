import streamlit as st

from config import DEFAULT_WEIGHTS
from graph import run_full_graph


st.set_page_config(page_title="Personalized Career Decision Agent", layout="wide")

st.title("Personalized Career Decision Agent")
st.caption("Phase 1 stub: LangGraph skeleton and Streamlit hello.")

with st.sidebar:
    st.header("Weights")
    weights = {
        key: st.slider(key, 0.5, 2.0, float(value), 0.1)
        for key, value in DEFAULT_WEIGHTS.items()
    }

sample = (
    "저는 연세대 물리학과 3학년이고 AI Agent와 AI 창업에 관심이 있습니다. "
    "DLI Lab에 컨택하고 싶고, 연구실 컨택, 스타트업 인턴, 개인 제품 개발 중 무엇을 우선해야 할지 고민입니다."
)

user_input = st.text_area("당신의 상황과 고민을 자유롭게 적어주세요", value=sample, height=160)

if st.button("Run Phase 1 Stub Graph", type="primary"):
    with st.status("Running stub graph...", expanded=True):
        result = run_full_graph(user_input=user_input, weights=weights)
        st.session_state["result"] = result
        st.write("Stub graph completed.")

result = st.session_state.get("result")
if result:
    tab_trace, tab_recommendation, tab_scores, tab_eval = st.tabs(
        ["Pipeline Trace", "Recommendation", "Scoring", "Evaluator"]
    )

    with tab_trace:
        st.subheader("User Profile")
        st.json(result["user_profile"].model_dump())
        st.subheader("External Context")
        st.json(result["external_context"].model_dump())
        st.subheader("Interaction Insights")
        st.json([item.model_dump() for item in result["interaction_insights"]])

    with tab_recommendation:
        st.subheader("Recommendation")
        st.json(result["recommendation"].model_dump())
        st.subheader("Decision Boundary")
        st.json(result["decision_boundary"].model_dump())

    with tab_scores:
        st.subheader("Scores")
        st.json([item.model_dump() for item in result["scores"]])

    with tab_eval:
        st.subheader("Checklist Evaluation")
        st.json(result["evaluation"].model_dump())

