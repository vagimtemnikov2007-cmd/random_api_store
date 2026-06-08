import { Cart } from "./models.js";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

export function getCart() {
  return new Cart(readJson("chaosCart", []));
}

export function saveCart(cart) {
  localStorage.setItem("chaosCart", JSON.stringify(cart.items));
}

export function getUsers() {
  return readJson("chaosUsers", []);
}

export function saveUsers(users) {
  localStorage.setItem("chaosUsers", JSON.stringify(users));
}

export function getCurrentUser() {
  return readJson("chaosCurrentUser", null);
}

export function setCurrentUser(user) {
  localStorage.setItem("chaosCurrentUser", JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem("chaosCurrentUser");
}
