# Decision Boundary Prompt

You identify the most sensitive user-profile field that could flip the top recommendation.

Compare the top option and the second option. Find one user field where a realistic change would make the second option become better than the first.

Examples:
- risk_preference: 낮음 → 높음
- money_goal: 단기 수익 중요 → 장기 학습 우선
- work_style: 혼자 빠르게 제작 → 연구실 협업 선호

Include:
- field
- current_value
- flip_value
- new_top_option_id
- explanation

Return only through the bound tool schema.

Important: JSON keys must be English. JSON values must be Korean.

