import base64
from functools import lru_cache

import openai
from pydantic import BaseModel, ValidationError

from app.config import Settings, get_settings


class AIError(Exception):
    pass


class OpenAIClient:
    def __init__(self, settings: Settings, client=None):
        if not settings.openai_api_key and client is None:
            raise AIError("OPENAI_API_KEY is not set on the server.")
        self.model = settings.openai_model
        self.client = client or openai.AsyncOpenAI(api_key=settings.openai_api_key, timeout=90, max_retries=3)

    async def _call(self, **params):
        try:
            return await self.client.responses.parse(model=self.model, **params)
        except openai.AuthenticationError as e:
            raise AIError("OpenAI rejected the API key. Check OPENAI_API_KEY.") from e
        except (openai.NotFoundError, openai.PermissionDeniedError) as e:
            raise AIError(f"This API key can't use {self.model}. Set OPENAI_MODEL to one it can use.") from e
        except openai.RateLimitError as e:
            if "insufficient_quota" in str(e):
                raise AIError("The OpenAI account has no credit left. Add some and try again.") from e
            raise AIError("OpenAI is rate-limiting requests. Wait a minute, or upload fewer resumes.") from e
        except openai.APIError as e:
            raise AIError(f"OpenAI request failed: {e.message}") from e

    async def generate(self, prompt: str, schema: type[BaseModel], system: str, temperature: float = 0.1):
        for _ in range(2):
            try:
                resp = await self._call(instructions=system, input=prompt, text_format=schema, temperature=temperature)
            except ValidationError:
                continue
            if resp.output_parsed:
                return resp.output_parsed
        raise AIError("OpenAI sent back a reply we couldn't read. Please try again.")

    async def read_pdf(self, data: bytes) -> str:
        file_data = "data:application/pdf;base64," + base64.b64encode(data).decode()
        content = [
            {"type": "input_file", "filename": "resume.pdf", "file_data": file_data},
            {"type": "input_text", "text": "Copy out all the text in this resume, in order. Plain text only, no commentary."},
        ]
        resp = await self._call(input=[{"role": "user", "content": content}], temperature=0)
        return resp.output_text.strip()


@lru_cache
def get_ai() -> OpenAIClient:
    return OpenAIClient(get_settings())
