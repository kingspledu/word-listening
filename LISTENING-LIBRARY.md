# TTS library

Historical learning sets record their original `sourceCommit` from the Git history of `myweirdschool0203.html`. The chapters `#11-5. The Middle of Nowhere`, `#11-6 Fighting Evil Under the Bus`, and `#11-7. Striker Smith's Final Battle` use the supplied lesson text and record `source: "user-supplied"`. Book 14 (`#14-1` through `#14-10`) also uses `source: "user-supplied"` with pre-generated MP3 clips (`C37`–`C46`).

Books, chapters, and TESTs are collapsed on initial load. English strings, Korean meanings, and item order are preserved from the selected source revisions.

Later corrections replace earlier versions of the same lesson. The two different book 13 introductory/worksheet sets are both retained. Missing chapters are not generated.

| Book | Learning sets | TESTs | Listening buttons |
| --- | ---: | ---: | ---: |
| 2 | 6 | 24 | 120 |
| 3 | 7 | 28 | 140 |
| 4 | 9 | 36 | 180 |
| 11 | 6 | 24 | 120 |
| 13 | 8 | 32 | 160 |
| 14 | 10 | 40 | 200 |
| 11 (Complete Vol. 01–09) | 9 | 36 | 180 |

`listening-library.json` holds the editable source data. The same data is embedded in the HTML under `libraryData` so the page also works without fetching a separate file. Keep both copies synchronized when updating lessons.

- **My Weird School #11 (Complete Vol. 01–09)** (`lesson-11new-1` through `lesson-11new-9`): 9 units, 36 tests, 180 pre-generated MP3 clips (`C47`–`C55`, `en-US-JennyNeural`, `-8%`), added as a separate section preserving the original `#11` section.
