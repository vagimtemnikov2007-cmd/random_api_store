import { renderHeader } from "./header.js";
import { getCart, saveCart } from "./storage.js";
import { BOXES, openRandomDrop } from "./dropApis.js";
import { renderDrop } from "./renderDrop.js";

renderHeader();

const params = new URLSearchParams(location.search);
const boxName = params.get("box") || "Mystery Box";
const box = BOXES.find(item => item.name === boxName) || BOXES.find(item => item.name === "Mystery Box") || BOXES[0];

const title = document.getElementById("openingTitle");
const subtitle = document.getElementById("openingSubtitle");
const status = document.getElementById("loadingStatus");
const result = document.getElementById("revealResult");
const stepConfirm = document.getElementById("stepConfirm");
const stepOpen = document.getElementById("stepOpen");
const stepReveal = document.getElementById("stepReveal");
const confirmOpenBtn = document.getElementById("confirmOpenBtn");
const crateBox = document.getElementById("crateBox");
const crateIcon = document.getElementById("crateIcon");
const slotMachine = document.getElementById("slotMachine");
const boxInfoName = document.getElementById("boxInfoName");
const boxInfoPrice = document.getElementById("boxInfoPrice");
const boxInfoType = document.getElementById("boxInfoType");
const reels = [
  document.getElementById("reel1"),
  document.getElementById("reel2"),
  document.getElementById("reel3")
];

const reelValues = [
  "404", "API", "GIF", "BTC", "NASA", "DOG", "SOUND", "VIDEO", "FACT", "ERROR", "DROP", "FOOD", "IMG", "???"
];

let reelTimer = null;
let isOpening = false;

function getBoxTypeLabel() {
  if (box.allowedTypes?.length) return box.allowedTypes.join(" / ");
  if (box.name.includes("Food")) return "food image";
  if (box.name.includes("Finance") || box.name.includes("Text")) return "text";
  if (box.name.includes("Mystery") || box.name.includes("Chaos")) return "mixed";
  return "random";
}

function initConfirmation() {
  title.textContent = `${box.icon} ${box.name}`;
  subtitle.textContent = "Покупка еще не запущена. Подтверди открытие, и ящик начнет анимацию.";
  status.textContent = "waiting for confirmation";
  boxInfoName.textContent = box.name;
  boxInfoPrice.textContent = `$${box.price}`;
  boxInfoType.textContent = getBoxTypeLabel();
  crateIcon.textContent = box.icon || "📦";
}

function startReels() {
  stopReels();
  reelTimer = setInterval(() => {
    reels.forEach(reel => {
      reel.textContent = reelValues[Math.floor(Math.random() * reelValues.length)];
    });
  }, 120);
}

function stopReels(drop) {
  if (reelTimer) clearInterval(reelTimer);
  reelTimer = null;

  if (!drop) return;
  reels[0].textContent = drop.type.toUpperCase();
  reels[1].textContent = drop.rarity.toUpperCase();
  reels[2].textContent = drop.source.toUpperCase().slice(0, 6);
}

async function openBox() {
  if (isOpening) return;
  isOpening = true;

  title.textContent = `${box.icon} Opening ${box.name}`;
  subtitle.textContent = "Покупка подтверждена. Сейчас API выберет случайный товар из этого бокса.";
  status.textContent = "connecting to random API...";
  confirmOpenBtn.disabled = true;
  confirmOpenBtn.textContent = "OPENING...";
  result.classList.add("hidden");
  slotMachine.classList.remove("hidden");
  crateBox.classList.add("opening");
  stepConfirm.classList.add("active");
  stepOpen.classList.add("active");
  stepReveal.classList.remove("active");

  startReels();

  const minAnimation = new Promise(resolve => setTimeout(resolve, 3000));
  const dropPromise = openRandomDrop(box);
  const [drop] = await Promise.all([dropPromise, minAnimation]);

  stopReels(drop);
  crateBox.classList.remove("opening");
  crateBox.classList.add("opened");

  const cart = getCart();
  cart.add(drop);
  saveCart(cart);
  localStorage.setItem("lastChaosDrop", JSON.stringify(drop));

  title.textContent = "Drop revealed";
  subtitle.textContent = "Товар сохранен в коллекцию.";
  status.textContent = "saved to collection";
  stepReveal.classList.add("active");
  result.innerHTML = renderDrop(drop);
  result.classList.remove("hidden");
  confirmOpenBtn.classList.add("hidden");
  renderHeader();
}

confirmOpenBtn.addEventListener("click", openBox);

initConfirmation();
