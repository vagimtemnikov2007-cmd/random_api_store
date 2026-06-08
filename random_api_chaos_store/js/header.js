import { getCart, getCurrentUser, logout } from "./storage.js";

export function renderHeader() {
  const header = document.getElementById("header");
  const cart = getCart();
  const user = getCurrentUser();

  header.innerHTML = `
    <div class="logo">
      <span class="logo-mark"></span>
      <span class="logo-copy">
        <b>ODDITY MARKET</b>
        <small>Curious finds. Unexpected joy.</small>
      </span>
    </div>
    <nav class="nav">
      <a href="index.html">HOME</a>
      <a href="cart.html">COLLECTION (${cart.getCount()})</a>
      ${user ? `<span>Hi, ${user.name}</span><button id="logoutBtn">LOG OUT</button>` : `<a href="auth.html">LOGIN</a>`}
    </nav>
  `;

  const btn = document.getElementById("logoutBtn");
  if (btn) btn.onclick = () => { logout(); location.reload(); };
}
