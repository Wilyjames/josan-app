# DISPOTEAM-MODERN — partie 4 : « une messagerie moderne »

Demande du propriétaire (06.11) : coches reçu / lu, actif / inactif, statut texte, audios, émoticônes.
Branche `coord/dispoteam-modern`, depuis `coord/dispoteam-alle` @ 6e4e87ca9 (+ passation 073e02c4c fusionnée).

| date | état |
|---|---|
| 06.11.2026 | livré 4.1–4.5 (sources : `modern.js`, `emojiTabelle.js`, `components/Moderne.jsx`, panneau, Kopf, canal). Bancs `dispoteam-modern.test.jsx` (22) + `dispoteam-modern-browser.test.js` (4 + captures) : rouges sur 6e4e87ca9 (modules absents), verts ; 12 mutants tués / 12. Captures `dispoteam-alle/{desktop-1440,mobil-390}-{haken,status,reaktionen,emojis,schreibt}.png`. En attente : jeton App.jsx l. 5577 (statut → setDispoProfiles), décision « cloche de réaction sans push » (drapeau `REAKTION_GLOCKE` éteint), fusion audio (drapeau `AUDIO_AN` éteint). |

| 06.11.2026 | bc55ec545 branchement audio (8/8) · d8731a556 cloche de réaction ON, jeton App.jsx 5577, aperçu « 👍 auf deine Nachricht » · e4b6ac099 comptes test exclus (ist_testkonto / istTestkonto). |
| 06.11.2026 | corrections relecture P2C (be898dab8) : B1 personName (une fonction, « Gemeinsames Konto »), MJ1 nom complet, MJ2 Aufgabe dans senden (donneur, une fois), MJ3 sichtbarAb réservé à la Disposition (trigger 140000 + notify), MJ4 + mn4 filtre tables/kv + colonne sichtbar_ab, mn1 drole serveur (konten), mn2 écritures par diff, mn3 ohne_abo à l'heure, mn6 pastille à l'heure, mn10 garde abhaken. 14 mutants tués. Bloqué : banc audio-branche (prénom figé, fichier du lot audio). |

## Ce qui est écrit, et où
- **4.1 coches** : `zugestellt:{konto:ts}` écrit par le DESTINATAIRE (`DispoTeamKopf` → `dispoNachrichtenRepository.zustellen`, une écriture groupée par arrivée, rien si rien) ; `gelesenAm:{konto:ts}` posé par `gelesenSetzen`. Fusion champ par champ dans `nachrichtenZusammenfuehren` (date la plus ancienne gagne). Horloge / « ! erneut senden » : file locale du fil. Infobulle, clic ou appui long : « Zugestellt 15:42 · Gelesen 15:44 ».
- **4.2 aktiv/abwesend** : `useAktivitaet` (5 min, onglet caché) → champ `zustand`/`abwesendSeit` dans la charge EXISTANTE du canal `dispo-praesenz` ; `track` seulement au changement.
- **4.3 statut** : `status:{text,emoji,bis}` dans MON entrée de `state:dispoprofiles` via `setDispoProfiles` (prop) — `statusSetzen` ne change que mon entrée ; expiré = invisible, sans écriture.
- **4.4 réactions** : `reaktionen:{emoji:[konto]}` via `uebernehmen` (delta alt→neu appliqué au serveur). Table locale 300+ emojis, 8 groupes, recherche allemande, « Zuletzt » en localStorage. Aucune dépendance.
- **4.5** : « schreibt… » = broadcast `schreibt` sur le MÊME canal (≤ 1 / 3 s, éteint à 6 s) ; `zitat` dans la nachricht ; séparateurs « Heute / Gestern / Mo., 2. Nov. » ; « ↓ neue Nachrichten ». Ni modification ni suppression.
- **Perf** : `FadenListe` mémoïsée + calculs mémoïsés ; banc navigateur : 1000 messages / 40 profils, 0 rendu du fil par frappe, commit < 16 ms.
- **06.11 · Groupe « Dispo » client (c0c1337e9, patch-id d7290412a726)** : ligne épinglée + pastille, fil (Nachricht + Sprachnachricht, emojis, réactions, Antworten), nom au-dessus des bulles, coches de groupe, « Gelesen von / Zugestellt an », « X schreibt… », « Gruppe stummschalten ». Banc dispoteam-gruppe 7/7 (rouge : gruppe.js absent sur 628c58eef), mutants 6/7 (1 équivalent : garde doublée de reaktionGlocke). Captures 390 clair/sombre ×3. Empfehlung/Verweis/Aufgabe/Frage/Erinnerung hors groupe (déclaré). Reste : audio-branche « Tom » vs nom complet (BLOQUÉ).
- **06.11 ~20:15 · Groupe : arts Empfehlung + Verweis (fin du WIP ba5ed8abe)** : composer de DispoGruppe avec sélecteur Nachricht / Empfehlung (titre requis) / Verweis (`VerweisWahl`, `quellen`, `onVerweis` passés par le Panel) ; Blase du groupe montre l'art réelle (si dans GRUPPE_ARTEN). Aufgabe/Frage/Erinnerung jamais proposés, refusés client (gruppeInhalt) et serveur (150100, banc pglite 9/9). Banc dispoteam-gruppe 9/9 (rouge : composer sans arts), mutants 2/2 tués. Régression 85 fichiers / 1084 tests EXIT=0, audio 53/53, ESLint 0, liens 0, refus 0, build 0, invariants 22520/1901/21440. État : file finie → RENDU final.
