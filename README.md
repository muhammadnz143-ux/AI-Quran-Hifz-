# Quran Text Hifz
Independent experimental copy of the user's Quran Hifz tracker. The original repository and its tracking records are separate.

- Source code and scan paths based on Quran commit a862c25a71867e3b65b9b0e21751032ec5566b22. Scans are served from that pinned commit rather than duplicating ~1.9 GB of binary assets. The existing scan reader, tracker, audio recording, offline downloads and mistake marks remain available.
- Digital Juz 1: opens as selectable text automatically. The original Juz1_Custom_Layout.json, font.ttf.zip and its extracted, unmodified font.ttf are bundled in assets/juz1/. The app verifies file hashes and scan hashes, and the service worker caches the text and font for offline use. No manual imports needed. The scan/text switch and comparison page remain available.
- Digital Juz 2: 18 pages (288 lines), Al-Baqarah 2:142–252, matched to the owner’s exact original scans. The verified layout is bundled at assets/juz2/Juz2_Custom_Layout.json and uses the same font. Both Juz load automatically, including across a two-page spread. The original text records were preserved exactly, with 20 joining-waw tokens split at their printed line breaks.
- Experimental layout, not a certified Mushaf; independently proofread every line, glyph and diacritic before memorising. Pages 7 and 8 are ordered according to the mapped recitation sequence.
- Local storage is namespaced to Quran Text Hifz. Cloud sync is disabled to prevent changing the original app's Firestore data. Use the backup feature. Do not import original progress unless you intend to copy it independently.

## Credits
Original IndoPak Nastaleeq script: QuranWBW (Ayman Siddiqui & R. Siddiqua), via QUL/Tarteel. Font: AlQuran IndoPak by QuranWBW v2.100, with credit to Al Qalam, Ghandhara, KFGQPC, Ayman Siddiqui, Abdul Majeed Khan, Arif Karim, Shakir-ul-Qadree and Jawad. Font and script supplied by the repository owner, who confirmed permission to redistribute them. QuranWBW: https://quranwbw.com/; QUL: https://qul.tarteel.ai/resources/quran-script/indopak-nastaleeq-script-word-by-word. The custom layout maps the supplied script to the user’s scans; it has not been independently proofread.
