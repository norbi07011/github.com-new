"""Lokalny pomocnik aplikacji Human Intelligence.

Działa tylko na tym komputerze (adres 127.0.0.1) i nie wysyła niczego do internetu:
- /health      czy pomocnik, rozpoznawanie mowy i Ollama są gotowe
- /transcribe  nagranie głosu (WAV 16 kHz) -> tekst, rozpoznawanie mowy na karcie graficznej
- /chat        rozmowa z lokalnym modelem w Ollamie

Nagrania są przetwarzane w pamięci i nie są zapisywane na dysku.
"""

from __future__ import annotations

import json
import os
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = int(os.environ.get("HI_PORT", "8787"))
OLLAMA = os.environ.get("HI_OLLAMA", "http://127.0.0.1:11434")
# Model rozpoznawania mowy. Domyślnie NVIDIA Parakeet v3 (zna polski): na tym komputerze
# rozpoznaje minutę mowy w ok. 1–2 s. Whisper przez onnxruntime działał tu kilkadziesiąt razy wolniej.
# Inny model: zmienna HI_ASR, np. onnx-community/whisper-large-v3-turbo.
ASR_MODEL = os.environ.get("HI_ASR", "nemo-parakeet-tdt-0.6b-v3")
CHUNK_S = 50  # długie nagrania tniemy na kawałki w cichych miejscach
MAX_AUDIO = 60 * 1024 * 1024  # 60 MB, około pół godziny mowy

# Strony, które mogą rozmawiać z pomocnikiem: tylko aplikacja uruchomiona na tym komputerze.
ALLOWED_ORIGINS = ("http://localhost", "http://127.0.0.1")


_model = None
_model_info = {"state": "not_loaded", "device": None, "error": None}
_model_lock = threading.Lock()


def get_model():
    """Model mowy przez onnxruntime (biblioteka Microsoftu), na karcie graficznej przez DirectML.

    Nie używamy faster-whisper: jego biblioteki blokuje funkcja Windows "Kontrola aplikacji".
    """
    global _model
    with _model_lock:
        if _model is not None:
            return _model
        import onnx_asr  # import tutaj: start serwera jest szybki
        import onnxruntime as rt

        _model_info["state"] = "loading"
        gpu = "DmlExecutionProvider" in rt.get_available_providers()
        providers = (["DmlExecutionProvider"] if gpu else []) + ["CPUExecutionProvider"]
        try:
            _model = onnx_asr.load_model(ASR_MODEL, providers=providers)
            # Pierwsze użycie karty graficznej trwa dłużej; robimy je tu, a nie przy nagraniu.
            import numpy as np

            _model.recognize(np.zeros(16000, dtype=np.float32))
        except Exception as e:
            _model_info["state"] = "error"
            _model_info["error"] = str(e)
            raise
        _model_info["device"] = "gpu" if gpu else "cpu"
        _model_info["state"] = "ready"
        print(f"[pomocnik] Rozpoznawanie mowy gotowe ({ASR_MODEL}, {_model_info['device']}).", flush=True)
        return _model


def read_wav(data: bytes):
    """WAV 16-bit mono z aplikacji -> tablica float32 i częstotliwość."""
    import io
    import wave

    import numpy as np

    with wave.open(io.BytesIO(data)) as w:
        if w.getsampwidth() != 2:
            raise ValueError("Oczekuję nagrania WAV 16-bit.")
        rate, channels = w.getframerate(), w.getnchannels()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    audio = pcm.astype(np.float32) / 32768.0
    if channels > 1:
        audio = audio.reshape(-1, channels).mean(axis=1)
    return audio, rate


def _frames_db(audio, rate: int, frame_s: float = 0.03):
    import numpy as np

    n = int(rate * frame_s)
    usable = len(audio) // n * n
    frames = audio[:usable].reshape(-1, n)
    return 10 * np.log10((frames**2).mean(axis=1) + 1e-12), n


