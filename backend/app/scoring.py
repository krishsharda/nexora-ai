import re
from difflib import SequenceMatcher

from app.schemas import CandidateAnalysis, Evidence, JobRequirements, ScoreBreakdown, SkillMatch

WEIGHTS = {"skills": 0.4, "experience": 0.2, "projects": 0.2, "years_fit": 0.1, "education": 0.1}
STATUS_VALUE = {"strong": 1, "partial": 0.5, "missing": 0}
CORE_GAP_CAP = 59  # highest score possible with under 40% of the must-haves


def percent(value: float) -> int:
    return round(max(0, min(100, value)))


def normalise(text: str) -> str:
    return re.sub(r"[^a-z0-9+#.]+", " ", text.lower()).strip()


def quote_in_resume(quote: str, resume: str) -> bool:
    quote, resume = normalise(quote), normalise(resume)
    if len(quote) < 3:
        return False
    if quote in resume:
        return True
    longest = SequenceMatcher(None, resume, quote, autojunk=False).find_longest_match()
    return longest.size >= 0.8 * len(quote)


def coverage(matches: list[SkillMatch]) -> float | None:
    if not matches:
        return None
    return sum(STATUS_VALUE[m.status] for m in matches) / len(matches)


def recommendation(score: int) -> str:
    if score >= 80:
        return "Strong Match"
    if score >= 65:
        return "Good Match"
    if score >= 50:
        return "Potential Match"
    return "Weak Match"


def score_candidate(analysis: CandidateAnalysis, job: JobRequirements, resume: str) -> dict:
    must = coverage(analysis.must_have_matches)
    nice = coverage(analysis.nice_to_have_matches)
    parts = [(c, weight) for c, weight in ((must, 0.75), (nice, 0.25)) if c is not None]
    skills = sum(c * w for c, w in parts) / sum(w for _, w in parts) if parts else 0.5

    years_needed = job.min_years_experience
    breakdown = ScoreBreakdown(
        skills=percent(skills * 100),
        experience=percent(analysis.experience_relevance_score),
        projects=percent(analysis.project_relevance_score),
        years_fit=percent(analysis.total_years_experience / years_needed * 100) if years_needed > 0 else 100,
        education=percent(analysis.education_score),
    )
    total = sum(getattr(breakdown, name) * weight for name, weight in WEIGHTS.items())
    if must is not None and must < 0.4:
        total = min(total, CORE_GAP_CAP)
    score = percent(total)

    matches = analysis.must_have_matches + analysis.nice_to_have_matches
    evidence = []
    for m in matches:
        quote = "" if m.status == "missing" else m.evidence
        evidence.append(Evidence(skill=m.skill, status=m.status, evidence=quote, verified=quote_in_resume(quote, resume)))

    return {
        "match_score": score,
        "recommendation": recommendation(score),
        "breakdown": breakdown,
        "must_have_coverage": 100 if must is None else percent(must * 100),
        "matched_skills": [m.skill for m in matches if m.status != "missing"],
        "missing_skills": [m.skill for m in matches if m.status == "missing"],
        "evidence": evidence,
    }
