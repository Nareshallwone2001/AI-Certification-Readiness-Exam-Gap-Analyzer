# CertiReady functional checks • 24 December 2026
Environment — Linux, Python 3.12, FastAPI TestClient and headless Chromium. Both release archives were combined before testing. The revised keyword ranker prefers an exact token phrase among matches covering the same number of query words. An Amazon S3 query previously returned the analytics page. The corrected tutor and quiz retrieval paths returned storage on page 14.

| Script | Result | Coverage |
|---|---|---|
| verify.py | Passed | All scopes and both variants, all correct and all wrong, response counts in exported PDFs, incomplete submission rejection, guide import |
| regression.py | Passed | Synthetic previous database import, registration and login, profile separation, 72.2% mixed score, retries, invalid files, AI unavailable, keyword retrieval with simulated model |
| test_flow.py | Passed | PDF and text uploads, simulated generated questions, first answer persistence and rejection of absent evidence |
| smoke.py | Passed | Browser diagnostic 92.5%, retry 100%, PDF download, upload, profile creation and logout, objectives, countdown start, saved selection when navigating back, history and mobile menu |

No live Ollama or real embedding model was used. Windows launch scripts, full timer duration, semantic indexing and answer quality on arbitrary materials remain unverified. The timer only reminds. A score reflects the sampled questions only. Use a disposable clean server and test profile for smoke.py. The quick-start PDF shows the earlier interface.
