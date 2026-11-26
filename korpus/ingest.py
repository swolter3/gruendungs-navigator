#!/usr/bin/env python3
"""Load the Gründungs-Navigator source corpus into Qdrant.

Only the collection ``gn_korpus`` is touched. Source files are split at Markdown
headings and legal paragraphs, then packed into chunks without overlap. Embeddings
are produced locally by Ollama ``bge-m3``.

Environment:
  GN_QDRANT_URL       required, for example http://<qdrant-adresse>:6333
  GN_QDRANT_API_KEY   optional (not needed by the current instance)
  GN_OLLAMA_URL       optional, default http://127.0.0.1:11434

Commands:
  python ingest.py dry-run
  python ingest.py ingest
  python ingest.py query "Was ist eine Sperrzeit?" [limit]
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import Any

COLLECTION = "gn_korpus"
MODEL = "bge-m3"
DIMENSION = 1024
DISTANCE = "Cosine"
SOURCE_DIR = Path(__file__).with_name("quellen")
NAMESPACE = uuid.UUID("1f703fed-e6e7-4fe4-a28f-f112758e2f94")
TARGET_MIN = 300
TARGET_MAX = 600


@dataclass(frozen=True)
class Source:
    stem: str
    title: str
    url: str
    abruf: str
    geprueft: str
    body: str


@dataclass(frozen=True)
class Chunk:
    id: str
    title: str
    url: str
    abruf: str
    geprueft: str
    text: str
    tokens: int


def token_estimate(text: str) -> int:
    """Conservative language-independent estimate (about four characters/token)."""
    return max(1, (len(text) + 3) // 4)


def slug(text: str) -> str:
    text = text.lower().replace("§", "par")
    text = (text.replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss"))
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")[:44] or "text"


def parse_source(path: Path) -> Source | None:
    raw = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    if not raw.startswith("---\n"):
        return None  # README and similar supporting files are not corpus sources
    try:
        header, body = raw[4:].split("\n---\n", 1)
    except ValueError as exc:
        raise ValueError(f"Invalid front matter in {path}") from exc
    meta: dict[str, str] = {}
    for line in header.splitlines():
        if ":" in line:
            key, value = line.split(":", 1)
            meta[key.strip()] = value.strip()
    missing = [key for key in ("quelle", "url", "abruf", "geprueft") if not meta.get(key)]
    if missing:
        raise ValueError(f"Missing {', '.join(missing)} in {path}")
    return Source(path.stem, meta["quelle"], meta["url"], meta["abruf"], meta["geprueft"], body.strip())


def atomic_sections(body: str) -> list[tuple[str, str]]:
    """Split at Markdown headings and legal paragraphs; never overlap text."""
    pieces: list[tuple[str, str]] = []
    heading = "Einleitung"
    current: list[str] = []

    def flush() -> None:
        nonlocal current
        text = "\n\n".join(x.strip() for x in current if x.strip()).strip()
        if text:
            pieces.append((heading, text))
        current = []

    for block in re.split(r"\n\s*\n", body):
        block = block.strip()
        if not block:
            continue
        if block.startswith("#"):
            flush()
            heading = re.sub(r"^#+\s*", "", block).strip()
            current.append(block)
            continue
        # Legal source files use one block per (1), (2), ...; preserve the boundary.
        if re.match(r"^\(\d+[a-z]?\)\s", block) and current:
            flush()
        current.append(block)
    flush()
    return pieces


def split_oversize(text: str, maximum: int = TARGET_MAX) -> list[str]:
    if token_estimate(text) <= maximum:
        return [text]
    sentences = re.split(r"(?<=[.!?])\s+(?=[A-ZÄÖÜ(\d])", text)
    out: list[str] = []
    current = ""
    for sentence in sentences:
        candidate = (current + " " + sentence).strip()
        if current and token_estimate(candidate) > maximum:
            out.append(current)
            current = sentence
        else:
            current = candidate
    if current:
        out.append(current)
    # A single very long sentence/list is split at list lines, then at safe character windows.
    final: list[str] = []
    for part in out:
        if token_estimate(part) <= maximum:
            final.append(part)
            continue
        lines = [x.strip() for x in part.splitlines() if x.strip()]
        if len(lines) > 1:
            final.extend(split_oversize("\n".join(lines[: len(lines) // 2]), maximum))
            final.extend(split_oversize("\n".join(lines[len(lines) // 2 :]), maximum))
        else:
            size = maximum * 4
            final.extend(part[i : i + size].strip() for i in range(0, len(part), size))
    return [x for x in final if x]


def source_chunks(source: Source) -> list[Chunk]:
    atoms: list[tuple[str, str]] = []
    for heading, text in atomic_sections(source.body):
        atoms.extend((heading, part) for part in split_oversize(text))

    packed: list[tuple[str, str]] = []
    current_heading = ""
    current_parts: list[str] = []
    for heading, text in atoms:
        candidate = "\n\n".join(current_parts + [text])
        if current_parts and token_estimate(candidate) > TARGET_MAX:
            packed.append((current_heading, "\n\n".join(current_parts)))
            current_heading, current_parts = heading, [text]
        else:
            if not current_parts:
                current_heading = heading
            current_parts.append(text)
    if current_parts:
        packed.append((current_heading, "\n\n".join(current_parts)))

    # Avoid a tiny final chunk when it fits into the preceding chunk.
    if len(packed) > 1 and token_estimate(packed[-1][1]) < TARGET_MIN:
        previous = packed[-2][1] + "\n\n" + packed[-1][1]
        if token_estimate(previous) <= TARGET_MAX:
            packed[-2] = (packed[-2][0], previous)
            packed.pop()

    chunks: list[Chunk] = []
    used: dict[str, int] = {}
    for heading, text in packed:
        base = source.stem + "-" + slug(heading)
        used[base] = used.get(base, 0) + 1
        chunk_id = base if used[base] == 1 else f"{base}-{used[base]}"
        chunks.append(Chunk(chunk_id, source.title, source.url, source.abruf, source.geprueft, text, token_estimate(text)))
    return chunks


def load_chunks() -> list[Chunk]:
    chunks: list[Chunk] = []
    for path in sorted(SOURCE_DIR.glob("*.md")):
        source = parse_source(path)
        if source:
            chunks.extend(source_chunks(source))
    ids = [c.id for c in chunks]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate chunk IDs")
    return chunks


class API:
    def __init__(self) -> None:
        self.qdrant = os.environ.get("GN_QDRANT_URL", "").rstrip("/")
        if not self.qdrant:
            raise SystemExit("GN_QDRANT_URL is required")
        self.ollama = os.environ.get("GN_OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
        self.headers = {"Content-Type": "application/json"}
        key = os.environ.get("GN_QDRANT_API_KEY")
        if key:
            self.headers["api-key"] = key

    @staticmethod
    def request(url: str, method: str = "GET", data: Any = None, headers: dict[str, str] | None = None) -> tuple[int, Any]:
        body = None if data is None else json.dumps(data, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(url, data=body, method=method, headers=headers or {"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=180) as response:
                raw = response.read()
                return response.status, json.loads(raw) if raw else None
        except urllib.error.HTTPError as exc:
            raw = exc.read()
            try:
                detail = json.loads(raw)
            except Exception:
                detail = raw.decode("utf-8", "replace")[:300]
            return exc.code, detail

    def embed(self, texts: list[str]) -> list[list[float]]:
        status, data = self.request(self.ollama + "/api/embed", "POST", {"model": MODEL, "input": texts})
        if status != 200:
            raise RuntimeError(f"Ollama embed failed with HTTP {status}")
        vectors = data.get("embeddings", [])
        if len(vectors) != len(texts) or any(len(v) != DIMENSION for v in vectors):
            dims = sorted({len(v) for v in vectors})
            raise RuntimeError(f"Unexpected embeddings: count={len(vectors)}, dimensions={dims}")
        return vectors

    def collection_exists(self) -> bool:
        status, _ = self.request(f"{self.qdrant}/collections/{COLLECTION}", headers=self.headers)
        if status not in (200, 404):
            raise RuntimeError(f"Qdrant collection check failed with HTTP {status}")
        return status == 200

    def rebuild(self, chunks: list[Chunk]) -> None:
        if self.collection_exists():
            status, _ = self.request(f"{self.qdrant}/collections/{COLLECTION}", "DELETE", headers=self.headers)
            if status != 200:
                raise RuntimeError(f"Qdrant delete failed with HTTP {status}")
        status, _ = self.request(
            f"{self.qdrant}/collections/{COLLECTION}", "PUT",
            {"vectors": {"size": DIMENSION, "distance": DISTANCE}}, self.headers,
        )
        if status != 200:
            raise RuntimeError(f"Qdrant create failed with HTTP {status}")

        for start in range(0, len(chunks), 16):
            batch = chunks[start : start + 16]
            vectors = self.embed([c.text for c in batch])
            points = []
            for chunk, vector in zip(batch, vectors):
                payload = {
                    "id": chunk.id,
                    "titel": chunk.title,
                    "quelle_url": chunk.url,
                    "abruf": chunk.abruf,
                    "text": chunk.text,
                    "geprueft": chunk.geprueft,
                    # n8n's native Qdrant Vector Store reads document metadata
                    # from one nested payload key. Keep the required fields at
                    # the top level and mirror only the citation metadata here.
                    "metadata": {
                        "id": chunk.id,
                        "titel": chunk.title,
                        "quelle_url": chunk.url,
                        "abruf": chunk.abruf,
                        "geprueft": chunk.geprueft,
                    },
                }
                points.append({"id": str(uuid.uuid5(NAMESPACE, chunk.id)), "vector": vector, "payload": payload})
            status, _ = self.request(
                f"{self.qdrant}/collections/{COLLECTION}/points?wait=true", "PUT", {"points": points}, self.headers
            )
            if status != 200:
                raise RuntimeError(f"Qdrant upsert failed with HTTP {status} at batch {start}")

    def query(self, text: str, limit: int = 4) -> list[dict[str, Any]]:
        vector = self.embed([text])[0]
        status, data = self.request(
            f"{self.qdrant}/collections/{COLLECTION}/points/query", "POST",
            {"query": vector, "limit": limit, "with_payload": True, "with_vector": False}, self.headers,
        )
        if status != 200:
            raise RuntimeError(f"Qdrant query failed with HTTP {status}")
        return data.get("result", {}).get("points", [])


def sha256_chunks(chunks: list[Chunk]) -> str:
    data = "\n".join(f"{c.id}\t{c.text}" for c in chunks).encode("utf-8")
    return hashlib.sha256(data).hexdigest()


def main() -> None:
    command = sys.argv[1] if len(sys.argv) > 1 else "dry-run"
    chunks = load_chunks()
    if command == "dry-run":
        print(f"sources={len({c.url for c in chunks})} chunks={len(chunks)} sha256={sha256_chunks(chunks)}")
        for c in chunks:
            print(f"{c.id}\t~{c.tokens} tokens\t{c.title}")
        return
    api = API()
    if command == "ingest":
        api.rebuild(chunks)
        print(f"collection={COLLECTION} chunks={len(chunks)} dimension={DIMENSION} distance={DISTANCE} model={MODEL}")
        print(f"corpus_sha256={sha256_chunks(chunks)}")
        return
    if command == "query":
        if len(sys.argv) < 3:
            raise SystemExit('Usage: ingest.py query "question" [limit]')
        limit = int(sys.argv[3]) if len(sys.argv) > 3 else 4
        for point in api.query(sys.argv[2], limit):
            payload = point.get("payload", {})
            print(json.dumps({"score": point.get("score"), "id": payload.get("id"), "titel": payload.get("titel"), "geprueft": payload.get("geprueft")}, ensure_ascii=False))
        return
    raise SystemExit(f"Unknown command: {command}")


if __name__ == "__main__":
    main()
