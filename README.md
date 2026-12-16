# English P2 · ภาษาอังกฤษ ป.2

A learning app for Thai children in Pathom 2, built around the textbook
**ภาษาอังกฤษ ป.2** (10 units plus a starter). It runs in any web browser on a
phone, tablet or computer. There is nothing to install and it needs no server.

## What it does

| Need | Where in the app |
|---|---|
| Instant translation of words and text | Tap any English word to hear it and see the Thai. Select text to get a **🌐 แปล** button. The 🌐 button in the top bar translates anything typed or pasted (English ⇄ Thai). |
| Vocabulary test: read out, child writes | **Games → ✍️ Spelling test**. The word is spoken, the child types it and sees letter-by-letter differences. Missed words go to **Words I missed** on the home screen. |
| Read text aloud | **▶ Read to me** on every story, dialogue and added text. Words light up as they are read. Speed is set in ⚙️. |
| Check the book's tests | **✅ Check answers** in each unit: type what the child wrote in the book and the app marks it, showing what is missing (green) and what is wrong (red). |
| Engaging for young children | A cartoon stage for each story, Pom the elephant, stars and animal stickers, and 10 games: listen & pick, memory match, bubble pop, sentence builder, say it (microphone), sound sort, and three games for one unit each (shop with coins, where is the ball?, what are they doing?). YouTube "watch & sing" links for every unit. |
| More books and articles later | **➕ Add text or article** on the home screen (read aloud, translate, word games). Whole books: add a file in `books/` or import a `.json` book in ⚙️ Settings. See [docs/ADDING_BOOKS.md](docs/ADDING_BOOKS.md). |

## Run it

- **Locally:** open `index.html` in Chrome, Edge or Safari.
- **On an Android phone:** host the folder with GitHub Pages (Settings → Pages → Deploy from branch `main`, folder `/`), open the link in Chrome, then use **Add to Home screen**.
- **On claude.ai:** the same files are published as an artifact. There, translation of free text uses Claude and the microphone uses claude.ai dictation.

## Voices and microphone

Reading aloud uses the voices installed on the device. For Thai read-aloud, install a Thai voice
(Android: Settings → Text-to-speech; iPhone: Settings → Accessibility → Spoken content → Voices).
The microphone games need Chrome, or claude.ai.

## Translation

1. Book words and sentences: built-in, offline and instant.
2. Other text: Claude (on claude.ai), otherwise the free MyMemory service, otherwise a Google Translate link.

## Project layout

```
index.html            page shell; lists the book files to load
css/app.css           all styles (light and dark)
books/p2-english.js   the P2 textbook: words, stories, dialogues, grammar, phonics, exercises
js/core.js            book registry, helpers, saved progress (localStorage)
js/icons.js           drawn pictures, shapes and Pom the mascot
js/speech.js          read aloud (speechSynthesis) and listening (dictation / SpeechRecognition)
js/translate.js       dictionary and sentence translation
js/check.js           answer marking and word/letter differences
js/exercises.js       book exercises with instant marking
js/games.js           all games
js/ui.js              pop-ups, translator, settings, stickers, celebrations
js/views.js           the screens
js/app.js             start-up and navigation
docs/                 adding books, bug list
```

Progress is saved in the browser of each device (localStorage).
