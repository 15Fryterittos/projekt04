import { createSession, deleteSession,} from "../models/session.js";

import { createUser, validatePassword,} from "../models/user.js";

export function signup_get(req, res) {
  res.render("auth_signup", {
    title: "Rejestracja",
    errors: [],
  });
}

export async function signup_post(req, res) {
  const { username, password, password_confirm } = req.body;
  const errors = [];

  if (!username || username.length < 3) {
    errors.push("Login musi mieć co najmniej 3 znaki");
  }

  if (!password || password.length < 8) {
    errors.push("Hasło musi mieć co najmniej 8 znaków");
  }

  if (password !== password_confirm) {
    errors.push("Hasła nie są takie same");
  }

  if (errors.length > 0) {
    return res.render("auth_signup", {
      title: "Rejestracja",
      errors,
    });
  }

  const user = await createUser(username, password);

  if (!user) {
    return res.render("auth_signup", {
      title: "Rejestracja",
      errors: ["Użytkownik o takim loginie już istnieje"],
    });
  }

  createSession(user.id, res);
  res.redirect("/");
}

export function login_get(req, res) {
  res.render("auth_login", {
    title: "Logowanie",
    errors: [],
    form: { action: "/auth/login" }
  });
}

export async function login_post(req, res) {
  const { username, password } = req.body;
  const errors = [];

  const userId = await validatePassword(username, password);

  if (!userId) {
  errors.push("Niepoprawny login lub hasło");
  return res.render("auth_login", {
    title: "Logowanie",
    errors,
    form: { action: "/auth/login" }
  });
}

  createSession(userId, res);
  res.redirect("/");
}

export function logout(req, res) {
  deleteSession(req, res);
  res.redirect("/");
}

export function login_required(req, res, next) {
  if (!res.locals.user) {
    return res.redirect("/auth/login");
  }
  next();
}

export default {
  signup_get,
  signup_post,
  login_get,
  login_post,
  logout,
  login_required,
};