from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
PROMPTS_DIR = ROOT_DIR / "prompts"
OUTPUTS_DIR = ROOT_DIR / "outputs"
CHROMA_DIR = ROOT_DIR / "chroma_store"

ANTHROPIC_MODEL = "claude-sonnet-4-6"
EMBEDDING_MODEL = "text-embedding-3-small"

DEFAULT_WEIGHTS = {
    "personal_fit": 1.5,
    "market_potential": 1.0,
    "future_resilience": 1.2,
    "feasibility": 1.0,
    "risk_level": 1.0,
    "time_to_signal": 0.8,
}


def load_prompt(name: str) -> str:
    return (PROMPTS_DIR / f"{name}.md").read_text(encoding="utf-8")

