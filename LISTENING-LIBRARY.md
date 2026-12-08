# TTS library

Historical learning sets record their original `sourceCommit` from the Git history of `myweirdschool0203.html`. The chapter `#11-5. The Middle of Nowhere` uses the supplied lesson text and records `source: "user-supplied"`.

Books, chapters, and TESTs are collapsed on initial load. English strings, Korean meanings, and item order are preserved from the selected source revisions.

Later corrections replace earlier versions of the same lesson. The two different book 13 introductory/worksheet sets are both retained. Missing chapters are not generated.

| Book | Learning sets | TESTs | Listening buttons |
| --- | ---: | ---: | ---: |
| 2 | 6 | 24 | 120 |
| 3 | 7 | 28 | 140 |
| 4 | 9 | 36 | 180 |
| 11 | 4 | 16 | 80 |
| 13 | 8 | 32 | 160 |

`listening-library.json` holds the editable source data. The same data is embedded in the HTML under `libraryData` so the page also works without fetching a separate file. Keep both copies synchronized when updating lessons.
