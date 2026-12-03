# PATHFINDER — AI Career Path Recommendation System

PATHFINDER is a local starter project for exploring career directions and planning learning steps. It keeps the original charcoal-and-gold design and includes an animated sunset hero, a spine-bound roadmap leaf that turns over the next sheet underneath, a softer staggered shard-fall reveal between sections, and a footer control for enabling or reducing motion.

## What works in this project

- A React and Vite interface with responsive layouts and reduced-motion support.
- A local Flask API connected to the career profile, roadmap, sample opportunity search and resume checklist screens.
- Career suggestions ranked with a transparent weighted overlap of entered skills, interests and subjects.
- Eight-phase, 24-month example roadmaps for supported roles; other roles receive a general template.
- Filtering for the included sample opportunity listings.
- A role-keyword checklist for resume text. Text is processed for the request and is not saved by the app.
- The PostgreSQL schema is included as a starter reference, but the app does not connect to a database.

## Demo limits

- Career matching is deterministic rule-based logic over a small included profile list. It is not a trained ML model and does not predict job success.
- Opportunity listings are sample data only. No live job search, vacancy provider or application links are connected.
- Roadmaps are general examples. They do not adapt to a person's background, available time or current job market, and do not guarantee employment.
- Resume feedback checks keyword overlap only. It does not parse PDF or Word files, judge writing quality, verify experience or store profiles.
- There is no sign-in, profile persistence or database integration.

## Requirements

- Node.js 18 or later with npm
- Python 3.10 or later

## Start the backend

Open a terminal in the project folder, then:

Windows PowerShell:

    cd backend
    py -m venv .venv
    .venv\Scripts\Activate.ps1
    python -m pip install -r requirements.txt
    python app.py

macOS or Linux:

    cd backend
    python3 -m venv .venv
    source .venv/bin/activate
    python3 -m pip install -r requirements.txt
    python app.py

The API listens on http://127.0.0.1:5000. Its health check is http://127.0.0.1:5000/api/health.

## Start the frontend

In a second terminal, from the project folder:

    cd frontend
    npm install
    npm run dev

Open the local URL printed by Vite, usually http://localhost:5173. The frontend uses http://127.0.0.1:5000/api by default. To use another API address, copy frontend/.env.example to frontend/.env, edit VITE_API_BASE_URL, and restart Vite.

For a production build:

    cd frontend
    npm run build

## API routes

- GET /api/health — confirms that the local API is running.
- POST /api/career-recommendations — ranks the included career profiles by entered skill, interest and subject overlap.
- POST /api/roadmap — returns a role template or a general example outline.
- POST /api/job-match — filters the included sample listings; it does not access live vacancies.
- POST /api/resume-feedback — compares pasted text with role skill keywords and does not save the text.

The API accepts local development origins on Vite's standard ports. Copy backend/.env.example to backend/.env and edit FRONTEND_ORIGINS if you use a different local origin. The backend reads that optional file when it starts.

## Project structure

    backend/
        app.py
        career_engine.py
        requirements.txt
        .env.example
    database/
        schema.sql
    frontend/
        index.html
        package.json
        src/
            App.jsx
            enhancements.css
            main.jsx
            polish.css
            styles.css
        .env.example

## Before expanding the demo

Use a licensed and maintained occupation dataset before building a trained model. Connect only a permitted job-data provider for live vacancies, keep source links and update times, and add secure storage only if user profiles are needed. Keep recommendations and resume feedback clearly identified as guidance.
