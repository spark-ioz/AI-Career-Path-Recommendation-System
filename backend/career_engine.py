"""Transparent, deterministic career guidance helpers for the PATHFINDER demo."""

from __future__ import annotations

import re
from typing import Any


CAREERS = [
    {
        "title": "Machine Learning Engineer",
        "description": "Build, evaluate and deploy machine learning systems.",
        "skills": ["python", "statistics", "machine learning", "sql", "model deployment"],
        "interests": ["ai", "data science", "problem solving", "building products"],
        "subjects": ["mathematics", "statistics", "computer science", "databases"],
    },
    {
        "title": "Data Scientist",
        "description": "Use data, experiments and clear communication to support decisions.",
        "skills": ["python", "statistics", "sql", "data analysis", "machine learning"],
        "interests": ["data science", "business insight", "problem solving", "research"],
        "subjects": ["mathematics", "statistics", "computer science", "economics"],
    },
    {
        "title": "AI Engineer",
        "description": "Build applications that use AI models and dependable software.",
        "skills": ["python", "apis", "machine learning", "deep learning", "software engineering"],
        "interests": ["ai", "building products", "automation", "problem solving"],
        "subjects": ["computer science", "mathematics", "software engineering", "physics"],
    },
    {
        "title": "Data Analyst",
        "description": "Clean, explore and explain data with useful visualizations.",
        "skills": ["sql", "spreadsheets", "data analysis", "python", "data visualization"],
        "interests": ["data science", "business insight", "communication", "problem solving"],
        "subjects": ["statistics", "mathematics", "business", "databases"],
    },
    {
        "title": "Cybersecurity Engineer",
        "description": "Help protect systems by understanding networks, software and risk.",
        "skills": ["networking", "linux", "python", "security fundamentals", "incident response"],
        "interests": ["cybersecurity", "digital safety", "investigation", "problem solving"],
        "subjects": ["computer science", "networking", "mathematics", "information technology"],
    },
]


ALIASES = {
    "artificial intelligence": "ai",
    "ml": "machine learning",
    "ai/ml": "machine learning",
    "dbms": "databases",
    "database management systems": "databases",
    "postgresql": "sql",
    "excel": "spreadsheets",
    "data analytics": "data analysis",
    "visualization": "data visualization",
    "cyber security": "cybersecurity",
    "infosec": "cybersecurity",
    "network security": "networking",
    "pytorch": "deep learning",
    "tensorflow": "deep learning",
    "apis": "apis",
    "api": "apis",
}


