# Skill: RAG and Chroma

## What it is

RAG는 Retrieval-Augmented Generation의 약자다. 사용자의 질문과 관련된 문서 chunk를 vector DB에서 검색한 뒤, LLM에게 그 근거와 함께 답하게 한다.

## Chroma role

Chroma는 로컬에서 사용할 수 있는 vector database다. markdown 문서를 작은 chunk로 나누고 embedding vector로 저장한 뒤 유사한 문서를 찾는다.

## Common failure

ingest 때 사용한 embedding model과 query 때 사용한 embedding model이 다르면 차원 불일치 오류가 난다. 그래서 embedding 설정은 config.py 한 곳에서만 관리해야 한다.

## Evidence note

doc_id: skills/rag_chroma#what-it-is

