import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

export interface StoredUser {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: 'candidate' | 'admin' | 'system';
  status: 'active' | 'suspended' | 'pending_verification';
  created_at: string;
}

// Simple file-based store so accounts survive restarts without a database server.
// Replace with the PostgreSQL identity database when one is available.
const FILE = process.env.IDENTITY_DATA_FILE || path.join(process.cwd(), 'data', 'users.json');

function readAll(): StoredUser[] {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8')) as StoredUser[];
  } catch {
    return [];
  }
}

function writeAll(users: StoredUser[]): void {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(users, null, 2));
}

export function findByEmail(email: string): StoredUser | undefined {
  return readAll().find((u) => u.email === email);
}

export function findById(id: string): StoredUser | undefined {
  return readAll().find((u) => u.id === id);
}

export function createUser(input: { email: string; full_name: string; password_hash: string }): StoredUser {
  const users = readAll();
  const user: StoredUser = {
    id: randomUUID(),
    email: input.email,
    full_name: input.full_name,
    password_hash: input.password_hash,
    role: 'candidate',
    status: 'active',
    created_at: new Date().toISOString(),
  };
  users.push(user);
  writeAll(users);
  return user;
}

export function publicUser(u: StoredUser) {
  return { id: u.id, email: u.email, full_name: u.full_name, role: u.role, status: u.status };
}
