@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
 py -3.12 -m venv .venv || python -m venv .venv || goto end
)
".venv\Scripts\python.exe" -m pip install -r semantic.txt && ".venv\Scripts\python.exe" -c "from study import encoder; import chromadb,langchain_text_splitters; encoder(); print('Ready')"
:end
pause
