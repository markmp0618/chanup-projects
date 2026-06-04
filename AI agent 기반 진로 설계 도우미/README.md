# Personalized Career Decision Agent

> A research-oriented LangGraph MVP exploring whether user profile × external context × interaction reasoning produces more grounded career recommendations than vanilla LLMs or simple RAG.

## Research Question

Can an explicit interaction reasoning node improve the personalization, groundedness, and future-awareness of LLM-based career decisions?

## System Overview

The full graph separates the user's raw career concern into structured stages:

```text
user_input
  -> user_profile_parser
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

The project also compares the full graph against:

- `baseline_llm`: one direct LLM career recommendation
- `baseline_rag`: retrieved snippets plus one LLM recommendation

## Why This Is Not Just A Chatbot

This project makes intermediate reasoning inspectable. It models the user, retrieves external evidence, analyzes user × context interactions, scores options with coarse L/M/H buckets, and outputs a decision boundary showing when the top recommendation could flip.

## Tech Stack

- LangGraph
- LangChain Core
- Anthropic Claude Sonnet 4.6 through `langchain-anthropic`
- OpenAI `text-embedding-3-small` through `langchain-openai`
- Chroma
- Streamlit
- Pydantic
- Pytest

## Current Phase

Phase 1 is complete as a working stub graph:

- folder structure
- local markdown knowledge base
- prompt templates
- sample inputs
- requirements and environment template
- GraphState and Pydantic models
- LangGraph stub pipeline
- Streamlit Phase 1 interface
- basic tests

## Quickstart Draft

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Then add API keys to `.env`.

Run tests with the Python executable available in your environment:

```powershell
python -m pytest
```

In this Codex desktop session, Python was available through the bundled runtime:

```powershell
& 'C:\Users\markm\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' -m pytest
```

Run the Streamlit app:

```powershell
python -m streamlit run app.py
```

Implementation files such as `rag/ingest.py` will be created in Phase 2.

## Project Structure

```text
data/       local markdown knowledge base for RAG
prompts/    node prompt templates
outputs/    sample inputs and future trace outputs
nodes/      LangGraph node implementations
rag/        Chroma ingest and retrieval code
tests/      graph and node tests
docs/       learning notes and project explanations
```

## Limitations

This is a local MVP with a small hand-written knowledge base. It is designed to demonstrate architecture and research reasoning, not to make statistically validated career predictions.
