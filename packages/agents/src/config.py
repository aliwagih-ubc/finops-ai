import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

MODEL_FAST = "gpt-4o-mini"
MODEL_SMART = "gpt-4o"

JE_CONFIDENCE_THRESHOLD = 0.85
JE_MATERIALITY_THRESHOLD = 10_000

RECON_AMOUNT_TOLERANCE = 0.01
RECON_DATE_WINDOW_DAYS = 3

FLUX_DOLLAR_THRESHOLD = 10_000
FLUX_PERCENT_THRESHOLD = 0.05

DB_PATH = os.getenv("DB_PATH", os.path.join(os.path.dirname(os.path.dirname(__file__)), "finops.db"))
