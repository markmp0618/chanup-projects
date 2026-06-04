# Phase 0 Learning Notes

## 1. What Phase 0 is

Phase 0 is the preparation layer before coding the graph. The goal is to create the materials that the agent will later read, search, and follow.

In this project, Phase 0 has three main outputs:

- `data/**.md`: the local knowledge base used by RAG
- `prompts/*.md`: role instructions for each graph node
- `outputs/sample_inputs.md`: realistic inputs for testing and demos

## 2. What RAG means

RAG means Retrieval-Augmented Generation. Instead of asking an LLM to answer only from memory, we first retrieve relevant text chunks from our own documents, then give those chunks to the LLM as evidence.

For this project, the `data` folder is the agent's small library. Later, `rag/ingest.py` will turn these markdown files into searchable vectors inside Chroma.

## 3. What LangGraph means

LangGraph lets us build an LLM system as a graph of nodes. Each node has a focused job. For example:

- `user_profile_parser` extracts the user's personal factors.
- `retriever` finds relevant documents.
- `interaction_analyzer` explains how personal factors and external factors interact.
- `scorer` compares options.

The important mental model is: every node reads a shared `state` and returns only the part it updated.

## 4. Why structured output matters

If one node returns free text, the next node cannot reliably read it. Structured output forces the LLM to return a predictable shape. In this project, later code should use Anthropic `tool_use` with Pydantic schemas.

Hard rule: JSON keys are English, values are Korean.

## 5. Why interaction reasoning matters

A normal recommendation might say:

"AI Agent is promising, and you like AI, so choose AI Agent."

Interaction reasoning asks a sharper question:

"Your AI Agent interest matches market growth, but the field is crowded. Your physics background and evaluation-focused LangGraph project can create differentiation."

This is the project's research core.

## 6. What to learn next

For Phase 1, focus on these concepts:

- Python `TypedDict`
- Pydantic models
- LangGraph `StateGraph`
- node functions returning partial dictionaries
- simple Streamlit button and session state

