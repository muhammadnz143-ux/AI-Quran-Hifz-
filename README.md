# AI Quran Hifz

Independent Quran reader and memorization workspace. Existing Quran repository remains unchanged.

The web app uses Tilawa full on-device recognition, an Arabic word reader, local revision and mistake history, and a scanned-reader view from the original project.

Run `npm install` and `npm run dev`, or deploy the built `dist` folder over HTTPS. Microphone access requires HTTPS or localhost. See setup notes in the app.

Tilawa SDK: https://github.com/yazinsai/tilawa (MIT SDK; model attribution per upstream). Quran text: https://qul.tarteel.ai/resources/quran-script/uthmani-word-by-word (optional local JSON import; resource licence not confirmed, so not redistributed), or live Quran.com word data. Original scanned reader: https://github.com/muhammadnz143-ux/Quran. AI flags are review suggestions, not a substitute for a qualified teacher.

## Taj IndoPak 16-line Mushaf (548 pages)
Install in Read & Hifz → Reading settings → Quran text source / import using the [Taj layout SQLite ZIP](https://qul.tarteel.ai/resources/mushaf-layout/indopak-16-lines-layout-taj-company), [matching IndoPak Nastaleeq word-by-word SQLite](https://qul.tarteel.ai/resources/quran-script/indopak-nastaleeq-script-word-by-word), and [single Nastaleeq font](https://qul.tarteel.ai/resources/font/indopak-nastaleeq-font). The supplied layout ZIP has MD5 cc0e15e88e5cc36946b81ead3c0fd145. Resources are local imports, not redistributed (QUL lists licences as unconfirmed). Page reading uses locally joined word IDs, not Madani page numbers. First/last pages have fewer lines as in the original. Tilawa flags use canonical Surah:Ayah:Word keys. The 604-page fallback is a Madani preview until installation. Quarter/custom range mode remains separate.

### Verified local resource installation
The original user-supplied Taj SQLite, IndoPak Nastaleeq word SQLite and matching TTF were checked together: 548 pages, 8,742 layout lines, 83,668 contiguous word IDs including 6,236 end-of-ayah markers, and complete font cmap coverage. Open Read & Hifz and use the visible setup card to select each of the three original archives separately; the Install button activates after all three are selected. The reader stores the joined pages and font locally. These source assets are not committed: QUL marks the layout and font licences unconfirmed, the script non-commercial, and the supplied font embeds a redistribution restriction. Tilawa Full remains the on-device recognition engine; real microphone recognition and visual rendering require a device test. 