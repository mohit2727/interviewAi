-- PostgreSQL Multi-Database Initialization Script for Interview AI
-- Automatically executed on first PostgreSQL container initialization

SELECT 'CREATE DATABASE identity_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'identity_db')\gexec

SELECT 'CREATE DATABASE interview_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'interview_db')\gexec

SELECT 'CREATE DATABASE ai_voice_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'ai_voice_db')\gexec

SELECT 'CREATE DATABASE learning_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'learning_db')\gexec

-- Grant privileges to the service user
GRANT ALL PRIVILEGES ON DATABASE identity_db TO interviewai_user;
GRANT ALL PRIVILEGES ON DATABASE interview_db TO interviewai_user;
GRANT ALL PRIVILEGES ON DATABASE ai_voice_db TO interviewai_user;
GRANT ALL PRIVILEGES ON DATABASE learning_db TO interviewai_user;
