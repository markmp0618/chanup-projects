# Skill: Structured Outputs

## What it is

Structured output은 LLM이 자유로운 문장 대신 정해진 schema에 맞는 결과를 내도록 강제하는 방식이다. 이 프로젝트에서는 Anthropic tool_use와 Pydantic schema를 사용한다.

## Why it matters

그래프의 다음 노드는 이전 노드의 결과를 프로그램처럼 읽어야 한다. JSON 키가 바뀌거나 빠지면 전체 파이프라인이 깨진다.

## Hard rule

JSON key는 영어, value는 한국어로 유지한다. 한국어 프롬프트를 쓰더라도 schema 필드명은 영어로 고정한다.

## Evidence note

doc_id: skills/structured_outputs#what-it-is