ROADMAP_TEMPLATES = {
    "machine learning engineer": [
        ("Foundations", "Practice Python, linear algebra, probability, statistics and data handling."),
        ("Core machine learning", "Study supervised and unsupervised learning, evaluation and scikit-learn."),
        ("Applied ML", "Build feature pipelines, compare models and explain their limitations."),
        ("Portfolio projects", "Complete two documented projects with reproducible results."),
        ("Deep learning", "Explore neural networks, a framework such as PyTorch, and embeddings."),
        ("Production basics", "Learn APIs, testing, containers and model monitoring concepts."),
        ("Job preparation", "Practice coding, project explanations and role-specific interview topics."),
        ("Applications and review", "Explore internships and entry-level roles; use feedback to guide learning."),
    ],
    "data scientist": [
        ("Foundations", "Practice Python, statistics, probability, spreadsheets and data literacy."),
        ("Data analysis", "Use SQL and pandas to clean, explore and visualize data."),
        ("Machine learning", "Study regression, classification, validation and useful metrics."),
        ("Portfolio projects", "Build projects that connect a question, method, result and limitation."),
        ("Experimentation", "Practice feature engineering, forecasting and experimental design."),
        ("Communication", "Present findings with clear charts, assumptions and recommendations."),
        ("Job preparation", "Practice SQL, statistics, case studies and project explanations."),
        ("Applications and review", "Explore internships and junior roles; improve from interview feedback."),
    ],
    "ai engineer": [
        ("Programming foundations", "Practice Python, data structures, Git and software design basics."),
        ("Data and APIs", "Work with JSON, HTTP APIs, databases and input validation."),
        ("Machine learning", "Learn model evaluation, common ML methods and data quality checks."),
        ("AI application project", "Build a small application and document its limits and test cases."),
        ("Deep learning concepts", "Explore neural networks, embeddings and model interfaces."),
        ("Reliable software", "Add tests, logging, security basics and deployment practice."),
        ("Portfolio and interviews", "Explain design choices, trade-offs and responsible use."),
        ("Applications and review", "Explore internships and entry-level roles; use feedback to plan next steps."),
    ],
    "data analyst": [
        ("Foundations", "Practice spreadsheets, basic statistics and asking answerable questions."),
        ("SQL and data cleaning", "Query, validate and transform small datasets."),
        ("Visualization", "Build clear charts and dashboards with honest scales and labels."),
        ("Portfolio projects", "Document the question, analysis, result and limitations."),
        ("Business context", "Practice metrics, trends and communicating uncertainty."),
        ("Automation basics", "Use Python for repeatable analysis and simple workflows."),
        ("Job preparation", "Practice SQL, spreadsheet tasks and short data stories."),
        ("Applications and review", "Explore internships and junior roles; improve from feedback."),
    ],
    "cybersecurity engineer": [
        ("Computing foundations", "Practice operating systems, networking, Linux and Python basics."),
        ("Security concepts", "Study access control, cryptography concepts, risk and safe practices."),
        ("Defensive monitoring", "Learn logs, alerts, network defense and incident documentation."),
        ("Safe lab projects", "Use authorized learning labs and document defensive exercises."),
        ("Cloud and operations", "Explore identity, cloud security and vulnerability management."),
        ("Portfolio evidence", "Write clear reports about labs, findings and remediation."),
        ("Job preparation", "Practice fundamentals and scenario explanations."),
        ("Applications and review", "Explore internships and entry-level roles; continue safe practice."),
    ],
}


def _clean(value: Any) -> str:
    text = str(value or "").casefold().strip()
    text = re.sub(r"[^a-z0-9+# ]+", " ", text)
    text = re.sub(r"\s+", " ", text)
    return ALIASES.get(text, text)


def _items(value: Any) -> list[str]:
    if isinstance(value, str):
        values = re.split(r"[,;\n|]+", value)
    elif isinstance(value, list):
        values = value
    else:
        values = []
    cleaned = []
    for value in values[:40]:
        item = _clean(value)
        if item and item not in cleaned:
            cleaned.append(item[:80])
    return cleaned


def recommend_careers(profile: dict[str, Any]) -> dict[str, Any]:
    inputs = {
        "skills": _items(profile.get("skills")),
        "interests": _items(profile.get("interests")),
        "subjects": _items(profile.get("subjects")),
    }
    if not any(inputs.values()):
        raise ValueError("Add at least one skill, subject or interest to get recommendations.")

    ranked = []
    weights = {"skills": 0.55, "interests": 0.30, "subjects": 0.15}
    for career in CAREERS:
        matches = {}
        score = 0.0
        for category, weight in weights.items():
            expected = career[category]
            found = [item for item in inputs[category] if item in expected]
            matches[category] = found
            score += weight * (len(found) / len(expected))
        matched_terms = [term for values in matches.values() for term in values]
        ranked.append({
            "title": career["title"],
            "description": career["description"],
            "score": round(score * 100),
            "matchedSkills": matches["skills"],
            "matchedInterests": matches["interests"],
            "matchedSubjects": matches["subjects"],
            "skillsToExplore": [item for item in career["skills"] if item not in inputs["skills"]][:4],
            "reason": (
                "Overlap found in " + ", ".join(matched_terms[:4])
                if matched_terms else
                "No exact profile overlap yet; review this role's skills and interests."
            ),
        })

    ranked.sort(key=lambda item: (-item["score"], item["title"]))
    return {
        "mode": "rule_based_demo",
        "disclaimer": "Transparent overlap scores from the included demo profile list. This is not a trained ML model or a prediction of job success.",
        "recommendations": ranked[:4],
    }


