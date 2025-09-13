import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import time

USE_STUB = os.environ.get("USE_STUB", "1") == "1"

app = FastAPI(title="Model Worker")

# If USE_STUB=1 (default) the worker uses super-fast stubbed responses.
# If you set USE_STUB=0 and installed transformers+torch, it will use HF pipelines.

if not USE_STUB:
    try:
        from transformers import pipeline
        summarizer = pipeline("sshleifer/distilbart-cnn-12-6")
        sentiment = pipeline("distilbert-base-uncased-finetuned-sst-2-english")
    except Exception as e:
        print("Failed to load HF models:", e)
        print("Falling back to stub mode.")
        USE_STUB = True

class RequestData(BaseModel):
    prompt: str
    metadata: dict = {}

@app.post("/summarize")
async def summarize(req: RequestData):
    text = req.prompt.strip()
    if not text:
        raise HTTPException(status_code=400, detail="empty prompt")
    if USE_STUB:
        sentences = text.split('.')
        summary = '.'.join(sentences[:2]).strip()
        if not summary:
            summary = text[:120]
        return {"summary": summary}
    else:
        out = summarizer(text, max_length=120, min_length=30, do_sample=False)
        return {"summary": out[0]["summary_text"]}

@app.post("/sentiment")
async def sentiment_check(req: RequestData):
    text = req.prompt.strip()
    if not text:
        raise HTTPException(status_code=400, detail="empty prompt")
    if USE_STUB:
        low = ["bad", "terrible", "hate", "awful", "worst"]
        high = ["great", "love", "excellent", "best", "amazing"]
        score = 0.5
        txt = text.lower()
        for w in low:
            if w in txt:
                score -= 0.3
        for w in high:
            if w in txt:
                score += 0.3
        label = "POSITIVE" if score >= 0.5 else "NEGATIVE"
        return {"label": label, "score": max(0.0, min(1.0, score))}
    else:
        out = sentiment(text)
        return {"label": out[0]["label"], "score": float(out[0]["score"])}
