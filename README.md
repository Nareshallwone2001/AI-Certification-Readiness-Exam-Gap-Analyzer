# CertiReady AI | AI Certification Readiness & Exam Gap Analyzer

## Windows quick start
Stop older servers. Extract the ZIP to E:\ so the launcher is E:\CertiReadyFinal\Start.bat. Double-click Start.bat and leave its window open. Open http://127.0.0.1:8767 if needed. Stop with Ctrl+C. The app binds to loopback only. Use Python 3.12 with pip. Frontend is prebuilt. No Node installation is needed to run.

The launcher prefers an existing final virtual environment, then tries the adjacent CertiReady2 Python environment without changing it. Otherwise it creates a local environment and needs internet for dependencies. To run independently from PowerShell in the final folder use

    py -3.12 -m venv .venv
    .\.venv\Scripts\python.exe -m pip install -r requirements.txt
    .\.venv\Scripts\python.exe launch.py

The first launch copies history.db from an adjacent CertiReady2 folder or, if missing, CertiReady. Original data stays in place. No future synchronization. Old eight-question diagnostics remain labeled by sample size in history. Compare equal-length attempts for a fairer trend. The default local workspace holds imported records. New profiles start empty. This is a personal desktop tool. Anyone with local file access can read SQLite data. Do not expose it on a network. Do not publish databases, vectors or uploaded material.

## Five-minute demo
1. Open Assessment. Select Billing, Pricing and Support, set A and untimed. Answer all three questions. Miss one to demonstrate review.
2. Open the missed question. Show the explanation, study link and Retry missed topics. Download the PDF. History retains both scores independently.
3. Open AI studio. Upload AWS_Study_Guide.pdf from this folder. Type "Where can I store website images?" and enable semantic search if installed. Generate a question, answer it and inspect the quotation and page. Ask tutor uses the same retrieval method. Keyword alternative: use "storage" or "Amazon S3".
4. Run the all-domain diagnostic for a weighted result. Review Study plan and generate exercises. Use set B to reassess. The optional timer is a reminder. Leaving an incomplete quiz discards answers.

## Local AI
Open Ollama and check ollama list for qwen3:4b. If missing, ollama pull qwen3:4b. For another model set CERT_MODEL before starting. Offline diagnostics and reports work without Ollama. The AI model and embedding weights are not included.
If semantic search reports missing dependencies, stop the server, run EnableSemantic.bat online, wait for Ready and restart. This installs into the final environment and downloads all-MiniLM-L6-v2. First use may take time. Keyword retrieval works without this setup. Use trusted, text-based PDF or UTF-8 TXT files under 10 MB, at most 150 pages and 60 to 500,000 extracted characters. Scanned pages require external OCR. Upload official guides in AI studio to practise from them. Uploaded files do not silently change scoring or create new certification tracks.

## Architecture and evaluation
React calls FastAPI. main.py handles quizzes and scoring. extra.py manages sessions, study questions and PDF export. study.py extracts pages with PyMuPDF. Semantic mode uses LangChain recursive chunks of 1,200 characters with 150 overlap, normalized Sentence Transformer vectors and a persistent Chroma collection per document. The nearest passage or keyword match goes to local Ollama. Pydantic validates four distinct options and the app checks that the evidence quote appears in the passage. This cannot guarantee factual accuracy. Tutor output is advisory. SQLite stores extracted material, drills and assessment results. The dashboard shows up to 30 recent scored attempts and AI studio shows ten recent drills.

bank.txt holds two original scenarios per objective in paired rows. Preserve order for compatibility. Diagnostic percentage = 0.24 x Cloud Concepts + 0.30 x Security + 0.34 x Technology + 0.12 x Billing, using domain percentages. Domain and retry results use raw accuracy. AI drills do not affect the diagnostic. The plan ranks missed concepts by the weakest domain. This is a small sample, not a scaled AWS score or guarantee. Independent educational project. Current scope is CLF-C02 only.
Official blueprint https://docs.aws.amazon.com/pdfs/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.pdf

## Maintenance
Run npm ci then npx esbuild app.jsx --bundle --minify --outfile=web/app.js to rebuild React. Test-only dependencies include httpx and playwright. Run python verify.py and python test_flow.py separately. The latter mocks model replies. Run smoke.py against a disposable clean server on port 8767 with Playwright Chromium installed. It creates a test profile. Windows scripts and live inference require a local Windows and Ollama check. See LICENSE-react.txt and third-party dependency licenses before redistribution.
