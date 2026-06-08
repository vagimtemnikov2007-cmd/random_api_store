import { Drop } from "./models.js";

const random = arr => arr[Math.floor(Math.random() * arr.length)];
const price = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const rarity = () => random(["Common", "Common", "Rare", "Epic", "Legendary", "Cursed"]);
const TYPE_LOCKED_FALLBACKS = {
  text: () => new Drop({
    title: "Fallback Text Drop",
    type: "text",
    rarity: "Cursed",
    source: "Local fallback",
    price: 0,
    description: "API не ответил нужным типом, поэтому бокс выдал безопасный текстовый дроп.",
    content: "The internet refused to cooperate, but this Text Box still only drops text."
  }),
  image: () => new Drop({
    title: "Fallback Image Drop",
    type: "image",
    rarity: "Cursed",
    source: "Local fallback",
    price: 0,
    description: "API не ответил нужным типом, поэтому бокс выдал безопасную картинку.",
    content: "https://http.cat/418"
  }),
  gif: () => new Drop({
    title: "Fallback GIF Drop",
    type: "gif",
    rarity: "Cursed",
    source: "Local fallback",
    price: 0,
    description: "API не ответил нужным типом, поэтому бокс выдал безопасный GIF.",
    content: curatedGif("meme")
  }),
  audio: () => new Drop({
    title: "Fallback Audio Drop",
    type: "audio",
    rarity: "Cursed",
    source: "Local fallback",
    price: 0,
    description: "API не ответил нужным типом, поэтому бокс выдал безопасный звук.",
    content: "https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3"
  }),
  video: () => new Drop({
    title: "Fallback Video Drop",
    type: "video",
    rarity: "Cursed",
    source: "Local fallback",
    price: 0,
    description: "API не ответил нужным типом, поэтому бокс выдал безопасное видео.",
    content: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
  })
};

