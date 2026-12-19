from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.ai import get_ai
from app.main import app
from app.pdf import PDFError, extract_text
from app.schemas import CandidateAnalysis, JobRequirements, SkillMatch
from app.scoring import quote_in_resume, score_candidate

BAD_FILES = Path(__file__).parent / "files"
SAMPLES = Path(__file__).parents[2] / "frontend/public/samples"
AARAV = SAMPLES / "aarav_mehta_ml_engineer.pdf"
PRIYA = SAMPLES / "priya_nair_data_scientist.pdf"
KAVYA_SCAN = SAMPLES / "kavya_reddy_mlops_scanned.pdf"

JOB = JobRequirements(
    job_title="AI/ML Engineer", seniority="Mid", min_years_experience=2,
    must_have_skills=["Python", "LLMs", "RAG", "Docker"], nice_to_have_skills=["LangChain"],
    responsibilities=["Build RAG pipelines"], education_requirements=[],
)
SKILLS = JOB.must_have_skills + JOB.nice_to_have_skills


def make_analysis(strong, rating=80, years=4):
    matches = [
        SkillMatch(skill=s, status="strong" if s in strong else "missing", evidence="FastAPI microservices")
        for s in SKILLS
    ]
    return CandidateAnalysis(
        candidate_name="Test Person", email="t@example.com", current_title="ML Engineer", total_years_experience=years,
        skills=["Python"], education=[], certifications=[], projects=[], experience_summary="",
        must_have_matches=matches[:4], nice_to_have_matches=matches[4:],
        experience_relevance_score=rating, project_relevance_score=rating, education_score=rating,
        strengths=[], concerns=[], reasoning="",
    )


def test_text_pdf():
    text = extract_text(AARAV.read_bytes())
    assert "Aarav Mehta" in text
    assert "Certified" in text and "ﬁ" not in text


def test_scanned_pdf_has_no_text():
    assert extract_text(KAVYA_SCAN.read_bytes()) == ""


@pytest.mark.parametrize("name,message", [
    ("not_really_a_pdf.pdf", "Not a valid PDF"),
    ("password_protected.pdf", "password"),
])
def test_bad_pdfs(name, message):
    with pytest.raises(PDFError, match=message):
        extract_text((BAD_FILES / name).read_bytes())


def test_strong_candidate():
    result = score_candidate(make_analysis(strong=SKILLS), JOB, "Developed FastAPI microservices for chat")
    assert result["match_score"] == 90
    assert result["recommendation"] == "Strong Match"
    assert result["must_have_coverage"] == 100
    assert all(e.verified for e in result["evidence"])


def test_score_is_capped_without_the_core_skills():
    result = score_candidate(make_analysis(strong=["Python"], rating=100, years=10), JOB, "")
    assert result["match_score"] <= 59
    assert result["missing_skills"] == ["LLMs", "RAG", "Docker", "LangChain"]


def test_made_up_quotes_are_caught():
    assert quote_in_resume("built REST APIs", "Built  REST APIs in Java")
    assert not quote_in_resume("Led a team of 50 engineers", "Built REST APIs in Java")


class FakeAI:
    model = "fake-model"

    async def generate(self, prompt, schema, system, temperature=0.1):
        if schema is JobRequirements:
            return JOB
        return make_analysis(strong=SKILLS if "Aarav Mehta" in prompt else ["Python", "RAG"])

    async def read_pdf(self, data):
        return "Kavya Reddy, MLOps engineer. Python, Docker, RAG and LLM serving. " * 3


@pytest.fixture
def client():
    app.dependency_overrides[get_ai] = FakeAI
    yield TestClient(app)
    app.dependency_overrides.clear()


def upload(client, *paths, jd="x" * 100):
    files = [("files", (p.name, p.read_bytes(), "application/pdf")) for p in paths]
    return client.post("/api/screen", data={"job_description": jd}, files=files)


def test_screening_ranks_people_and_reports_bad_files(client):
    res = upload(client, PRIYA, AARAV, KAVYA_SCAN, BAD_FILES / "not_really_a_pdf.pdf")
    assert res.status_code == 200, res.text
    body = res.json()
    assert [c["rank"] for c in body["candidates"]] == [1, 2, 3]
    assert body["candidates"][0]["file_name"] == AARAV.name
    assert sorted(c["extraction_method"] for c in body["candidates"]) == ["ocr", "text", "text"]
    assert body["failed"] == [{"file_name": "not_really_a_pdf.pdf", "reason": "Not a valid PDF file."}]


def test_screening_rejects_bad_input(client):
    assert upload(client, AARAV, jd="too short").status_code == 422
    assert upload(client, SAMPLES / "job_description.txt").status_code == 422
    assert upload(client, *[AARAV] * 21).status_code == 422


def test_health(client):
    assert client.get("/api/health").json()["status"] == "ok"
