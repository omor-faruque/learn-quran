# Miftah - Learn Quranic Vocabulary

A focused, elegant web app for learning high-frequency Quranic words through two modes:

- Learn mode: flip cards, frequency context, and word details.
- Test Yourself mode: multiple-choice recall with range-based quizzing.

## Why This Project

Memorization improves when repetition is structured. This app helps you:

- See words in a clean, distraction-free flow.
- Focus by type (Noun, Verb, Particle).
- Jump quickly to any word by text or number.
- Test only a selected range (for targeted revision).

## Live Features

- Interactive flip-card learning experience.
- Word frequency bar and occurrence count.
- Details panel with image support when available.
- Keyboard support in Learn mode:
  - Left/Right arrows: previous/next word
  - Space: flip card
  - Escape: close details panel
- Touch swipe support on mobile (left/right navigation).
- Test mode scoring:
  - Score, streak, and completion summary
- Test range control:
  - Start and End input to quiz only a selected slice
- Search and jump:
  - Exact transliteration-translation match
  - Numeric jump (example: entering 45 jumps to the 45th word)
- Memorization page: control playback speed and scope, and repeat verses or ranges.

## Project Structure

```text
.
|- index.html
|- styles.css
|- app.js
|- data/
|  |- words.json
|- images/
```

## Tech Stack

- HTML5
- CSS3 (custom design system via CSS variables)
- Vanilla JavaScript (no framework)
- JSON dataset loading via fetch

## Getting Started

Because the app loads data using fetch, run it from a local server (not direct file:// opening).

### Option 1: Python

```bash
cd /Users/MdOmor.Faruque/Desktop/etc/LearnQuran
python3 -m http.server 5500
```

Then open:

- http://localhost:5500

### Option 2: VS Code Live Server

- Open the folder in VS Code.
- Start Live Server on index.html.
- Open the provided localhost URL.

## How to Use

### Learn Mode

1. Use filters (All / Noun / Verb / Particle).
2. Flip each card to reveal meaning.
3. Use progress bar, prev/next controls, or keyboard arrows.
4. Open Details for visual notes when available.

### Test Yourself Mode

1. Switch to Test Yourself.
2. Set Start and End if you want targeted revision.
3. Click Apply.
4. Answer each multiple-choice prompt.
5. Review score and restart as needed.

### Memorization

Select a verse on the Memorization & Mind page and use Play Scope to listen to
that verse, the full surah, or from the current verse to the end of the surah or
Quran. Repeat overrides Play Scope: Single Verse repeats indefinitely, while
Verse Range plays a sequence within the selected surah for the selected number
of total plays or infinitely. A new range starts and ends at the current verse;
adjust From and To as needed. Changing verses manually pauses playback. Pause
keeps your place, while Stop resets playback; the next Play starts a range from
From or a full surah from its first verse. Audio streams from the URLs in
`data/quran.json` and requires an internet connection. The browser may cache
played audio and reuse it during repeats, but it can also evict or refetch it.

### Install and listen in the background

Serve the app over HTTPS (or localhost for development). In Chrome on Android,
use the browser's Install or Add to Home screen menu. In Safari on iPhone, use
Share > Add to Home Screen. Open Miftah, start playback, and then lock the
screen. Supported browsers show verse details and playback controls on the lock
screen. Audio and app pages require an internet connection; they are not saved
for offline use. Range repeat requires the browser to advance between audio
files in the background. Background playback and advancing between verses
depend on the browser and operating system, so test them on your device.

## Data Format

The app expects an array in data/words.json with fields like:

- word_id
- arabic
- transliteration
- translation
- type
- occurrences
- image (optional)

## Customization Ideas

- Add tags such as root, theme, or lesson number.
- Add spaced-repetition scheduling.
- Persist progress and streaks using localStorage.
- Add audio pronunciation per word.
- Add multiple quiz types (typing, matching, reverse recall).

## Contributing

Suggestions and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a pull request with a clear description.

## License

Choose and add a license file (for example: MIT) if you plan to publish this publicly.
