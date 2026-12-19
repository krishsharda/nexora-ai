import asyncio
from types import SimpleNamespace

import httpx
import openai
import pytest

from app.ai import AIError, OpenAIClient
from app.config import Settings
from app.schemas import JobRequirements

JOB = JobRequirements(
    job_title="AI Engineer", seniority="Mid", min_years_experience=2, must_have_skills=["Python"],
    nice_to_have_skills=[], responsibilities=[], education_requirements=[],
)


def make_ai(outcome):
    calls = []

    async def parse(**params):
        calls.append(params)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome

    client = SimpleNamespace(responses=SimpleNamespace(parse=parse))
    return OpenAIClient(Settings(_env_file=None, openai_model="some-model"), client), calls


def api_error(cls, status, message):
    response = httpx.Response(status, request=httpx.Request("POST", "https://api.openai.com"))
    return cls(message, response=response, body=None)


def test_generate_returns_parsed_output():
    ai, calls = make_ai(SimpleNamespace(output_parsed=JOB))
    assert asyncio.run(ai.generate("the jd", JobRequirements, "system prompt")) == JOB
    assert calls[0]["model"] == "some-model"
    assert calls[0]["instructions"] == "system prompt"


@pytest.mark.parametrize("error,message", [
    (api_error(openai.AuthenticationError, 401, "Incorrect API key"), "OPENAI_API_KEY"),
    (api_error(openai.NotFoundError, 404, "model not found"), "can't use some-model"),
    (api_error(openai.RateLimitError, 429, "insufficient_quota"), "no credit left"),
    (api_error(openai.RateLimitError, 429, "slow down"), "rate-limiting"),
    (api_error(openai.InternalServerError, 500, "oops"), "request failed"),
])
def test_openai_errors_become_readable(error, message):
    ai, _ = make_ai(error)
    with pytest.raises(AIError, match=message):
        asyncio.run(ai.generate("x", JobRequirements, "s"))


def test_read_pdf_sends_the_file():
    ai, calls = make_ai(SimpleNamespace(output_text="  Jane Doe\nEngineer  "))
    assert asyncio.run(ai.read_pdf(b"%PDF-1.7")) == "Jane Doe\nEngineer"
    file = calls[0]["input"][0]["content"][0]
    assert file["file_data"].startswith("data:application/pdf;base64,")


def test_missing_key():
    with pytest.raises(AIError, match="OPENAI_API_KEY"):
        OpenAIClient(Settings(_env_file=None, openai_api_key=""))
