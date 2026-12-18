import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

export interface Turn {
  question: string;
  topic: string;
  answer?: string;
}

export interface StoredInterview {
  id: string;
  user_id: string;
  title: string;
  interview_type: string;
  target_role: string;
  experience_level: string;
  difficulty: string;
  duration_minutes: number;
  focus_topics: string[];
  state: 'CREATED' | 'IN_PROGRESS' | 'COMPLETED';
  turns: Turn[];
  created_at: string;
  updated_at: string;
}

// Simple file store so interviews survive restarts without a database server.
const FILE = process.env.INTERVIEW_DATA_FILE || path.join(process.cwd(), 'data', 'interviews.json');

function readAll(): StoredInterview[] {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8')) as StoredInterview[];
  } catch {
    return [];
  }
}

function writeAll(items: StoredInterview[]): void {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(items, null, 2));
}

export function listForUser(userId: string): StoredInterview[] {
  return readAll()
    .filter((i) => i.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getForUser(id: string, userId: string): StoredInterview | undefined {
  return readAll().find((i) => i.id === id && i.user_id === userId);
}

export function create(data: Omit<StoredInterview, 'id' | 'created_at' | 'updated_at'>): StoredInterview {
  const items = readAll();
  const now = new Date().toISOString();
  const item: StoredInterview = { ...data, id: randomUUID(), created_at: now, updated_at: now };
  items.push(item);
  writeAll(items);
  return item;
}

export function save(item: StoredInterview): void {
  const items = readAll();
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx === -1) return;
  item.updated_at = new Date().toISOString();
  items[idx] = item;
  writeAll(items);
}
