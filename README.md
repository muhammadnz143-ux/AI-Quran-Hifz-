# AI Quran Hifz

Independent Quran reader and memorization workspace. Existing Quran repository remains unchanged.

The web app uses Tilawa full on-device recognition, an Arabic word reader, local revision and mistake history, and a scanned-reader view from the original project.

Run `npm install` and `npm run dev`, or deploy the built `dist` folder over HTTPS. Microphone access requires HTTPS or localhost. See setup notes in the app.

Tilawa SDK: https://github.com/yazinsai/tilawa (MIT SDK; model attribution per upstream). Quran text: https://qul.tarteel.ai/resources/quran-script/uthmani-word-by-word (optional local JSON import; resource licence not confirmed, so not redistributed), or live Quran.com word data. Original scanned reader: https://github.com/muhammadnz143-ux/Quran. AI flags are review suggestions, not a substitute for a qualified teacher.
