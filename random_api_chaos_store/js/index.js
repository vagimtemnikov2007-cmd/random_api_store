import { renderHeader } from "./header.js";
import { BOXES } from "./dropApis.js";

renderHeader();

const productShelf = document.getElementById("productShelf");
const featuredBox = document.getElementById("featuredBox");
const featuredBuyBtn = document.getElementById("featuredBuyBtn");
const randomBoxBtn = document.getElementById("randomBoxBtn");
const lastDrop = document.getElementById("lastDrop");
const searchInput = document.getElementById("boxSearch");
const categorySelect = document.getElementById("boxCategory");
const marketStats = document.getElementById("marketStats");

const BOX_META = {
  "Animal Box": {
    category: "media",
    label: "животные",
    hint: "картинки, звуки и факты",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80"
  },
  "Text Box": {
    category: "knowledge",
    label: "тексты",
    hint: "шутки, факты и советы",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80"
  },
  "Image Box": {
    category: "media",
    label: "картинки",
    hint: "фото, аватары и комиксы",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80"
  },
  "GIF Box": {
    category: "media",
    label: "gif",
    hint: "живые GIF-дропы",
    image: "https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif"
  },
  "Finance Box": {
    category: "knowledge",
    label: "финансы",
    hint: "курсы валют и крипта",
    image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80"
  },
  "World Box": {
    category: "world",
    label: "мир",
    hint: "страны, погода и время",
    image: "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=600&q=80"
  },
  "Space Box": {
    category: "world",
    label: "космос",
    hint: "NASA, ISS и запуски",
    image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80"
  },
  "Chaos Box": {
    category: "chaos",
    label: "хаос",
    hint: "ошибки и странные файлы",
    image: "https://http.cat/418"
  },
  "Meme Box": {
    category: "media",
    label: "мемы",
    hint: "мемы, GIF и шутки",
    image: "https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif"
  },
  "Food Box": {
    category: "media",
    label: "еда",
    hint: "блюда и коктейли",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80"
  },
  "Knowledge Box": {
    category: "knowledge",
    label: "знания",
    hint: "trivia, книги и факты",
    image: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=600&q=80"
  },
  "Art Box": {
    category: "media",
    label: "арт",
    hint: "музеи, книги и карты",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80"
  },
  "Anime Box": {
    category: "media",
    label: "anime",
    hint: "аниме и GIF",
    image: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80"
  },
  "Audio Box": {
    category: "media",
    label: "звук",
    hint: "аудио-дропы",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=600&q=80"
  },
  "Video Box": {
    category: "media",
    label: "видео",
    hint: "видео и файлы",
    image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=600&q=80"
  },
  "Mystery Box": {
    category: "chaos",
    label: "mystery",
    hint: "все источники сразу",
    image: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=600&q=80"
  }
};

let selectedBox = BOXES[0];

