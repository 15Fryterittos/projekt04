import crypto from "node:crypto";

const sessions = new Map();

export function createSession(userId, res) {
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, userId);

  res.cookie("session_id", sessionId, { httpOnly: true });
}

export function deleteSession(req, res) {
  const sessionId = req.cookies?.session_id;
  if (sessionId) {
    sessions.delete(sessionId);
  }
  res.clearCookie("session_id");
}

export function getUserIdFromSession(req) {
  const sessionId = req.cookies?.session_id;
  if (!sessionId) return null;
  return sessions.get(sessionId) || null;
}