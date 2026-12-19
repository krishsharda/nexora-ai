from datetime import datetime
from typing import Literal, get_args

from pydantic import BaseModel, ConfigDict, Field

SkillStatus = Literal["strong", "partial", "missing"]
Platform = Literal["LinkedIn", "Naukri", "Indeed", "Wellfound"]
PLATFORMS = get_args(Platform)


class JobRequirements(BaseModel):
    job_title: str = Field(description="Job title inferred from the description")
    seniority: str = Field(description="One of: Intern, Junior, Mid, Senior, Lead")
    min_years_experience: float = Field(description="Minimum years of experience required; 0 if not stated")
    must_have_skills: list[str] = Field(description="Core, non-negotiable skills/technologies (max 10), short names")
    nice_to_have_skills: list[str] = Field(description="Preferred / bonus skills (max 8), short names")
    responsibilities: list[str] = Field(description="Key responsibilities, short phrases (max 6)")
    education_requirements: list[str] = Field(description="Degree / field requirements; empty if none stated")


class SkillMatch(BaseModel):
    skill: str = Field(description="The requirement from the job, copied exactly")
    status: SkillStatus
    evidence: str = Field(description="Short VERBATIM quote from the resume proving it (max 25 words); empty if missing")


class CandidateAnalysis(BaseModel):
    candidate_name: str = Field(description="Candidate's full name as written; 'Unknown' if absent")
    email: str = Field(description="Email address if present, else empty")
    current_title: str = Field(description="Most recent job title or 'Student'/'Fresher'")
    total_years_experience: float = Field(description="Total professional experience in years (internships count as partial)")
    skills: list[str] = Field(description="All technical and relevant skills found in the resume (max 25)")
    education: list[str] = Field(description="Degrees with institution and year, one per item")
    certifications: list[str] = Field(description="Certifications, one per item; empty if none")
    projects: list[str] = Field(description="Notable projects as one-line summaries (max 5)")
    experience_summary: str = Field(description="2-sentence summary of the candidate's career")
    must_have_matches: list[SkillMatch] = Field(description="One entry per must-have skill, in the same order")
    nice_to_have_matches: list[SkillMatch] = Field(description="One entry per nice-to-have skill, in the same order")
    experience_relevance_score: int = Field(description="0-100: how relevant the work experience is to the responsibilities")
    project_relevance_score: int = Field(description="0-100: how relevant and impressive the projects are for this role")
    education_score: int = Field(description="0-100: fit of education and certifications to the role")
    strengths: list[str] = Field(description="3-4 specific strengths for THIS role, each citing concrete resume facts")
    concerns: list[str] = Field(description="1-3 specific gaps or risks for THIS role")
    reasoning: str = Field(description="3-4 sentence recruiter-style explanation of the overall fit")


class ScoreBreakdown(BaseModel):
    skills: int
    experience: int
    years_fit: int
    projects: int
    education: int


class Evidence(BaseModel):
    skill: str
    status: SkillStatus
    evidence: str
    verified: bool  # the quote really is in the resume


class Candidate(BaseModel):
    id: str
    file_name: str
    rank: int = 0
    match_score: int
    recommendation: str
    breakdown: ScoreBreakdown
    must_have_coverage: int
    matched_skills: list[str]
    missing_skills: list[str]
    evidence: list[Evidence]
    extraction_method: Literal["text", "ocr"]
    name: str
    email: str
    current_title: str
    total_years_experience: float
    skills: list[str]
    education: list[str]
    certifications: list[str]
    projects: list[str]
    experience_summary: str
    strengths: list[str]
    concerns: list[str]
    reasoning: str


class FailedFile(BaseModel):
    file_name: str
    reason: str


class ScreeningResponse(BaseModel):
    screening_id: str
    created_at: datetime
    model_used: str
    job: JobRequirements
    candidates: list[Candidate]
    failed: list[FailedFile]


class PlatformPick(BaseModel):
    platform: Platform
    fit: Literal["high", "medium", "low"]
    reason: str = Field(description="One or two sentences on why, tied to this role's location, level and company type")
    tip: str = Field(description="One concrete tip for posting this role on this platform")


class JobPost(BaseModel):
    title: str
    location: str = Field(description="Location and work mode as stated, or empty if not stated")
    employment_type: str = Field(description="Full-time, contract, internship etc. as stated, or empty")
    intro: str = Field(description="Two or three sentences: what the person will work on and why it is worth doing")
    responsibilities: list[str] = Field(description="4 to 7 bullet points")
    requirements: list[str] = Field(description="Only genuine requirements, 4 to 8 bullet points")
    nice_to_have: list[str]
    benefits: list[str] = Field(description="Only benefits stated in the job description; empty if none are stated")
    how_to_apply: str
    short_post: str = Field(description="Under 600 characters, for a LinkedIn feed post or a WhatsApp group")
    missing_details: list[str] = Field(description="Things candidates expect that the description does not give, e.g. salary range")
    platforms: list[PlatformPick] = Field(description="One entry for each of LinkedIn, Naukri, Indeed and Wellfound")


class JobPostRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    job_description: str = Field(min_length=50, max_length=15000)
    company_name: str = Field("", max_length=100)
    tone: Literal["professional", "friendly", "startup"] = "professional"


class JobPostResponse(JobPost):
    model_used: str
