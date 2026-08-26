-- =============================================================================
-- Seed: 001_skills_taxonomy.sql
-- Database: learning_db
-- Description: Comprehensive technical & behavioral skill graph, topics, courses, lessons & quizzes
-- =============================================================================

-- 1. Insert Skills
INSERT INTO skills (id, code, name, category, description) VALUES
  ('a0000001-0000-0000-0000-000000000001', 'react_core', 'React Core & Reconciliation', 'frontend', 'Virtual DOM, Fiber architecture, reconciliation, hooks lifecycle, and render optimization.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO skills (id, code, name, category, description) VALUES
  ('a0000001-0000-0000-0000-000000000002', 'js_async_eventloop', 'JavaScript Event Loop & Concurrency', 'frontend', 'Microtasks, macrotasks, Promise internals, async/await mechanics, and non-blocking I/O.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO skills (id, code, name, category, description) VALUES
  ('a0000001-0000-0000-0000-000000000003', 'postgres_indexing', 'PostgreSQL Query Optimization & Indexing', 'backend', 'B-Tree, GIN, GiST, execution plans (EXPLAIN ANALYZE), MVCC, and transaction isolation levels.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO skills (id, code, name, category, description) VALUES
  ('a0000001-0000-0000-0000-000000000004', 'sys_design_caching', 'Distributed Caching & Redis Patterns', 'system_design', 'Cache-Aside, Write-Through, Write-Behind, Cache Stampede prevention, and Redis eviction algorithms.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO skills (id, code, name, category, description) VALUES
  ('a0000001-0000-0000-0000-000000000005', 'star_behavioral', 'STAR Behavioral Communication', 'behavioral', 'Structuring answers using Situation, Task, Action, and Result for leadership and collaboration questions.')
ON CONFLICT (code) DO NOTHING;

-- 2. Insert Topics
INSERT INTO topics (id, skill_id, title, slug, description, sequence_order) VALUES
  ('b0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000001', 'React Fiber & Render Phases', 'react-fiber-render-phases', 'Deep dive into React 18 concurrent render engine and reconciliation algorithm.', 1),
  ('b0000001-0000-0000-0000-000000000002', 'a0000001-0000-0000-0000-000000000003', 'PostgreSQL Index Selection & MVCC', 'postgres-index-selection-mvcc', 'Choosing the right index types and diagnosing query bottleneck execution plans.', 1),
  ('b0000001-0000-0000-0000-000000000004', 'a0000001-0000-0000-0000-000000000004', 'Distributed Caching Strategies', 'distributed-caching-strategies', 'Implementing resilient caching patterns and stampede protection.', 1)
ON CONFLICT (slug) DO NOTHING;

-- 3. Insert Courses
INSERT INTO courses (id, topic_id, title, slug, level, estimated_minutes) VALUES
  ('c0000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001', 'Mastering React Internals & Render Optimization', 'mastering-react-internals', 'advanced', 45),
  ('c0000001-0000-0000-0000-000000000002', 'b0000001-0000-0000-0000-000000000002', 'High-Performance Postgres for Senior Engineers', 'high-performance-postgres', 'advanced', 50),
  ('c0000001-0000-0000-0000-000000000003', 'b0000001-0000-0000-0000-000000000004', 'Distributed Systems Caching Blueprint', 'distributed-caching-blueprint', 'advanced', 40)
ON CONFLICT (slug) DO NOTHING;

-- 4. Insert Lessons
INSERT INTO lessons (id, course_id, title, slug, content_markdown, code_examples, sequence_order) VALUES
  (
    'd0000001-0000-0000-0000-000000000001',
    'c0000001-0000-0000-0000-000000000001',
    'Understanding the React Fiber Reconciliation Cycle',
    'understanding-react-fiber-reconciliation',
    '# React Fiber Reconciliation\n\nReact Fiber splits rendering into two distinct phases:\n\n1. **Render/Reconciliation Phase (Asynchronous & Interruptible):** Builds the work-in-progress fiber tree.\n2. **Commit Phase (Synchronous):** Mutates the real DOM and triggers lifecycle layout effects.\n\n### Key Concepts for Interviews:\n- Difference between element identity (`key` prop) and structural equality.\n- Why closures inside `useEffect` capture stale state.\n- How `useMemo` and `useCallback` prevent referential inequality.',
    '[{"title": "Custom Memoization Hook", "language": "typescript", "code": "function useStableCallback<T extends (...args: any[]) => any>(fn: T): T {\n  const ref = useRef(fn);\n  useEffect(() => {\n    ref.current = fn;\n  });\n  return useCallback(((...args) => ref.current(...args)) as T, []);\n}"}]'::jsonb,
    1
  ),
  (
    'd0000001-0000-0000-0000-000000000002',
    'c0000001-0000-0000-0000-000000000002',
    'EXPLAIN ANALYZE and B-Tree vs GIN Index Selection',
    'explain-analyze-btree-gin-indexes',
    '# PostgreSQL Indexing in Production\n\nWhen optimizing query execution:\n\n- **B-Tree Indexes:** Ideal for equality and range queries (`=`, `<`, `>`, `BETWEEN`).\n- **GIN Indexes:** Ideal for composite types, JSONB key search, and full-text search arrays.\n- **Index-Only Scans:** Require visible heap tuples via the visibility map, updated by `VACUUM`.',
    '[{"title": "Composite Index DDL", "language": "sql", "code": "CREATE INDEX idx_orders_user_created ON orders(user_id, created_at DESC);"}]'::jsonb,
    1
  )
ON CONFLICT (slug) DO NOTHING;

-- 5. Insert Quizzes
INSERT INTO quizzes (id, lesson_id, title, passing_score) VALUES
  ('e0000001-0000-0000-0000-000000000001', 'd0000001-0000-0000-0000-000000000001', 'React Fiber & Reconciliation Mastery Quiz', 80),
  ('e0000001-0000-0000-0000-000000000002', 'd0000001-0000-0000-0000-000000000002', 'PostgreSQL Query Execution Quiz', 80)
ON CONFLICT DO NOTHING;

-- 6. Insert Quiz Questions
INSERT INTO quiz_questions (id, quiz_id, question_text, options, correct_option_index, explanation) VALUES
  (
    'f0000001-0000-0000-0000-000000000001',
    'e0000001-0000-0000-0000-000000000001',
    'During which phase of React Fiber is DOM mutation performed?',
    '["Render Phase", "Commit Phase", "Reconciliation Phase", "Idle Phase"]'::jsonb,
    1,
    'DOM mutation occurs strictly during the synchronous Commit Phase. The Render phase is interruptible and does not touch the real DOM.'
  ),
  (
    'f0000001-0000-0000-0000-000000000002',
    'e0000001-0000-0000-0000-000000000002',
    'Which PostgreSQL index type is most appropriate for searching elements within a JSONB array?',
    '["B-Tree Index", "GIN Index", "Hash Index", "BRIN Index"]'::jsonb,
    1,
    'GIN (Generalized Inverted Index) is designed for handling composite items such as JSONB objects, arrays, and full-text search.'
  )
ON CONFLICT DO NOTHING;