def get_roadmap(role: str) -> dict[str, Any]:
    requested = str(role or "Machine Learning Engineer").strip()[:100]
    key = requested.casefold()
    template = ROADMAP_TEMPLATES.get(key)
    source = "role_template" if template else "general_template"
    if template is None:
        template = [
            ("Role foundations", "Find reliable introductions to the main concepts and tools used in this role."),
            ("Core skills", "Practice the foundational skills that appear across trustworthy role descriptions."),
            ("Guided practice", "Complete small exercises and write down what you learned."),
            ("First project", "Create one focused project with a clear goal and honest limitations."),
            ("Deeper practice", "Build on feedback and explore a more challenging topic."),
            ("Portfolio project", "Document a second project with reproducible steps and results."),
            ("Preparation", "Review fundamentals and practice explaining your work."),
            ("Explore next steps", "Compare verified learning resources, internships and entry-level options."),
        ]

    phases = []
    for index, (title, detail) in enumerate(template):
        start = index * 3 + 1
        end = start + 2
        phases.append({
            "period": "Months {}–{}".format(start, end),
            "title": title,
            "detail": detail,
            "focus": ["Learn", "Practice", "Review"],
        })
    return {
        "role": requested,
        "durationMonths": 24,
        "personalized": False,
        "source": source,
        "phases": phases,
        "disclaimer": "Example learning outline only. Timing and results vary; it does not guarantee employment.",
    }


SAMPLE_JOBS = [
    {
        "role": "AI / Machine Learning Intern",
        "company": "Sample Technology Company",
        "place": "India · Hybrid",
        "kind": "Internship",
        "skills": "Python · ML fundamentals · Pandas",
        "note": "Sample listing — not an active vacancy.",
    },
    {
        "role": "Junior Data Analyst",
        "company": "Sample Analytics Team",
        "place": "India · On-site",
        "kind": "Entry level",
        "skills": "SQL · Excel · Python · Visualization",
        "note": "Sample listing — not an active vacancy.",
    },
    {
        "role": "Python Developer Intern",
        "company": "Sample Software Studio",
        "place": "Remote",
        "kind": "Internship",
        "skills": "Python · APIs · Git · SQL",
        "note": "Sample listing — replace with verified provider results.",
    },
]


def match_sample_jobs(payload: dict[str, Any]) -> dict[str, Any]:
    query = str(payload.get("query") or "").strip().casefold()[:120]
    if query:
        jobs = [
            job for job in SAMPLE_JOBS
            if query in " ".join([job["role"], job["company"], job["place"], job["skills"]]).casefold()
        ]
    else:
        jobs = SAMPLE_JOBS[:]
    return {
        "mode": "sample_data",
        "live": False,
        "jobs": jobs,
        "message": "These are examples for interface testing. No live vacancy provider is connected.",
    }


def review_resume_text(text: str, role: str) -> dict[str, Any]:
    content = str(text or "").strip()
    if not content:
        raise ValueError("Paste some resume text before running the checklist.")
    if len(content) > 20000:
        raise ValueError("Resume text must be 20,000 characters or fewer.")

    selected_role = str(role or "Machine Learning Engineer").strip()[:100]
    profile = next(
        (item for item in CAREERS if item["title"].casefold() == selected_role.casefold()),
        None,
    )
    if profile is None:
        supported = ", ".join(item["title"] for item in CAREERS)
        raise ValueError("The checklist currently supports these roles: " + supported + ".")
    searchable = _clean(content)
    matched = [keyword for keyword in profile["skills"] if keyword in searchable]
    missing = [keyword for keyword in profile["skills"] if keyword not in searchable]
    return {
        "role": selected_role,
        "score": round(100 * len(matched) / len(profile["skills"])),
        "matchedKeywords": matched,
        "keywordsToReview": missing[:5],
        "nextSteps": [
            "Add specific evidence for skills you have actually used.",
            "Describe one project with your contribution and its result.",
            "Check that every statement reflects your real experience.",
        ],
        "saved": False,
        "disclaimer": "A keyword checklist only. It does not assess resume quality or guarantee hiring outcomes.",
    }
