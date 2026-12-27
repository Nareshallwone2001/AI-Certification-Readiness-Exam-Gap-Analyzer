@echo off
cd /d "%~dp0"
set "PY=.venv\Scripts\python.exe"
if not exist "%PY%" if exist "..\CertiReady2\.venv\Scripts\python.exe" (
  "..\CertiReady2\.venv\Scripts\python.exe" -c "import fastapi,uvicorn,pymupdf,pydantic; assert pydantic.VERSION.startswith('2.')" && set "PY=..\CertiReady2\.venv\Scripts\python.exe"
)
if not exist "%PY%" (
 py -3.12 -m venv .venv || python -m venv .venv || goto end
)
"%PY%" -c "import fastapi,uvicorn,pymupdf,pydantic; assert pydantic.VERSION.startswith('2.')" 2>nul || "%PY%" -m pip install -r requirements.txt || goto end
"%PY%" launch.py
:end
pause
