# Phase 1 Learning Notes

## 1. What Phase 1 built

Phase 1 built the skeleton of the system. The current app does not call real LLMs yet. Instead, each node returns fixed example data so we can verify that the whole graph pipeline works from start to finish.

This is intentional. A graph should be debugged in two layers:

1. First, make sure every node is connected correctly.
2. Then, replace each stub with real LLM or RAG logic.

## 2. What `state.py` does

`state.py` defines the shared memory of the graph.

The important idea is that every node reads from the same `GraphState`, then returns only the fields it created or changed.

Example:

```python
return {"user_profile": profile}
```

This is different from returning the whole state.

## 3. What Pydantic models do

Pydantic models define the shape of each structured output. For example, `UserProfile` says which fields a parsed user profile should have.

This matters because later LLM outputs will be validated against these models. If the model forgets a field or uses a wrong type, we can catch it early.

## 4. What `graph.py` does

`graph.py` connects the nodes:

```text
user_profile_parser
  -> external_context_parser
  -> query_planner
  -> retriever
  -> interaction_analyzer
  -> option_generator
  -> scorer
  -> recommender
  -> decision_boundary
  -> evaluator
```

It also includes two conditional edge placeholders:

- retry retrieval if no documents are found
- refine options if evaluator fails two or more checklist items

In the current stub, those loops usually do not trigger because the fixed data already passes.

## 5. What `app.py` does

`app.py` is a simple Streamlit interface. It lets you enter a career concern, run the stub graph, and inspect:

- pipeline trace
- recommendation
- scores
- evaluator checklist

This is not the final UI. It is a working shell that proves the graph can be shown on screen.

## 6. What to learn next

Before Phase 2 and Phase 3, the most useful concepts are:

- Python virtual environments
- `pip install -r requirements.txt`
- LangGraph `StateGraph`
- Pydantic `BaseModel`
- Streamlit `st.session_state`
- why RAG needs an ingest step before retrieval

