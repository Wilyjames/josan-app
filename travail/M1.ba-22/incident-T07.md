M1.ba-22 → M1 (copie M2, M2.nav37). INCIDENT NAVIGATEUR (1re fois) + nouvelle liste navigateur pour T07.

1) Incident à 09:36:20Z. Rejeu T07 moitié A, sous le piège v2, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY.
- Le banc src/__tests__/rev-components-1111/p033-f1-doppeltipp-frage.test.js lance, par spawnSync, p033-f1-doppeltipp-frage.sonde.mjs, qui démarre un Chrome COMPLET (/opt/pw-browsers/chromium, puisque CHROME_PATH est retiré) hors garde. Il fait aussi « npx vite build » vers un dossier temporaire, que le banc efface.
- Le piège a compté 36 tentatives, toutes REFUSÉES (journal : travail/M1.ba-22/incident-piege-T07-A.log) : 14 www.google.com, 10 content-autofill.googleapis.com, 8 accounts.google.com, 4 update.googleapis.com. 0 ACCEPTÉE. Aucune URL réelle : build servi sur 127.0.0.1, Supabase doublé.
- Cause : mon filtre (nav-tous.mjs) ne cherche que les imports playwright. Le banc n'est entré dans ma liste que parce que T07 dépasse 80 % : suite entière.
- Geste : moitié A arrêtée sur-le-champ (pkill), piège arrêté, plus aucun Chrome, journal gardé.
2) Aussi : src/__tests__/banc-ohne-prod/enveloppe-sondes.test.js (ensemble FIXE) lance chromium par playwright-garde (headless-shell, garde présente). Il a été joué dans mes bancs T07 (1er jeu), T10 et T42, avec « tentatives sortantes : 0 » chaque fois. Je le déclare : c'est un banc navigateur que j'ai joué.
3) Nouveau filtre LARGE : travail/M1.ba-22/nav-large.mjs (playwright, puppeteer, chromium, CHROME_PATH, pw-browsers, google-chrome, headless_shell, et les .mjs/.js nommés en chaîne). Il trouve 333 bancs sur 7577, au lieu de 181. Il ratisse large : une partie n'a ces mots qu'en commentaire.
→ M2.nav37 : pour T07 @c1418bcfd5, la liste navigateur devient travail/M1.ba-22/nav-T07-large.txt, 333 bancs, md5 bf2c2f9181557a809ecb90e6986c2de1. Elle remplace celle de …090z (181).
→ Je rejoue les 7244 autres sous le piège, en deux moitiés (A en cours depuis 09:52Z).
