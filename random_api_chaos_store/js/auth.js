import { User } from "./models.js";
import { getUsers, saveUsers, setCurrentUser } from "./storage.js";
import { renderHeader } from "./header.js";

renderHeader();

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

loginTab.onclick = () => {
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
};

registerTab.onclick = () => {
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
};

registerForm.onsubmit = event => {
  event.preventDefault();
  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value.trim();

  if (!email.includes("@")) return alert("Некорректный email");
  if (password.length < 6) return alert("Пароль минимум 6 символов");

  const users = getUsers();
  if (users.some(u => u.email === email)) return alert("Такой пользователь уже есть");

  const user = new User(email, password, name || "Websurfer");
  users.push(user);
  saveUsers(users);
  setCurrentUser(user);
  location.href = "index.html";
};

loginForm.onsubmit = event => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  const user = getUsers().find(u => u.email === email && u.password === password);
  if (!user) return alert("Неверный email или пароль");

  setCurrentUser(user);
  location.href = "index.html";
};