function getMeta(box) {
  return BOX_META[box.name] || {
    category: "chaos",
    label: "random",
    hint: "случайный API",
    image: "https://picsum.photos/seed/oddity-market/600/420"
  };
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function productCard(box) {
  const meta = getMeta(box);
  const selectedClass = box.name === selectedBox.name ? " selected" : "";

  return `
    <article class="product-card${selectedClass}" data-box="${escapeHtml(box.name)}">
      <div class="product-image">
        <img src="${escapeHtml(meta.image)}" alt="${escapeHtml(box.name)}" loading="lazy" referrerpolicy="no-referrer">
      </div>
      <div class="product-info">
        <span class="box-tag">${escapeHtml(meta.label)}</span>
        <h3>${box.icon} ${escapeHtml(box.name)}</h3>
        <p>${escapeHtml(meta.hint)}</p>
      </div>
      <div class="product-bottom">
        <p class="price">$${box.price}</p>
      </div>
      <button class="btn buy-btn" data-box="${escapeHtml(box.name)}">BUY & OPEN</button>
    </article>
  `;
}

function getFilteredBoxes() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categorySelect.value;

  return BOXES.filter(box => {
    const meta = getMeta(box);
    const haystack = `${box.name} ${meta.label} ${meta.hint} ${meta.category}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesCategory = category === "all" || meta.category === category;
    return matchesQuery && matchesCategory;
  });
}

function renderShelf() {
  const boxes = getFilteredBoxes();
  marketStats.textContent = `${boxes.length} из ${BOXES.length} боксов`;

  if (!boxes.some(box => box.name === selectedBox.name)) {
    selectedBox = boxes[0] || BOXES[0];
  }

  productShelf.innerHTML = boxes.length
    ? renderConveyor(boxes)
    : `<div class="empty-state">Ничего не найдено. Попробуй другой запрос или категорию.</div>`;

  renderFeatured();
}

function renderConveyor(boxes) {
  return [0, 1, 2].map(index => {
    const laneBoxes = boxes.filter((_, boxIndex) => boxIndex % 3 === index);
    const uniqueLaneBoxes = laneBoxes.length ? laneBoxes : boxes;
    const repeated = repeatLane(uniqueLaneBoxes, uniqueLaneBoxes.length <= 2 ? 7 : 5);
    const directionClass = index === 1 ? "down" : "up";
    const speedClass = index === 2 ? "slow" : "";

    return `
      <div class="conveyor-lane ${directionClass} ${speedClass}">
        ${repeated.map(productCard).join("")}
      </div>
    `;
  }).join("");
}

function repeatLane(boxes, repeatCount) {
  return Array.from({ length: repeatCount }, (_, repeatIndex) => {
    const offset = repeatIndex % boxes.length;
    return [...boxes.slice(offset), ...boxes.slice(0, offset)];
  }).flat();
}

function renderFeatured() {
  const meta = getMeta(selectedBox);

  featuredBox.innerHTML = `
    <div class="machine-image">
      <img src="${escapeHtml(meta.image)}" alt="${escapeHtml(selectedBox.name)}" referrerpolicy="no-referrer">
    </div>
    <div class="machine-copy">
      <span class="box-tag">${escapeHtml(meta.label)}</span>
      <h2>${selectedBox.icon} ${escapeHtml(selectedBox.name)}</h2>
      <p>${escapeHtml(meta.hint)}. Нажми покупку, и отдельная страница откроет реальный случайный дроп из этого бокса.</p>
    </div>
    <div class="machine-stats">
      <div><span>Цена</span><b>$${selectedBox.price}</b></div>
      <div><span>Тип</span><b>${escapeHtml(meta.label)}</b></div>
    </div>
  `;
}

function buyBox(boxName) {
  location.href = `opening.html?box=${encodeURIComponent(boxName)}`;
}

function selectBox(boxName) {
  const box = BOXES.find(item => item.name === boxName);
  if (!box) return;
  selectedBox = box;
  renderShelf();
}

function selectRandomBox() {
  const boxes = getFilteredBoxes();
  selectedBox = boxes[Math.floor(Math.random() * boxes.length)] || BOXES[0];
  renderShelf();
}

function renderLastDrop() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem("lastChaosDrop") || "null");
  } catch {
    localStorage.removeItem("lastChaosDrop");
  }

  if (!saved) {
    lastDrop.innerHTML = `<p>Последний дроп появится здесь после открытия бокса.</p>`;
    return;
  }

  lastDrop.innerHTML = `
    <div class="mini-last">
      <h3>${escapeHtml(saved.title)}</h3>
      <p>type: ${escapeHtml(saved.type)} • rarity: ${escapeHtml(saved.rarity)}</p>
      <a class="btn secondary" href="cart.html">В коллекцию</a>
    </div>
  `;
}

document.body.addEventListener("click", event => {
  const buyBtn = event.target.closest(".buy-btn");
  if (buyBtn) {
    buyBox(buyBtn.dataset.box);
    return;
  }

  const card = event.target.closest(".product-card");
  if (card) selectBox(card.dataset.box);
});

featuredBuyBtn.addEventListener("click", () => buyBox(selectedBox.name));
randomBoxBtn.addEventListener("click", selectRandomBox);
searchInput.addEventListener("input", renderShelf);
categorySelect.addEventListener("change", renderShelf);

renderShelf();
renderLastDrop();
