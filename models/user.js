import { DatabaseSync } from "node:sqlite";
import argon2 from "argon2";

const db = new DatabaseSync("./db.sqlite");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
  ) STRICT;
`);

/**
 * @param {string} username
 * @param {string} password
 * @returns {object|null} 
 */

export async function validatePassword(username, password) {
  const user = db.prepare(`
    SELECT id, password_hash FROM users WHERE username = ?
  `).get(username);

  if (!user) return null;

  const valid = await argon2.verify(user.password_hash, password);
  return valid ? user.id : null;
}

export async function createUser(username, password) {
  try {
    const hash = await argon2.hash(password);

    let user = db.prepare(`SELECT id, username, role FROM users WHERE username = ?`).get(username);
    if (user) return user;

    db.prepare(`INSERT INTO users (username, password_hash) VALUES (?, ?)`).run(username, hash);

    return db.prepare(`SELECT id, username, role FROM users WHERE username = ?`).get(username);
  } catch (e) {
    console.error("Błąd createUser:", e);
    return null;
  }
}

/**
 * Pobiera użytkownika po nazwie
 * @param {string} username
 * @returns {object|null} {id, username, role} lub null
 */
export function getUserByUsername(username) {
  return db.prepare(`
    SELECT id, username, role FROM users WHERE username = ?
  `).get(username);
}

export function getUserById(id) {
  return db.prepare(`
    SELECT id, username, role FROM users WHERE id = ?;
  `).get(id);
}