def split_at_pauses(audio, rate: int) -> list:
    """Kawałki po ok. CHUNK_S sekund, cięte w najcichszym miejscu w pobliżu granicy."""
    import numpy as np

    db, n = _frames_db(audio, rate)
    chunks, start = [], 0
    step = CHUNK_S * rate
    while len(audio) - start > step * 1.3:
        lo, hi = (start + step - 8 * rate) // n, (start + step + 8 * rate) // n
        window = db[lo:hi]
        # Najcichsze ~0.3 s w oknie.
        smooth = np.convolve(window, np.ones(10) / 10, mode="same")
        cut = (lo + int(np.argmin(smooth))) * n
        chunks.append(audio[start:cut])
        start = cut
    chunks.append(audio[start:])
    return [c for c in chunks if len(c) > rate // 4]


def speech_seconds(audio, rate: int) -> float:
    """Przybliżony czas samego mówienia: ramki wyraźnie głośniejsze od tła."""
    import numpy as np

    db, n = _frames_db(audio, rate)
    if len(db) == 0:
        return 0.0
    floor = float(np.percentile(db, 10))
    voiced = (db > floor + 10) & (db > -55)
    return float(voiced.sum() * n / rate)


def transcribe(data: bytes) -> dict:
    model = get_model()
    audio, rate = read_wav(data)
    if rate != 16000:
        raise ValueError("Oczekuję nagrania 16 kHz.")
    t0 = time.time()
    texts = []
    for chunk in split_at_pauses(audio, rate):
        kw = {"language": "pl"} if "whisper" in ASR_MODEL else {}
        part = model.recognize(chunk, **kw)
        text = getattr(part, "text", part)
        if text and text.strip():
            texts.append(text.strip())
    text = " ".join(texts)
    return {
        "text": text,
        "words": len(text.split()),
        "speechSeconds": round(speech_seconds(audio, rate), 1),
        "audioSeconds": round(len(audio) / rate, 1),
        "tookSeconds": round(time.time() - t0, 1),
    }


def ollama(path: str, body: dict | None = None, timeout: float = 300) -> dict:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(
        OLLAMA + path,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST" if data else "GET",
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def chat(body: dict) -> dict:
    model = str(body.get("model") or "qwen3:14b")
    messages = body.get("messages")
    if not isinstance(messages, list) or not messages:
        raise ValueError("Brak wiadomości.")
    clean = []
    for m in messages[-30:]:
        role = m.get("role")
        content = str(m.get("content", ""))[:20000]
        if role in ("system", "user", "assistant"):
            clean.append({"role": role, "content": content})
    res = ollama(
        "/api/chat",
        {
            "model": model,
            "messages": clean,
            "stream": False,
            "think": False,  # modele qwen3: bez długiego "myślenia", od razu odpowiedź
            "options": {"temperature": 0.7, "num_ctx": 8192},
            "keep_alive": "30m",
        },
    )
    reply = res.get("message", {}).get("content", "").strip()
    # Na wypadek starszej Ollamy, która ignoruje "think".
    if "</think>" in reply:
        reply = reply.split("</think>", 1)[1].strip()
    return {"reply": reply, "model": model}


def health() -> dict:
    try:
        tags = ollama("/api/tags", timeout=3)
        models = [m["name"] for m in tags.get("models", []) if "embed" not in m["name"] and "bge" not in m["name"]]
        ollama_ok = True
    except Exception:
        models, ollama_ok = [], False
    try:
        import onnx_asr  # noqa: F401

        whisper_ok = True
    except Exception:
        whisper_ok = False
    return {
        "ok": True,
        "ollama": ollama_ok,
        "models": models,
        "whisper": whisper_ok,
        "asrModel": ASR_MODEL,
        "whisperState": _model_info["state"],
        "device": _model_info["device"],
    }


class Handler(BaseHTTPRequestHandler):
    server_version = "HumanIntelligencePomocnik/1.0"

    def _origin_ok(self) -> str | None:
        origin = self.headers.get("Origin")
        if origin is None:
            return None
        for allowed in ALLOWED_ORIGINS:
            if origin == allowed or origin.startswith(allowed + ":"):
                return origin
        return "deny"

    def _send(self, code: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(code)
        origin = self._origin_ok()
        if origin and origin != "deny":
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:  # noqa: N802
        origin = self._origin_ok()
        self.send_response(204 if origin != "deny" else 403)
        if origin and origin != "deny":
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Max-Age", "600")
        self.end_headers()

    def _guard(self) -> bool:
        if self._origin_ok() == "deny":
            self._send(403, {"error": "Dostęp tylko z aplikacji na tym komputerze."})
            return False
        return True

    def do_GET(self) -> None:  # noqa: N802
        if not self._guard():
            return
        if self.path == "/health":
            self._send(200, health())
        else:
            self._send(404, {"error": "Nie ma takiej ścieżki."})

    def do_POST(self) -> None:  # noqa: N802
        if not self._guard():
            return
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > MAX_AUDIO:
            self._send(413, {"error": "Za duże albo puste dane."})
            return
        data = self.rfile.read(length)
        try:
            if self.path == "/transcribe":
                self._send(200, transcribe(data))
            elif self.path == "/chat":
                self._send(200, chat(json.loads(data.decode())))
            else:
                self._send(404, {"error": "Nie ma takiej ścieżki."})
        except urllib.error.URLError:
            self._send(502, {"error": "Ollama nie odpowiada. Czy jest uruchomiona?"})
        except Exception as e:
            print(f"[pomocnik] błąd: {e!r}", flush=True)
            self._send(500, {"error": str(e)})

    def log_message(self, fmt: str, *args) -> None:
        # Bez treści nagrań i rozmów w logach: tylko ścieżka i kod.
        sys.stdout.write(f"[pomocnik] {self.command} {self.path} {args[1] if len(args) > 1 else ''}\n")


def main() -> None:
    print(f"[pomocnik] Działa na http://{HOST}:{PORT}  (Ollama: {OLLAMA}, mowa: {ASR_MODEL})", flush=True)
    if "--warm" in sys.argv:
        threading.Thread(target=get_model, daemon=True).start()
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()


if __name__ == "__main__":
    main()