async function json(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeUrl(url) {
  if (!url) throw new Error("API did not return a media URL");
  return String(url).replace(/^\/\//, "https://").replace(/^http:\/\//i, "https://");
}

function getPathExtension(url) {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    const match = pathname.match(/\.([a-z0-9]+)$/);
    return match ? match[1] : "";
  } catch {
    const clean = String(url).split(/[?#]/)[0].toLowerCase();
    const match = clean.match(/\.([a-z0-9]+)$/);
    return match ? match[1] : "";
  }
}

function hasExtension(url, extensions) {
  return extensions.includes(getPathExtension(url));
}

function inferMediaType(url, fallback = "image") {
  const ext = getPathExtension(url);
  if (["mp4", "webm", "mov"].includes(ext)) return "video";
  if (["mp3", "wav", "ogg", "m4a"].includes(ext)) return "audio";
  if (ext === "gif") return "gif";
  if (["jpg", "jpeg", "png", "webp", "avif"].includes(ext)) return "image";
  return fallback;
}

const CURATED_GIFS = {
  meme: [
    "https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif",
    "https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif",
    "https://media.giphy.com/media/3o7aCTPPm4OHfRLSH6/giphy.gif"
  ],
  reaction: [
    "https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif",
    "https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif",
    "https://media.giphy.com/media/6nWhy3ulBL7GSCvKw6/giphy.gif"
  ],
  cat: [
    "https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif",
    "https://media.giphy.com/media/VbnUQpnihPSIgIXuZv/giphy.gif",
    "https://media.giphy.com/media/mlvseq9yvZhba/giphy.gif"
  ],
  anime: [
    "https://media.giphy.com/media/10I75bQ3j4OO3K/giphy.gif",
    "https://media.giphy.com/media/13Uqp5IGFpmDle/giphy.gif",
    "https://media.giphy.com/media/11KzOet1ElBDz2/giphy.gif"
  ]
};

function curatedGif(tag) {
  const lowerTag = String(tag).toLowerCase();
  const key = Object.keys(CURATED_GIFS).find(item => lowerTag.includes(item)) || "meme";
  return random(CURATED_GIFS[key]);
}

function decodeHtml(text) {
  return String(text || "")
    .replace(/&quot;/g, "\"")
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(x?[0-9a-f]+);/gi, (_, value) => {
      const code = value.startsWith("x") ? parseInt(value.slice(1), 16) : parseInt(value, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    });
}

function fallbackError(source, err) {
  const codes = [400, 401, 403, 404, 418, 429, 500, 502, 503];
  const code = random(codes);

  if (String(source).toLowerCase().includes("gif")) {
    const fallbackGifs = [
      "https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif",
      "https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif",
      "https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif",
      "https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif"
    ];

    return new Drop({
      title: `${code} GIF Error`,
      type: "gif",
      rarity: "Cursed",
      source,
      price: price(1, 999),
      description: "API сломался, но GIF Box всё равно отдаёт GIF, а не картинку.",
      content: random(fallbackGifs),
      meta: { error: String(err.message || err) }
    });
  }

  return new Drop({
    title: `${code} ${code === 404 ? "Not Found" : "Internet Error"}`,
    type: "image",
    rarity: "Cursed",
    source,
    price: price(1, 999),
    description: "Даже ошибка считается товаром.",
    content: `https://http.cat/${code}`,
    meta: { error: String(err.message || err) }
  });
}

export const BOXES = [
  { name: "Animal Box", icon: "🐾", price: 35, pool: [cat, dog, fox, duck, randomDogFile, shibe, pokemon, pokemonCry, catFact, dogFact] },
  { name: "Text Box", icon: "📜", price: 15, allowedTypes: ["text"], pool: [uselessFact, advice, dadJoke, joke, kanye, bored, numbersFact, catFact, dogFact, openTrivia] },
  { name: "Image Box", icon: "🖼️", price: 45, allowedTypes: ["image"], pool: [cat, dog, fox, duck, waifu, httpCat, httpDog, pokemon, randomUser, picsumPhoto, robohashAvatar, diceBearAvatar, xkcdComic] },
  { name: "GIF Box", icon: "🎞️", price: 50, allowedTypes: ["gif"], pool: [giphyGif, tenorGif, randomDogGif, memeGif, giphyReactionGif, giphyCatGif, giphyAnimeGif] },
  { name: "Finance Box", icon: "💰", price: 80, pool: [usdKzt, eurUsd, bitcoin, ethereum, dogecoin] },
  { name: "World Box", icon: "🌍", price: 40, pool: [country, flag, ipInfo, timeApi, university, weatherNow] },
  { name: "Space Box", icon: "🚀", price: 70, pool: [nasaApod, issPosition, astronautCount, spaceLaunch] },
  { name: "Chaos Box", icon: "💀", price: 99, pool: [httpCat, httpDog, errorText, randomDogFile, kanye, pokemonCry, screamerLite, playingCard, openTrivia, robohashAvatar] },
  { name: "Meme Box", icon: "😂", price: 55, pool: [meme, meme67, memeGif, dadJoke, joke, uselessFact] },
  { name: "Food Box", icon: "🍜", price: 45, pool: [randomMeal, randomCocktail, dummyRecipe, openFoodFactsProduct, foodishImage, coffeeImage] },
  { name: "Knowledge Box", icon: "🧠", price: 35, pool: [openTrivia, openLibraryBook, catFact, dogFact, numbersFact] },
  { name: "Art Box", icon: "🎨", price: 60, pool: [artInstitute, xkcdComic, openLibraryBook, picsumPhoto, diceBearAvatar, playingCard] },
  { name: "Anime Box", icon: "🌸", price: 50, pool: [waifu, animeInfo, giphyAnimeGif] },
  { name: "Audio Box", icon: "🔊", price: 65, allowedTypes: ["audio"], pool: [pokemonCry, animalSound, xenoCantoBirdAudio, internetArchiveAudio, soundHelixAudio, sampleAudio] },
  { name: "Video Box", icon: "📼", price: 75, allowedTypes: ["video"], pool: [sampleVideo, randomDogFile, internetArchiveVideo, nasaVideo, sampleVideoLibrary] },
  { name: "Mystery Box", icon: "📦", price: 25, pool: [] }
];
BOXES[BOXES.length - 1].pool = BOXES.flatMap(b => b.pool).filter(Boolean);

export async function openRandomDrop(box) {
  const errors = [];
  const maxAttempts = box.allowedTypes ? Math.max(8, box.pool.length) : 1;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const fn = random(box.pool);
    try {
      const drop = await fn();
      if (!box.allowedTypes || box.allowedTypes.includes(drop.type)) {
        drop.price = box.price + price(0, 120);
        return drop;
      }

      errors.push(new Error(`${box.name} rejected ${drop.type} drop from ${drop.source}`));
    } catch (err) {
      errors.push(err);
    }
  }

  const fallback = createFallbackForBox(box, errors.at(-1));
  fallback.price = box.price + price(0, 120);
  return fallback;
}

function createFallbackForBox(box, err) {
  const fallbackType = box.allowedTypes?.[0];
  if (fallbackType && TYPE_LOCKED_FALLBACKS[fallbackType]) {
    const drop = TYPE_LOCKED_FALLBACKS[fallbackType]();
    drop.meta = { error: String(err?.message || err || "No valid drop type returned") };
    return drop;
  }

  return fallbackError(box.name, err || new Error("API did not return a valid drop"));
}

async function cat() {
  const data = await json("https://api.thecatapi.com/v1/images/search");
  return new Drop({ title: "Unknown Internet Cat", type: "image", rarity: rarity(), source: "TheCatAPI", price: 0, description: "Кот, которого ты купил, не зная его лица.", content: normalizeUrl(data[0]?.url) });
}
async function dog() {
  const data = await json("https://dog.ceo/api/breeds/image/random");
  return new Drop({ title: "Random Dog", type: "image", rarity: rarity(), source: "Dog CEO", price: 0, description: "Собака из глубин открытого API.", content: normalizeUrl(data.message) });
}
async function fox() {
  const data = await json("https://randomfox.ca/floof/");
  return new Drop({ title: "Random Fox", type: "image", rarity: rarity(), source: "RandomFox", price: 0, description: "Лиса, которую никто не заказывал, но все получили.", content: normalizeUrl(data.image) });
}
async function duck() {
  const data = await json("https://random-d.uk/api/random");
  return new Drop({ title: "Random Duck", type: "image", rarity: rarity(), source: "Random Duck", price: 0, description: "Утка как цифровой актив.", content: normalizeUrl(data.url) });
}
async function randomDogFile() {
  const data = await json("https://random.dog/woof.json");
  const url = normalizeUrl(data.url);
  const type = inferMediaType(url);
  return new Drop({ title: "Random Dog File", type, rarity: rarity(), source: "random.dog", price: 0, description: "Может быть картинкой, GIF или видео. В GIF Box не используется, чтобы не выпадали обычные картинки.", content: url });
}

async function randomDogGif() {
  for (let i = 0; i < 10; i++) {
    const data = await json("https://random.dog/woof.json");
    const url = normalizeUrl(data.url);
    if (hasExtension(url, ["gif"])) {
      return new Drop({
        title: "Dog GIF",
        type: "gif",
        rarity: rarity(),
        source: "random.dog",
        price: 0,
        description: "Настоящий GIF из random.dog. Если random.dog отдаёт jpg/mp4 — мы его пропускаем.",
        content: url
      });
    }
  }

  throw new Error("random.dog did not return GIF after 10 tries");
}

async function giphyGifByTag(tag, title = "Giphy GIF") {
  const apiKey = "dc6zaTOxFJmzC";
  let url = "";

  try {
    const data = await json(`https://api.giphy.com/v1/gifs/random?api_key=${apiKey}&tag=${encodeURIComponent(tag)}&rating=pg-13`);
    url = data.data?.images?.original?.url || data.data?.images?.fixed_height?.url || "";
  } catch {
    url = curatedGif(tag);
  }

  if (!hasExtension(url, ["gif"])) url = curatedGif(tag);

  return new Drop({
    title,
    type: "gif",
    rarity: rarity(),
    source: "Giphy GIF",
    price: 0,
    description: `GIF по тегу: ${tag}.`,
    content: normalizeUrl(url)
  });
}

async function giphyGif() {
  return giphyGifByTag(random(["meme", "internet", "weird", "funny", "retro", "computer"]), "Random Giphy GIF");
}

async function giphyReactionGif() {
  return giphyGifByTag(random(["reaction", "shocked", "bruh", "confused", "laughing"]), "Reaction GIF");
}

async function giphyCatGif() {
  return giphyGifByTag(random(["cat", "cat meme", "funny cat"]), "Cat GIF");
}

async function giphyAnimeGif() {
  return giphyGifByTag(random(["anime", "anime reaction", "anime meme"]), "Anime GIF");
}

async function tenorGif() {
  const key = "LIVDSRZULELA";
  const query = random(["meme", "reaction", "cat", "weird", "funny", "internet"]);
  let url = "";

  try {
    const data = await json(`https://tenor.googleapis.com/v2/search?q=${encodeURIComponent(query)}&key=${key}&limit=20&media_filter=gif&contentfilter=medium`);
    const item = random(data.results || []);
    url = item?.media_formats?.gif?.url || "";
  } catch {
    url = curatedGif(query);
  }

  if (!hasExtension(url, ["gif"])) url = curatedGif(query);

  return new Drop({
    title: "Tenor GIF",
    type: "gif",
    rarity: rarity(),
    source: "Tenor GIF",
    price: 0,
    description: `Настоящий GIF из Tenor по запросу: ${query}.`,
    content: normalizeUrl(url)
  });
}
async function shibe() {
  try {
    const data = await json("https://shibe.online/api/shibes?count=1&urls=true&httpsUrls=true");
    return new Drop({ title: "Shibe", type: "image", rarity: rarity(), source: "Shibe API", price: 0, description: "Сиба из старого интернета.", content: normalizeUrl(data[0]) });
  } catch {
    return dog();
  }
}
async function pokemon() {
  const id = price(1, 1010);
  const data = await json(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const content = data.sprites.other["official-artwork"].front_default || data.sprites.front_default;
  return new Drop({ title: data.name, type: "image", rarity: rarity(), source: "PokéAPI", price: 0, description: `Покемон #${id}.`, content: normalizeUrl(content), meta: { height: data.height, weight: data.weight } });
}
async function pokemonCry() {
  const id = price(1, 1010);
  const data = await json(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const content = data.cries?.latest || data.cries?.legacy;
  if (!content) throw new Error("PokéAPI did not return an audio file");
  return new Drop({ title: `${data.name} cry`, type: "audio", rarity: rarity(), source: "PokéAPI", price: 0, description: "Звук покемона.", content: normalizeUrl(content) });
}
async function uselessFact() {
  const data = await json("https://uselessfacts.jsph.pl/api/v2/facts/random");
  return new Drop({ title: "Useless Fact", type: "text", rarity: rarity(), source: "Useless Facts", price: 0, description: "Бесполезное знание.", content: data.text });
}
async function advice() {
  const data = await json("https://api.adviceslip.com/advice");
  return new Drop({ title: "Advice Slip", type: "text", rarity: rarity(), source: "Advice Slip", price: 0, description: "Совет из интернета.", content: data.slip.advice });
}
async function dadJoke() {
  const data = await json("https://icanhazdadjoke.com/", { headers: { Accept: "application/json" } });
  return new Drop({ title: "Dad Joke", type: "text", rarity: rarity(), source: "icanhazdadjoke", price: 0, description: "Очень батина шутка.", content: data.joke });
}
async function joke() {
  const data = await json("https://official-joke-api.appspot.com/random_joke");
  return new Drop({ title: "Two-Part Joke", type: "text", rarity: rarity(), source: "Official Joke API", price: 0, description: data.setup, content: data.punchline });
}
async function kanye() {
  const data = await json("https://api.kanye.rest/");
  return new Drop({ title: "Kanye Quote", type: "text", rarity: "Cursed", source: "kanye.rest", price: 0, description: "Фраза из странного угла интернета.", content: data.quote });
}
async function bored() {
  const data = await json("https://www.boredapi.com/api/activity");
  return new Drop({ title: "Random Activity", type: "text", rarity: rarity(), source: "Bored API", price: 0, description: "Интернет решил, чем тебе заняться.", content: data.activity });
}
async function numbersFact() {
  const n = price(1, 9999);
  const text = await fetch(`https://numbersapi.com/${n}/trivia`).then(r => r.text());
  return new Drop({ title: `Number ${n}`, type: "text", rarity: rarity(), source: "Numbers API", price: 0, description: "Факт о числе.", content: text });
}
async function catFact() {
  const data = await json("https://catfact.ninja/fact");
  return new Drop({ title: "Cat Fact", type: "text", rarity: rarity(), source: "Cat Fact Ninja", price: 0, description: "Кошачий факт из отдельного API.", content: data.fact });
}
async function dogFact() {
  const data = await json("https://dogapi.dog/api/v2/facts");
  const fact = data.data?.[0]?.attributes?.body;
  if (!fact) throw new Error("Dog Facts API did not return a fact");
  return new Drop({ title: "Dog Fact", type: "text", rarity: rarity(), source: "Dog API", price: 0, description: "Собачий факт из отдельного API.", content: fact });
}
async function openTrivia() {
  const data = await json("https://opentdb.com/api.php?amount=1&type=multiple");
  const item = data.results?.[0];
  if (!item) throw new Error("Open Trivia DB did not return a question");
  const answers = [...item.incorrect_answers, item.correct_answer].map(decodeHtml);
  return new Drop({
    title: decodeHtml(item.category || "Trivia Question"),
    type: "text",
    rarity: item.difficulty === "hard" ? "Epic" : rarity(),
    source: "Open Trivia DB",
    price: 0,
    description: decodeHtml(item.question),
    content: `Correct answer: ${decodeHtml(item.correct_answer)}. Options: ${answers.join(" / ")}`
  });
}
async function ipInfo() {
  try {
    const data = await json("https://ipapi.co/json/");
    return new Drop({ title: "Your Network Ghost", type: "text", rarity: "Rare", source: "ipapi", price: 0, description: "Публичная информация по текущему IP.", content: `${data.city || "Unknown city"}, ${data.country_name || "Unknown country"}. ISP: ${data.org || "unknown"}` });
  } catch {
    return new Drop({ title: "Network Shadow", type: "text", rarity: "Rare", source: "Local fallback", price: 0, description: "IP API сейчас недоступен или ограничил запросы.", content: "Public IP source is temporarily rate limited." });
  }
}
async function waifu() {
  try {
    const data = await json("https://api.waifu.pics/sfw/waifu");
    return new Drop({ title: "Anime Image", type: "image", rarity: rarity(), source: "waifu.pics", price: 0, description: "Случайная SFW аниме-картинка.", content: normalizeUrl(data.url) });
  } catch {
    const data = await json("https://nekos.best/api/v2/neko");
    return new Drop({ title: "Anime Image", type: "image", rarity: rarity(), source: "nekos.best", price: 0, description: "Случайная SFW аниме-картинка.", content: normalizeUrl(data.results?.[0]?.url) });
  }
}
async function picsumPhoto() {
  const seed = crypto.randomUUID();
  return new Drop({ title: "Random Picsum Photo", type: "image", rarity: rarity(), source: "Lorem Picsum", price: 0, description: "Случайная фотография по seed из Picsum.", content: `https://picsum.photos/seed/${seed}/900/600` });
}
async function robohashAvatar() {
  const seed = crypto.randomUUID();
  return new Drop({ title: "Robohash Avatar", type: "image", rarity: rarity(), source: "Robohash", price: 0, description: "Сгенерированный аватар по случайному seed.", content: `https://robohash.org/${seed}.png?size=600x600&set=set1` });
}
async function diceBearAvatar() {
  const seed = crypto.randomUUID();
  const style = random(["bottts", "pixel-art", "identicon", "adventurer", "thumbs"]);
  return new Drop({ title: "DiceBear Avatar", type: "image", rarity: rarity(), source: "DiceBear", price: 0, description: `SVG-аватар в стиле ${style}.`, content: `https://api.dicebear.com/8.x/${style}/svg?seed=${seed}` });
}
async function xkcdComic() {
  const latest = await json("https://xkcd.com/info.0.json");
  const id = price(1, latest.num);
  const data = await json(`https://xkcd.com/${id}/info.0.json`);
  return new Drop({ title: `xkcd #${data.num}: ${data.safe_title}`, type: "image", rarity: rarity(), source: "xkcd", price: 0, description: data.alt || "Random xkcd comic.", content: normalizeUrl(data.img) });
}
async function artInstitute() {
  const query = random(["cat", "city", "space", "flower", "portrait", "sea", "music", "night"]);
  const data = await json(`https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=20&fields=id,title,image_id,artist_display`);
  const item = random((data.data || []).filter(art => art.image_id));
  if (!item) throw new Error("Art Institute API did not return an image");
  return new Drop({
    title: item.title || "Artwork",
    type: "image",
    rarity: "Rare",
    source: "Art Institute of Chicago",
    price: 0,
    description: item.artist_display || `Search query: ${query}`,
    content: `https://www.artic.edu/iiif/2/${item.image_id}/full/843,/0/default.jpg`
  });
}
async function openLibraryBook() {
  const query = random(["science", "fantasy", "history", "space", "design", "programming", "mystery"]);
  const data = await json(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=40`);
  const book = random((data.docs || []).filter(item => item.cover_i));
  if (!book) throw new Error("Open Library did not return a cover");
  return new Drop({
    title: book.title || "Unknown Book",
    type: "image",
    rarity: rarity(),
    source: "Open Library",
    price: 0,
    description: `${book.author_name?.[0] || "Unknown author"} • ${book.first_publish_year || "unknown year"}`,
    content: `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
  });
}
async function animeInfo() {
  const data = await json("https://api.jikan.moe/v4/random/anime");
  const anime = data.data;
  if (!anime) throw new Error("Jikan did not return anime data");
  const image = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url;
  return new Drop({
    title: anime.title || "Random Anime",
    type: image ? "image" : "text",
    rarity: anime.score >= 8 ? "Epic" : rarity(),
    source: "Jikan API",
    price: 0,
    description: `${anime.type || "anime"} • score: ${anime.score || "n/a"} • episodes: ${anime.episodes || "n/a"}`,
    content: image ? normalizeUrl(image) : anime.url
  });
}
async function httpCat() {
  const code = random([100, 200, 201, 301, 302, 400, 401, 403, 404, 418, 429, 500, 502, 503]);
  return new Drop({ title: `${code} HTTP Cat`, type: "image", rarity: code >= 400 ? "Cursed" : rarity(), source: "HTTP Cats", price: 0, description: "Ошибка как товар.", content: `https://http.cat/${code}` });
}
async function httpDog() {
  const code = random([100, 200, 201, 301, 302, 400, 401, 403, 404, 418, 429, 500, 502, 503]);
  return new Drop({ title: `${code} HTTP Dog`, type: "image", rarity: code >= 400 ? "Cursed" : rarity(), source: "HTTP Dogs", price: 0, description: "HTTP-статус в виде собаки.", content: `https://http.dog/${code}.jpg` });
}
async function randomUser() {
  const data = await json("https://randomuser.me/api/");
  const u = data.results[0];
  return new Drop({ title: `${u.name.first} ${u.name.last}`, type: "image", rarity: rarity(), source: "RandomUser", price: 0, description: `${u.location.country}, ${u.email}`, content: normalizeUrl(u.picture.large) });
}
const MEME_SUBREDDITS_67 = [
  "memes", "dankmemes", "me_irl", "wholesomememes", "ProgrammerHumor",
  "MinecraftMemes", "HistoryMemes", "PrequelMemes", "lotrmemes", "Animemes",
  "catmemes", "dogmemes", "ComedyCemetery", "terriblefacebookmemes", "okbuddyretard",
  "starterpacks", "AdviceAnimals", "MemeEconomy", "surrealmemes", "bonehurtingjuice",
  "comedyheaven", "2meirl4meirl", "linuxmemes", "pcmasterrace", "gamingmemes",
  "robloxmemes", "FortNiteBR", "terriblefandommemes", "HistoryAnimemes", "mathmemes",
  "physicsmemes", "chemistrymemes", "biologymemes", "engineeringmemes", "linguisticshumor",
  "geologymemes", "spaceporn", "nasa", "sciencememes", "medicalmemes",
  "schoolmemes", "collegehumor", "teacherhumor", "workmemes", "antimeme",
  "deepfriedmemes", "nukedmemes", "arabfunny", "ooer", "internet_funeral",
  "ShitPostCrusaders", "HistoryMemes", "SequelMemes", "raimimemes", "marvelmemes",
  "dccomicscirclejerk", "lotrmemes", "SkyrimMemes", "ElderScrolls", "terrariamemes",
  "StardewMemes", "tf2shitposterclub", "csgo", "valorantmemes", "leagueofmemes",
  "pokemonmemes", "zelda_memes"
];

async function meme() {
  const subreddit = random(MEME_SUBREDDITS_67);
  const data = await json(`https://meme-api.com/gimme/${subreddit}`);
  const url = normalizeUrl(data.url);
  const isGif = hasExtension(url, ["gif"]);
  return new Drop({
    title: data.title || "Random Meme",
    type: isGif ? "gif" : "image",
    rarity: rarity(),
    source: "Meme API",
    price: 0,
    description: `r/${data.subreddit || subreddit} • один из 67 мемных разделов`,
    content: url
  });
}

async function meme67() {
  return meme();
}

async function memeGif() {
  for (let i = 0; i < 12; i++) {
    const subreddit = random(MEME_SUBREDDITS_67);
    const data = await json(`https://meme-api.com/gimme/${subreddit}`);
    const url = normalizeUrl(data.url);
    if (hasExtension(url, ["gif"])) {
      return new Drop({
        title: data.title || "GIF Meme",
        type: "gif",
        rarity: rarity(),
        source: "Meme API",
        price: 0,
        description: `GIF-мем из r/${data.subreddit || subreddit}. JPG/PNG тут отбрасываются.`,
        content: url
      });
    }
  }

  return giphyGifByTag("meme", "GIF Meme Fallback");
}
async function randomMeal() {
  const data = await json("https://www.themealdb.com/api/json/v1/1/random.php");
  const meal = data.meals?.[0];
  if (!meal) throw new Error("TheMealDB did not return a meal");
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) ingredients.push(`${measure || ""} ${ingredient}`.trim());
  }
  return new Drop({
    title: meal.strMeal,
    type: "image",
    rarity: rarity(),
    source: "TheMealDB",
    price: 0,
    description: `${meal.strArea || "Unknown area"} • ${meal.strCategory || "Unknown category"} • ${ingredients.slice(0, 5).join(", ")}`,
    content: normalizeUrl(meal.strMealThumb)
  });
}
async function randomCocktail() {
  const data = await json("https://www.thecocktaildb.com/api/json/v1/1/random.php");
  const drink = data.drinks?.[0];
  if (!drink) throw new Error("TheCocktailDB did not return a drink");
  const ingredients = [];
  for (let i = 1; i <= 15; i++) {
    const ingredient = drink[`strIngredient${i}`];
    const measure = drink[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) ingredients.push(`${measure || ""} ${ingredient}`.trim());
  }
  return new Drop({
    title: drink.strDrink,
    type: "image",
    rarity: rarity(),
    source: "TheCocktailDB",
    price: 0,
    description: `${drink.strAlcoholic || "Drink"} • ${drink.strGlass || "glass"} • ${ingredients.slice(0, 5).join(", ")}`,
    content: normalizeUrl(drink.strDrinkThumb)
  });
}
async function dummyRecipe() {
  const id = price(1, 50);
  const recipe = await json(`https://dummyjson.com/recipes/${id}`);
  if (!recipe?.image) throw new Error("DummyJSON did not return a recipe image");

  return new Drop({
    title: recipe.name || `Recipe #${id}`,
    type: "image",
    rarity: rarity(),
    source: "DummyJSON Recipes",
    price: 0,
    description: `${recipe.cuisine || "Unknown cuisine"} • ${recipe.difficulty || "unknown difficulty"} • ${recipe.ingredients?.slice(0, 5).join(", ") || "recipe"}`,
    content: normalizeUrl(recipe.image)
  });
}
async function openFoodFactsProduct() {
  const data = await json("https://world.openfoodfacts.org/api/v2/search?sort_by=random&page_size=1&fields=product_name,image_front_url,brands,categories_tags");
  const product = data.products?.find(item => item.image_front_url);
  if (!product) throw new Error("Open Food Facts did not return a product image");

  return new Drop({
    title: product.product_name || "Random Food Product",
    type: "image",
    rarity: rarity(),
    source: "Open Food Facts",
    price: 0,
    description: `${product.brands || "Unknown brand"} • ${(product.categories_tags || []).slice(0, 3).map(item => item.replace(/^en:/, "")).join(", ") || "food product"}`,
    content: normalizeUrl(product.image_front_url)
  });
}
async function foodishImage() {
  const category = random(["pizza", "burger", "pasta", "rice", "dessert", "biryani", "dosa"]);
  const data = await json(`https://foodish-api.com/api/images/${category}`);
  if (!data.image) throw new Error("Foodish API did not return an image");

  return new Drop({
    title: `${category[0].toUpperCase()}${category.slice(1)} Drop`,
    type: "image",
    rarity: rarity(),
    source: "Foodish API",
    price: 0,
    description: `Random ${category} image from Foodish.`,
    content: normalizeUrl(data.image)
  });
}
async function coffeeImage() {
  const data = await json("https://coffee.alexflipnote.dev/random.json");
  if (!data.file) throw new Error("Coffee API did not return an image");

  return new Drop({
    title: "Random Coffee",
    type: "image",
    rarity: rarity(),
    source: "Random Coffee API",
    price: 0,
    description: "Coffee counts as a food-box survival item.",
    content: normalizeUrl(data.file)
  });
}
async function usdKzt() {
  const data = await json("https://api.exchangerate-api.com/v4/latest/USD");
  return new Drop({ title: "USD/KZT Rate", type: "text", rarity: "Rare", source: "ExchangeRate API", price: 0, description: "Курс доллара как товар.", content: `1 USD = ${data.rates.KZT} KZT` });
}
async function eurUsd() {
  const data = await json("https://api.exchangerate-api.com/v4/latest/EUR");
  return new Drop({ title: "EUR/USD Rate", type: "text", rarity: "Rare", source: "ExchangeRate API", price: 0, description: "Курс евро как предмет.", content: `1 EUR = ${data.rates.USD} USD` });
}
async function bitcoin() {
  const data = await json("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd");
  return new Drop({ title: "Bitcoin Price", type: "text", rarity: "Epic", source: "CoinGecko", price: 0, description: "Цифровой стресс.", content: `BTC = $${data.bitcoin.usd}` });
}
async function ethereum() {
  const data = await json("https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd");
  return new Drop({ title: "Ethereum Price", type: "text", rarity: "Epic", source: "CoinGecko", price: 0, description: "Газ, который нельзя вдохнуть.", content: `ETH = $${data.ethereum.usd}` });
}
async function dogecoin() {
  const data = await json("https://api.coingecko.com/api/v3/simple/price?ids=dogecoin&vs_currencies=usd");
  return new Drop({ title: "Dogecoin Price", type: "text", rarity: "Legendary", source: "CoinGecko", price: 0, description: "Мем стал экономикой.", content: `DOGE = $${data.dogecoin.usd}` });
}
async function country() {
  const all = await json("https://restcountries.com/v3.1/all?fields=name,flags,capital,population");
  const c = random(all);
  return new Drop({ title: c.name.common, type: "image", rarity: rarity(), source: "REST Countries", price: 0, description: `Capital: ${c.capital?.[0] || "unknown"}. Population: ${c.population}`, content: normalizeUrl(c.flags.png) });
}
async function flag() { return country(); }
async function timeApi() {
  const zones = ["Europe/Amsterdam", "Asia/Almaty", "America/New_York", "Asia/Tokyo", "Australia/Sydney"];
  const zone = random(zones);
  try {
    const data = await json(`https://worldtimeapi.org/api/timezone/${zone}`);
    return new Drop({ title: `Time in ${zone}`, type: "text", rarity: rarity(), source: "WorldTimeAPI", price: 0, description: "Время тоже можно выбить.", content: data.datetime });
  } catch {
    const now = new Date().toLocaleString("en-US", { timeZone: zone });
    return new Drop({ title: `Time in ${zone}`, type: "text", rarity: rarity(), source: "Browser Intl fallback", price: 0, description: "WorldTimeAPI сейчас недоступен, поэтому время посчитано браузером.", content: now });
  }
}
async function weatherNow() {
  const places = [
    { name: "London", latitude: 51.5072, longitude: -0.1276 },
    { name: "Almaty", latitude: 43.2389, longitude: 76.8897 },
    { name: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
    { name: "New York", latitude: 40.7128, longitude: -74.0060 },
    { name: "Sydney", latitude: -33.8688, longitude: 151.2093 }
  ];
  const place = random(places);
  const data = await json(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`);
  const current = data.current;
  if (!current) throw new Error("Open-Meteo did not return weather");
  return new Drop({
    title: `Weather in ${place.name}`,
    type: "text",
    rarity: rarity(),
    source: "Open-Meteo",
    price: 0,
    description: "Текущая погода из отдельного погодного API.",
    content: `${current.temperature_2m}°C, humidity ${current.relative_humidity_2m}%, wind ${current.wind_speed_10m} km/h`
  });
}
async function university() {
  let data = [];
  try {
    data = await json("https://universities.hipolabs.com/search?country=Kazakhstan");
  } catch {
    try {
      data = await json("http://universities.hipolabs.com/search?country=Kazakhstan");
    } catch {
      data = [
        { name: "Al-Farabi Kazakh National University", country: "Kazakhstan", web_pages: ["https://www.kaznu.kz/"] },
        { name: "Nazarbayev University", country: "Kazakhstan", web_pages: ["https://nu.edu.kz/"] },
        { name: "Satbayev University", country: "Kazakhstan", web_pages: ["https://satbayev.university/"] }
      ];
    }
  }
  const u = random(data);
  return new Drop({ title: u.name, type: "text", rarity: rarity(), source: "Hipolabs Universities", price: 0, description: "Случайный университет.", content: `${u.country}. ${u.web_pages?.[0] || "No link"}` });
}
async function nasaApod() {
  const data = await json("https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY");
  return new Drop({ title: data.title, type: data.media_type === "video" ? "video" : "image", rarity: "Legendary", source: "NASA APOD", price: 0, description: data.date, content: normalizeUrl(data.url) });
}
async function issPosition() {
  const data = await json("https://api.wheretheiss.at/v1/satellites/25544");
  return new Drop({ title: "ISS Position", type: "text", rarity: "Epic", source: "Where The ISS At", price: 0, description: "Координаты МКС.", content: `lat: ${data.latitude}, lon: ${data.longitude}, velocity: ${Math.round(data.velocity)} km/h` });
}
async function astronautCount() {
  const data = await json("http://api.open-notify.org/astros.json");
  return new Drop({ title: "People In Space", type: "text", rarity: "Epic", source: "Open Notify", price: 0, description: "Сколько людей сейчас в космосе.", content: `${data.number} people: ${data.people.map(p => p.name).join(", ")}` });
}
async function spaceLaunch() {
  const data = await json("https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=5");
  const launch = random(data.results || []);
  if (!launch) throw new Error("Launch Library did not return launches");
  return new Drop({
    title: launch.name || "Upcoming Launch",
    type: "text",
    rarity: "Epic",
    source: "Launch Library 2",
    price: 0,
    description: launch.pad?.name || launch.launch_service_provider?.name || "Upcoming space launch.",
    content: `${launch.net || "unknown time"} • status: ${launch.status?.name || "unknown"}`
  });
}
async function errorText() {
  const code = random([400, 401, 403, 404, 418, 429, 500, 502, 503]);
  const names = {400:"Bad Request",401:"Unauthorized",403:"Forbidden",404:"Not Found",418:"I'm a teapot",429:"Too Many Requests",500:"Internal Server Error",502:"Bad Gateway",503:"Service Unavailable"};
  return new Drop({ title: `${code} ${names[code]}`, type: "text", rarity: "Cursed", source: "Synthetic HTTP Chaos", price: 0, description: "Самописная только оболочка, но смысл — реальная веб-ошибка.", content: `ERROR ${code}: ${names[code]}` });
}
async function animalSound() {
  const sounds = [
    { title: "Dog Bark", url: "https://www.soundjay.com/animal/dog-barking-1.mp3" },
    { title: "Cat Meow", url: "https://www.soundjay.com/animal/cat-meow-2.mp3" },
    { title: "Rooster", url: "https://www.soundjay.com/animal/rooster-1.mp3" }
  ];
  const s = random(sounds);
  return new Drop({ title: s.title, type: "audio", rarity: rarity(), source: "SoundJay", price: 0, description: "Звук животного.", content: s.url });
}
async function xenoCantoBirdAudio() {
  const queries = ["cnt:brazil", "cnt:canada", "cnt:japan", "gen:corvus", "gen:turdus"];
  const data = await json(`https://xeno-canto.org/api/2/recordings?query=${encodeURIComponent(random(queries))}`);
  const recordings = (data.recordings || []).filter(item => item.file || item.id);
  const item = random(recordings);
  if (!item) throw new Error("Xeno-canto did not return recordings");

  return new Drop({
    title: item.en || item.gen || "Bird Recording",
    type: "audio",
    rarity: rarity(),
    source: "Xeno-canto",
    price: 0,
    description: `${item.cnt || "Unknown country"} • ${item.loc || "unknown location"} • ${item.rec || "unknown recordist"}`,
    content: normalizeUrl(item.file || `https://xeno-canto.org/${item.id}/download`)
  });
}
async function internetArchiveAudio() {
  const data = await json("https://archive.org/advancedsearch.php?q=mediatype%3Aaudio%20AND%20format%3A%22VBR%20MP3%22&fl%5B%5D=identifier&rows=40&page=1&output=json");
  const doc = random(data.response?.docs || []);
  if (!doc?.identifier) throw new Error("Internet Archive did not return audio identifiers");

  const meta = await json(`https://archive.org/metadata/${encodeURIComponent(doc.identifier)}`);
  const file = (meta.files || []).find(item => item.name && (item.format === "VBR MP3" || hasExtension(item.name, ["mp3"])));
  if (!file) throw new Error("Internet Archive audio item did not contain MP3");

  return new Drop({
    title: meta.metadata?.title || doc.identifier,
    type: "audio",
    rarity: rarity(),
    source: "Internet Archive Audio",
    price: 0,
    description: meta.metadata?.creator || "Public audio from archive.org.",
    content: `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${encodeURIComponent(file.name)}`
  });
}
async function soundHelixAudio() {
  const id = price(1, 16);
  return new Drop({
    title: `SoundHelix Song ${id}`,
    type: "audio",
    rarity: rarity(),
    source: "SoundHelix",
    price: 0,
    description: "Generated demo music track.",
    content: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${id}.mp3`
  });
}
async function playingCard() {
  const data = await json("https://deckofcardsapi.com/api/deck/new/draw/?count=1");
  const card = data.cards?.[0];
  if (!card) throw new Error("Deck of Cards API did not return a card");
  return new Drop({
    title: `${card.value} of ${card.suit}`,
    type: "image",
    rarity: card.value === "ACE" ? "Legendary" : rarity(),
    source: "Deck of Cards API",
    price: 0,
    description: `Code: ${card.code}`,
    content: normalizeUrl(card.image)
  });
}
async function sampleAudio() {
  return new Drop({ title: "Sample Sound", type: "audio", rarity: rarity(), source: "MDN sample media", price: 0, description: "Звуковой файл для проверки audio-дропа.", content: "https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3" });
}
async function sampleVideo() {
  const vids = [
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    "https://media.w3.org/2010/05/sintel/trailer.mp4"
  ];
  return new Drop({ title: "Random Video Fragment", type: "video", rarity: "Rare", source: "Open sample video", price: 0, description: "Видео-дроп.", content: random(vids) });
}
async function internetArchiveVideo() {
  const data = await json("https://archive.org/advancedsearch.php?q=mediatype%3Amovies%20AND%20format%3A%22h.264%22&fl%5B%5D=identifier&rows=40&page=1&output=json");
  const doc = random(data.response?.docs || []);
  if (!doc?.identifier) throw new Error("Internet Archive did not return video identifiers");

  const meta = await json(`https://archive.org/metadata/${encodeURIComponent(doc.identifier)}`);
  const file = (meta.files || []).find(item => item.name && (item.format === "h.264" || hasExtension(item.name, ["mp4", "webm", "mov"])));
  if (!file) throw new Error("Internet Archive video item did not contain playable video");

  return new Drop({
    title: meta.metadata?.title || doc.identifier,
    type: "video",
    rarity: rarity(),
    source: "Internet Archive Movies",
    price: 0,
    description: meta.metadata?.creator || "Public video from archive.org.",
    content: `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${encodeURIComponent(file.name)}`
  });
}
async function nasaVideo() {
  const query = random(["earth", "moon", "mars", "rocket", "space"]);
  const search = await json(`https://images-api.nasa.gov/search?media_type=video&q=${encodeURIComponent(query)}`);
  const item = random(search.collection?.items || []);
  if (!item?.href) throw new Error("NASA media search did not return video assets");

  const assets = await json(item.href);
  const video = (assets || []).find(url => hasExtension(url, ["mp4", "webm", "mov"]));
  if (!video) throw new Error("NASA media asset did not include playable video");

  return new Drop({
    title: item.data?.[0]?.title || "NASA Video",
    type: "video",
    rarity: "Epic",
    source: "NASA Image and Video Library",
    price: 0,
    description: item.data?.[0]?.description_508 || item.data?.[0]?.center || `NASA search: ${query}`,
    content: normalizeUrl(video)
  });
}
async function sampleVideoLibrary() {
  const vids = [
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    "https://media.w3.org/2010/05/sintel/trailer.mp4",
    "https://media.w3.org/2010/05/bunny/trailer.mp4",
    "https://media.w3.org/2010/05/video/movie_300.mp4"
  ];
  return new Drop({
    title: "Open Video Sample",
    type: "video",
    rarity: rarity(),
    source: "W3C / MDN sample video",
    price: 0,
    description: "Playable sample video used as a stable fallback source.",
    content: random(vids)
  });
}
async function screamerLite() {
  return new Drop({ title: "Screamer Lite", type: "image", rarity: "Legendary", source: "Chaos Box", price: 0, description: "Безопасная версия скримера: только резкая картинка, без автозвука.", content: "https://http.cat/418" });
}
