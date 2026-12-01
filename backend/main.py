import html
import os
import secrets

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, RedirectResponse
from sqlalchemy import func
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from database import Base, engine, get_db
import models
import schemas

load_dotenv()

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Snip API")

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

def generate_code(length: int = 6) -> str:
    alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    return "".join(secrets.choice(alphabet) for _ in range(length))

def with_click_count(db: Session, link: models.Link) -> schemas.LinkOut:
    count = db.query(func.count(models.Click.id)).filter(models.Click.link_id == link.id).scalar()
    return schemas.LinkOut(
        id=link.id,
        code=link.code,
        original_url=link.original_url,
        created_at=link.created_at,
        click_count=count,
    )

@app.post("/links", response_model=schemas.LinkOut)
def create_link(payload: schemas.LinkCreate, db: Session = Depends(get_db)):
    code = generate_code()
    while db.query(models.Link).filter(models.Link.code == code).first():
        code = generate_code()

    link = models.Link(code=code, original_url=str(payload.url))
    db.add(link)
    db.commit()
    db.refresh(link)
    return with_click_count(db, link)

@app.get("/links", response_model=list[schemas.LinkOut])
def list_link(db: Session = Depends(get_db)):
    links = db.query(models.Link).order_by(models.Link.created_at.desc()).all()
    return [with_click_count(db, link) for link in links]

@app.get("/links/{code}/stats", response_model=schemas.LinkStats)
def get_link_stats(code: str, db: Session = Depends(get_db)):
    link = db.query(models.Link).filter(models.Link.code == code).first()
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    
    count = db.query(func.count(models.Click.id)).filter(models.Click.link_id == link.id).scalar()
    last_click = (
        db.query(models.Click)
        .filter(models.Click.link_id == link.id)
        .order_by(models.Click.timestamp.desc())
        .first()
    )

    return schemas.LinkStats(
        code=link.code,
        original_url=link.original_url,
        created_at=link.created_at,
        click_count=count,
        last_clicked=last_click.timestamp if last_click else None,
    )

@app.delete("/links/{code}")
def delete_link(code: str, db: Session = Depends(get_db)):
    link = db.query(models.Link).filter(models.Link.code == code).first()
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    db.delete(link)
    db.commit()
    return {"success": True}

def link_not_found_page(code: str) -> HTMLResponse:
    """A small human-readable 404 for people who open a deleted or mistyped short link in a browser."""
    home = allowed_origins[0]
    page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Link not found · Snip</title>
<style>
  body {{ margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f8fafc;
         font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #0f172a; }}
  .card {{ max-width: 380px; padding: 32px; text-align: center; background: #fff;
          border: 1px solid #e2e8f0; border-radius: 12px; }}
  p {{ color: #64748b; font-size: 14px; }}
  a {{ color: #0f172a; font-weight: 600; }}
</style></head>
<body><div class="card">
  <h1 style="font-size:20px;margin:0 0 8px">Link not found</h1>
  <p>The short link <strong>/{html.escape(code)}</strong> doesn't exist or was deleted.</p>
  <a href="{html.escape(home)}">Make your own short link</a>
</div></body></html>"""
    return HTMLResponse(page, status_code=404)

@app.get("/{code}")
def redirect_to_original(code: str, db: Session = Depends(get_db)):
    link = db.query(models.Link).filter(models.Link.code == code).first()
    if not link:
        return link_not_found_page(code)

    db.add(models.Click(link_id=link.id))
    db.commit()

    return RedirectResponse(url=link.original_url)