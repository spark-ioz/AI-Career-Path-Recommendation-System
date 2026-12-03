-- PostgreSQL starter schema. Review and add migrations before production use.
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE student_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    education TEXT,
    current_year TEXT,
    subjects TEXT[] NOT NULL DEFAULT '{}',
    interests TEXT[] NOT NULL DEFAULT '{}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE skills (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    category TEXT
);

CREATE TABLE user_skills (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    proficiency TEXT,
    evidence TEXT,
    PRIMARY KEY (user_id, skill_id)
);

CREATE TABLE careers (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL UNIQUE,
    description TEXT,
    source_url TEXT,
    reviewed_at TIMESTAMPTZ
);

CREATE TABLE career_skills (
    career_id BIGINT NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    importance TEXT,
    PRIMARY KEY (career_id, skill_id)
);

CREATE TABLE job_bookmarks (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    external_job_id TEXT,
    title TEXT NOT NULL,
    company TEXT,
    source_url TEXT,
    saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE learning_progress (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    career_title TEXT NOT NULL,
    milestone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'not_started',
    completed_at TIMESTAMPTZ
);
