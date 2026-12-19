import pytest
from fastapi.testclient import TestClient

from app.ai import get_ai
from app.main import app
from app.schemas import JobPost, PlatformPick

JD = "We are hiring a backend engineer in Pune to build REST APIs in Python and Postgres."


def pick(platform, fit):
    return PlatformPick(platform=platform, fit=fit, reason="", tip="")


class FakeAI:
    model = "fake-model"

    async def generate(self, prompt, schema, system, temperature):
        self.prompt = prompt
        return JobPost(
            title="Backend Engineer", location="Pune", employment_type="", intro="", responsibilities=[],
            requirements=[], nice_to_have=[], benefits=[], how_to_apply="", short_post="", missing_details=[],
            platforms=[pick("Wellfound", "low"), pick("Naukri", "high"), pick("Indeed", "medium"),
                       pick("Naukri", "low"), pick("LinkedIn", "medium")],
        )


@pytest.fixture
def ai():
    fake = FakeAI()
    app.dependency_overrides[get_ai] = lambda: fake
    yield fake
    app.dependency_overrides.clear()


def test_platforms_are_sorted_by_fit_without_repeats(ai):
    res = TestClient(app).post("/api/job-post", json={"job_description": JD, "company_name": "Acme", "tone": "friendly"})
    assert res.status_code == 200, res.text
    assert [p["platform"] for p in res.json()["platforms"]] == ["Naukri", "LinkedIn", "Indeed", "Wellfound"]
    assert "Company name: Acme" in ai.prompt and "Warm" in ai.prompt


@pytest.mark.parametrize("body", [
    {"job_description": "too short"},
    {"job_description": "   " + "x" * 30 + " " * 30},
    {"job_description": JD, "tone": "pirate"},
])
def test_bad_input(ai, body):
    assert TestClient(app).post("/api/job-post", json=body).status_code == 422
