Random API Chaos Store — Expanded API Build

Что изменено:
1. GIF Box теперь использует только GIF-источники:
   - Giphy Random API
   - Tenor API
   - random.dog только если вернулся .gif
   - Meme API только если вернулся .gif

2. Если GIF API падает, fallback тоже отдаёт GIF, а не http.cat картинку.

3. Meme Box теперь берёт мемы из пула 67 сабреддитов через Meme API.

4. В GIF Box больше не лежат cat/dog/waifu/image API, из-за которых выпадали обычные .jpg/.png.

5. Добавлены новые боксы:
   - Food Box
   - Knowledge Box
   - Art Box
   - Anime Box

6. Добавлены и интегрированы новые API:
   - Cat Fact Ninja
   - Dog API Facts
   - Open Trivia DB
   - TheMealDB
   - TheCocktailDB
   - Lorem Picsum
   - Robohash
   - DiceBear
   - xkcd
   - Art Institute of Chicago
   - Open Library
   - Open-Meteo
   - Jikan API
   - Deck of Cards API
   - Launch Library 2

7. Интерфейс переделан:
   - рынок стал спокойнее и медленнее;
   - добавлены поиск, категории и пауза витрины;
   - коллекция получила поиск, фильтр по типу и сортировку;
   - страница открытия стала менее резкой, но сохранила неоновый стиль.

Запуск:
Открой папку проекта в VS Code и запусти через Live Server.
Также можно запустить из папки проекта:
python -m http.server 8000
