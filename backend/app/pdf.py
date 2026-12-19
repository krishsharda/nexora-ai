import re
import unicodedata

import fitz  # PyMuPDF

MAX_PAGES = 10


class PDFError(Exception):
    pass


def extract_text(data: bytes) -> str:
    if not data.lstrip().startswith(b"%PDF-"):
        raise PDFError("Not a valid PDF file.")
    try:
        doc = fitz.open(stream=data, filetype="pdf")
    except Exception:
        raise PDFError("PDF is corrupted and could not be opened.")

    with doc:
        if doc.needs_pass:
            raise PDFError("PDF is password-protected.")
        pages = [doc[i].get_text(sort=True) for i in range(min(doc.page_count, MAX_PAGES))]

    # NFKC splits ligatures, so "certiﬁed" becomes "certified" and quotes can be matched later
    text = unicodedata.normalize("NFKC", "\n\n".join(pages)).replace("\x00", "")
    text = re.sub(r"[ \t]+", " ", text)
    return re.sub(r"\n\s*\n\s*\n+", "\n\n", text).strip()
