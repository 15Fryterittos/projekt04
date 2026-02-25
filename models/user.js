import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcrypt";

const db = new DatabaseSync("./db.sqlite");

db.exec(`

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
  ) STRICT;
   
`);

export async function createUser(username, password) {
  const hash = await bcrypt.hash(password, 10);
  try {
    return db.prepare(`
      INSERT INTO users (username, password_hash)
      VALUES (?, ?)
      RETURNING id, username, role;
    `).get(username, hash);
  } catch {
    return null;
  }
}

export async function validatePassword(username, password) {
  const user = db.prepare(`
    SELECT id, password_hash FROM users WHERE username = ?;
  `).get(username);

  if (!user) return null;
  return (await bcrypt.compare(password, user.password_hash))
    ? user.id
    : null;
}