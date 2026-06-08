import { renderHeader } from "./header.js";
import { getCart, saveCart } from "./storage.js";
import { renderDrop } from "./renderDrop.js";

renderHeader();

const cartItems = document.getElementById("cartItems");
const total = document.getElementById("total");
const clearBtn = document.getElementById("clearBtn");
const searchInput = document.getElementById("collectionSearch");
const typeFilter = document.getElementById("typeFilter");
const sortMode = document.getElementById("sortMode");

const rarityRank = {
  Legendary: 6,
  Epic: 5,
  Rare: 4,
  Common: 3,
  Cursed: 2
};

function populateTypeFilter(cart) {
  const current = typeFilter.value || "all";
  const types = [...new Set(cart.items.map(item => item.drop.type).filter(Boolean))].sort();
  typeFilter.innerHTML = `<option value="all">Все типы</option>${types.map(type => `<option value="${type}">${type}</option>`).join("")}`;
  typeFilter.value = types.includes(current) ? current : "all";
}

function getVisibleItems(cart) {
  const query = searchInput.value.trim().toLowerCase();
  const type = typeFilter.value;

  return cart.items
    .filter(item => {
      const drop = item.drop;
      const haystack = `${drop.title} ${drop.type} ${drop.rarity} ${drop.source} ${drop.description} ${drop.content}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const matchesType = type === "all" || drop.type === type;
      return matchesQuery && matchesType;
    })
    .sort((a, b) => {
      if (sortMode.value === "price") return Number(b.drop.price || 0) - Number(a.drop.price || 0);
      if (sortMode.value === "rarity") return (rarityRank[b.drop.rarity] || 0) - (rarityRank[a.drop.rarity] || 0);
      return 0;
    });
}

function render() {
  const cart = getCart();
  populateTypeFilter(cart);

  if (cart.items.length === 0) {
    cartItems.innerHTML = `<p class="empty-state">Коллекция пустая. Вернись на рынок и купи закрытый бокс.</p>`;
    total.textContent = "Итого: $0";
    clearBtn.disabled = true;
    return;
  }

  clearBtn.disabled = false;
  const items = getVisibleItems(cart);

  if (items.length === 0) {
    cartItems.innerHTML = `<p class="empty-state">По фильтрам ничего не найдено.</p>`;
  } else {
    cartItems.innerHTML = items.map(item => `
      <article class="collection-card">
        ${renderDrop(item.drop)}
      </article>
    `).join("");
  }

  total.textContent = `Показано: ${items.length} из ${cart.items.length} • всего потрачено: $${cart.getTotal()}`;
}

clearBtn.onclick = () => {
  const cart = getCart();
  cart.clear();
  saveCart(cart);
  renderHeader();
  render();
};

searchInput.addEventListener("input", render);
typeFilter.addEventListener("change", render);
sortMode.addEventListener("change", render);

render();
