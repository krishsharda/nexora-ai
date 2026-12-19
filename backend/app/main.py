from fastapi import Depends, FastAPI, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.ai import AIError, OpenAIClient, get_ai
from app.config import get_settings
from app.job_post import write_job_post
from app.schemas import JobPostRequest, JobPostResponse, ScreeningResponse
from app.screening import screen

MAX_FILES = 20
MAX_FILE_MB = 4

app = FastAPI(title="Nexora AI")

# only needed locally, the deployed frontend and API share one domain
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])


@app.exception_handler(AIError)
async def ai_error(_: Request, exc: AIError):
    return JSONResponse({"detail": str(exc)}, status_code=502)


@app.get("/api/health")
async def health():
    settings = get_settings()
    return {"status": "ok", "ai_configured": bool(settings.openai_api_key), "model": settings.openai_model}


@app.post("/api/screen")
async def screen_resumes(
    files: list[UploadFile],
    job_description: str = Form(),
    ai: OpenAIClient = Depends(get_ai),
) -> ScreeningResponse:
    job_description = job_description.strip()
    if not 50 <= len(job_description) <= 15000:
        raise HTTPException(422, "The job description should be between 50 and 15,000 characters.")
    if len(files) > MAX_FILES:
        raise HTTPException(422, f"Upload up to {MAX_FILES} resumes at a time.")

    resumes = []
    for f in files:
        if not (f.filename or "").lower().endswith(".pdf"):
            raise HTTPException(422, f"'{f.filename}' is not a PDF.")
        if f.size > MAX_FILE_MB * 1024 * 1024:
            raise HTTPException(413, f"'{f.filename}' is larger than {MAX_FILE_MB} MB.")
        resumes.append((f.filename, await f.read()))
    return await screen(ai, job_description, resumes)


@app.post("/api/job-post")
async def job_post(req: JobPostRequest, ai: OpenAIClient = Depends(get_ai)) -> JobPostResponse:
    return await write_job_post(ai, req)
