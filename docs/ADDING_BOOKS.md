# Adding books and articles

## 1. A single text or article (no code)

Home screen → **➕ Add text or article**. Paste the English text and give it a title.
The app reads it aloud, translates each sentence, and lets the child pick words for
a spelling test, bubble pop, sentence builder and speaking practice.

## 2. A whole book

Create `books/<book-id>.js` and add one line to `index.html` after the P2 book:

```html
<script src="books/<book-id>.js"></script>
```

Alternatively save the same object as a `.json` file and import it in ⚙️ Settings →
*Add a book* (it is stored on that device only).

### Book format

```js
registerBook({
  id: "p3-english",              // unique, letters, digits and hyphens
  title: "English Pathom 3",
  titleTh: "ภาษาอังกฤษ ป.3",
  cover: "📗",
  units: [
    {
      id: "u1",                   // letters and digits only
      no: 1,
      title: "My family",
      titleTh: "ครอบครัวของฉัน",
      topic: "Family", topicTh: "ครอบครัว",
      pic: "👨‍👩‍👧",

      // Vocabulary. pic: an emoji, "shape:circle|oval|square|triangle|rectangle",
      // "num:12", or "svg:<name>" from js/icons.js. pos: noun|verb|adj|adv|phrase|prep|num
      words: [ { en: "mother", th: "แม่", pic: "👩", pos: "noun" } ],
      extraWords: [],             // optional second list (numbers, days…)

      phrases: [ { en: "This is my mother.", th: "นี่คือแม่ของฉัน" } ],

      reading: {
        title: "My family",
        scene: ["👨", "👩", "👧"],   // emojis on the cartoon stage
        sentences: [ { en: "...", th: "..." } ],
        questions: [ /* exercises, see below */ ],
      },

      dialogue: {
        title: "At home",
        intro: "Optional line before the talk.",
        lines: [ ["Mali", "Hello!", "สวัสดี"] ],   // [speaker, English, Thai]
        questions: [],
      },

      grammar: {
        title: "This is / These are",
        explainTh: "คำอธิบายภาษาไทย (\\n = new line)",
        examples: [ { en: "...", th: "..." } ],
        exercises: [],
        game: "shop",              // optional: "shop" | "prepositions" | "actions"
      },

      phonics: {
        title: "Initial sound: b",
        note: "optional tip",
        groups: [ { label: "b", words: [["ball", "⚽"], ["bed", "🛏️"]] } ],
      },
    },
  ],
});
```

Every part except `id`, `title` and `words` is optional; tabs only show for parts that exist.

### Exercises

```js
{ type: "choice", q: "___ a ruler.", options: ["There is", "There are"], answer: "There is" }
{ type: "tf",     q: "Tom's bag is oval.", answer: false }
{ type: "write",  q: "Make it negative: There is a clock.", answer: ["There isn't a clock.", "There is not a clock."] }
{ type: "write",  q: "She is ___ a book. (read)", answer: ["reading"], fill: true }
```

`write` answers are compared without capitals and punctuation, and short forms
(isn't / is not) count as the same. List every answer you accept.
