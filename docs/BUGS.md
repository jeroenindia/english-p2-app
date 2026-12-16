# Bug list (English P2 app)

## Open

(none)

## Fixed

- [x] #3 No sound on iPad. Safari on iPad only plays speech that starts after a tap, can lose a sentence that is started right after stopping the previous one, and lists novelty/Siri voices that stay silent. The app now unlocks speech on the first tap, only stops speech when something is playing, waits briefly before the next sentence, skips silent voices, and has a safety timer so stories never get stuck.
- [x] #2 Bubble pop was too easy: the right word was always the top bubble (it came first in a fixed pattern). Bubbles now come in waves of 4–5 with the right word in a random column, at a random height and speed; the first wave fills the pond at once. Columns fit narrow phone screens.
- [x] #1 Say it! marked a correct answer wrong: speech recognition wrote "19" for "nineteen". Numbers written as digits and as words ("19", "nineteen", "twenty-one", "twenty one") now count as the same answer everywhere answers are checked.
