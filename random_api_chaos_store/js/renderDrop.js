export function renderDrop(drop) {
  const safeTitle = escapeHtml(drop.title || "Unknown Drop");
  const safeDesc = escapeHtml(drop.description || "");
  const safeSource = escapeHtml(drop.source || "unknown");
  const safeRarity = escapeHtml(drop.rarity || "Common");
  const safeType = escapeHtml(drop.type || "text");
  const safeContent = escapeAttribute(drop.content || "");

  let media = "";

  if ((drop.type === "image" || drop.type === "gif") && safeContent) {
    media = `
      <img src="${safeContent}" alt="${safeTitle}" loading="lazy" referrerpolicy="no-referrer" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')">
      <p class="drop-text media-error hidden">Файл не загрузился в карточке. Попробуй открыть его напрямую.</p>
      <a class="media-link" href="${safeContent}" target="_blank" rel="noopener noreferrer">Открыть файл</a>
    `;
  } else if (drop.type === "video") {
    media = `
      <video src="${safeContent}" controls preload="metadata" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')"></video>
      <p class="drop-text media-error hidden">Видео не загрузилось в карточке. Попробуй открыть файл напрямую.</p>
      <a class="media-link" href="${safeContent}" target="_blank" rel="noopener noreferrer">Открыть файл</a>
    `;
  } else if (drop.type === "audio") {
    media = `
      <audio src="${safeContent}" controls preload="metadata" onerror="this.classList.add('hidden');this.nextElementSibling.classList.remove('hidden')"></audio>
      <p class="drop-text media-error hidden">Аудио не загрузилось в карточке. Попробуй открыть файл напрямую.</p>
      <a class="media-link" href="${safeContent}" target="_blank" rel="noopener noreferrer">Открыть файл</a>
    `;
  } else {
    media = `<p class="drop-text">${escapeHtml(drop.content || "Пустой ответ")}</p>`;
  }

  return `
    <div class="drop-render">
      <div class="drop-title">${safeTitle}</div>
      <p>${safeDesc}</p>
      ${media}
      <p class="drop-meta">type: ${safeType} • rarity: ${safeRarity} • source: ${safeSource}</p>
      <p class="price">$${drop.price}</p>
    </div>
  `;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(text) {
  return escapeHtml(text).replaceAll("`", "&#096;");
}
