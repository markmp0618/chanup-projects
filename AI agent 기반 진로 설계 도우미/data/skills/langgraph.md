# Skill: LangGraph

## What it is

LangGraph는 LLM 앱을 여러 노드와 상태 전이로 구성하게 해주는 프레임워크다. 단일 프롬프트 호출이 아니라, user_profile_parser, retriever, scorer처럼 역할이 분리된 파이프라인을 만들 수 있다.

## Key concept

각 노드는 전체 state를 읽고 자기 산출물만 partial dict로 반환한다. 예를 들어 user_profile_parser는 `{"user_profile": ...}`만 반환한다.

## Why it matters

진로 추천처럼 여러 근거와 판단 단계가 필요한 문제에서는 LangGraph가 reasoning trace를 남기기 좋다.

## Evidence note

doc_id: skills/langgraph#what-it-is

