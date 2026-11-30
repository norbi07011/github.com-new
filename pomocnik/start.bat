@echo off
rem Uruchamia lokalnego pomocnika (Whisper + Ollama). Za pierwszym razem instaluje pakiety.
cd /d "%~dp0"
set HF_HUB_DISABLE_SYMLINKS_WARNING=1
set PYTHONIOENCODING=utf-8
if not exist ".venv\Scripts\python.exe" (
  echo Pierwsze uruchomienie: przygotowuje pomocnika, to potrwa kilka minut...
  python -m venv .venv || goto :err
  ".venv\Scripts\python.exe" -m pip install --upgrade pip >nul
  ".venv\Scripts\python.exe" -m pip install -r requirements.txt || goto :err
)
".venv\Scripts\python.exe" server.py --warm
goto :eof
:err
echo Nie udalo sie przygotowac pomocnika. Sprawdz, czy Python jest zainstalowany.
pause
