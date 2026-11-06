# PREUVE T3 — relecture adverse de `coord/dispoteam-audio` @ 34df66b75 puis @ 11057c4c2

## VERDICTS
- **34df66b75 (tour 3) : ACCEPTÉ, avec mineurs.**
- **11057c4c2 (lecture unique, « le dernier départ gagne ») : ACCEPTÉ, avec mineurs.**
- **Verdict final, sur la tête 11057c4c2 : ACCEPTÉ, avec mineurs.** Je n'ai trouvé ni bloquant ni majeur.

## Identité
- `git show 34df66b75 | git patch-id --stable` donne `c3c2dae511f2f4fe2fbf61876f3dc2ca5b11bb9e`, comme annoncé.
- `git show 11057c4c2 | git patch-id --stable` donne `c1a45eb92843c0b833a1e4b35a9da735d8509f7e`, comme annoncé.
- Le graphe est linéaire : 33aa1d16f (base T2) → 633da5622 (BRANCHEMENT.md et banc de branchement) → 34df66b75 → 11057c4c2.
- Hors du module `src/modules/dispoteam/audio/`, `git diff --name-only 33aa1d16f 11057c4c2` ne touche que `src/lib/dateiGrenze.js`, `src/lib/files.js`, la fiche TABLEAU et les 4 captures. Aucun artefact du LAUF 4 n'est posé (pas de json ni de registre).

## 1. Courses rejouées : mes sondes, à 34df66b75 puis à 11057c4c2
J'ai écrit deux sondes jetables, toutes deux supprimées depuis :
- une sonde vitest de 15 tests, à minuteries simulées ;
- une sonde navigateur, Vite et Chromium, qui monte le **vrai** `AudioAufnahme` avec un MediaRecorder simulé à arrêt asynchrone.

| scénario | résultat |
|---|---|
| Abbrechen pendant `startet`, flux livré à 14,9 s | piste arrêtée, phase `bereit`, aucun MediaRecorder créé, suite des phases `startet → bereit`, aucune erreur |
| Abbrechen pendant `startet`, flux livré à 15,1 s | idem : le délai a été effacé par `aufraeumen`, donc pas de « keine-antwort » parasite |
| Sans Abbrechen, flux à 14,9 s / 15,1 s | à 14,9 s : `nimmt-auf`. À 15,1 s : `fehler:keine-antwort`, la piste tardive est arrêtée, 0 MediaRecorder |
| Abbrechen, nouveau départ, flux 1 à 14,9 s, gUM 2 muet | flux 1 fermé, le délai du 2e départ reste armé : `keine-antwort` à 15 s du 2e départ. Un refus tardif du gUM 2 n'écrase pas le message |
| Senden ×2 pendant `stoppt` (navigateur, vrai composant) | **1 seul envoi**, 1 seul `rec.stop`, piste arrêtée, retour au micro |
| Senden, Abbrechen, Senden pendant `stoppt` | **0 envoi**, jamais `fertig`, phase `bereit` |
| Démontage pendant `stoppt` avec un Senden en attente | 0 envoi, piste arrêtée, le `onstop` tardif ne fait rien (`meinRec !== rec`), aucune erreur de page |
| Arrêt automatique 2:00, puis Senden pendant l'arrêt | part une fois, avec `dauerMs` = 120 000 |
| Délai de décodage atteint (300 ms), puis `decodeAudioData` rend la main tard | **une seule** alerte (« Sprachnachricht konnte nicht verarbeitet werden… »), et elle ne change pas quand le décodage revient. 0 `save`, 0 `prep`, AudioContext fermé une fois, aucun rejet non traité, que le décodage tardif réussisse ou échoue |
| Durée décodée contre horloge | décodé 120,9 s avec `meta.dauerMs` = 5 s : envoyé avec 120 900. Décodé 121,1 s : refusé, « zu lang » |
| Texte de `startet` | « Mikrofon wird geöffnet… » et un bouton Abbrechen sont présents. Pendant `stoppt`, la barre affiche « Aufnahme wird beendet … » |

Mineurs du tour 2 :
- m1, m2, m2b, m3, m4, m5, m6 et m7 sont corrigés.
- m8 (M3c et M3d) est corrigé par le banc navigateur (voir §3).

## 2. La règle « pas borné à 1,5 s » (aufnahme.js:24, 126-133)
- **Appareil à tics réels de 2 s, page visible** (`setInterval` injecté à 2000 ms) : la prise s'arrête **au premier tic**. Le compteur affiche 0:01 (`gemessen` = 1500), il y a 2 s d'audio, et aucun message n'est affiché. Sur un tel appareil, on ne peut rien enregistrer de plus de 2 s.
- **Une tâche longue de 1,6 s** sur le fil principal, page visible : arrêt silencieux, passage en `fertig`, `hinweis` vide. **Une tâche de 1,4 s** : la prise continue.
- **Risque en usage normal sur téléphone** : faible, mais réel.
  - Ni Chrome ni Safari ne bridaient des minuteries de premier plan à 2 s à ma connaissance. Le bridage à 1 s, puis à 1 min, ne vise que les pages cachées, et `visibilitychange` les traite déjà.
  - Le déclencheur réaliste est un fil principal bloqué 1,5 s ou plus pendant la prise : un rendu lourd de l'app (App.jsx fait 22 520 lignes) à l'arrivée d'une synchro, ou une longue pause du ramasse-miettes sur un Android bas de gamme.
  - Pendant ce blocage, le MediaRecorder enregistre normalement : l'arrêt est donc un **faux positif**.
  - La raison d'être de la règle (« un minuteur gelé ne fabrique pas de durée ») a disparu depuis que la durée envoyée vient de l'audio décodé et que la page cachée est traitée à part.
- → **Mineur m-T3-1.** Il faut relever le seuil (au moins 5 s) ou retirer l'arrêt sur trou, et garder seulement la borne du pas pour l'affichage. Si l'arrêt reste, il faut afficher un `hinweis`. Rien n'est perdu : la prise reste à réécouter et à envoyer.

## 3. Banc navigateur `audio/__tests__/audio-browser-bank.mjs`
- **Où il tourne** : nulle part dans le train.
  - Il est hors du glob vitest : ce n'est pas un `*.test.*`, et `bank.jsx` non plus.
  - Il n'a pas de script npm.
  - Il est absent de la commande de banc du train (`lauf4-train` §6).
  - Sa seule documentation est son en-tête : `node src/modules/dispoteam/audio/__tests__/audio-browser-bank.mjs`.
  - Il n'est donc joué qu'à la main. → **Mineur m-T3-3.**
- **Codes de sortie** (le code nu) :

  | tête | état | code |
  |---|---|---|
  | 34df66b75 | vert | 0 |
  | 34df66b75 | M3c (effet `blaseVerbinden` neutralisé, AudioBlase.jsx:82) | **1** |
  | 34df66b75 | M3d (`anmelden` de la réécoute retiré, AudioAufnahme.jsx:89) | **1** |
  | 11057c4c2 | vert, avec `rennenOk` | 0 |

- **Ports et processus** : j'ai relevé `/proc/net/tcp` avant et après chaque passe, en vert comme avec mutant. Aucun port n'est laissé ouvert et aucun Chromium ne reste en vie, grâce au `finally` qui fait `browser.close()` puis `server.close()`. Le port 5173 vu pendant une passe appartenait à une autre session (`rv-glocke`), pas à ce banc.
- `npm run build` n'emporte pas `bank.html`.

## 4. Mutants

### Mutants à 34df66b75
Chaque mutant est joué contre le banc du lot (35 tests) et contre ma sonde.

| mutant | banc lot | ma sonde |
|---|---|---|
| N1 flux tardif accepté après Abbrechen (`meins !== gen` retiré, :96) | tué (2) | tué (4) |
| N3 `onstop` ignore `verwerfen` (:108) | tué (3) | tué |
| N4 `stoppen` pendant `stoppt` rend null (comportement T2, :140) | tué | tué |
| N5 pas d'arrêt sur trou (:127) | tué | tué |
| N6 pas non borné (:128) | tué | tué |
| N7 délai de décodage → repli silencieux (audioSpeichern.js:45) | tué | tué |
| N8 horloge avant décodé (audioSpeichern.js:63) | tué (2) | tué |
| N10 AudioContext du décodage non fermé | tué | tué |
| N11 délai de démarrage sans `gen++` (:92) | tué | tué |
| N12 Abbrechen pendant `startet` sans `gen++` (:151) | tué | tué |
| N14 pas d'écouteur `visibilitychange` | tué | — |
| N15 pas de délai de démarrage | tué | tué |
| N16 mime par préfixe | tué | — |
| N19 vue `startet` sans Abbrechen | tué | — |
| N20 décodé > 2:00 accepté | tué | tué |
| N2 Abbrechen pendant `stoppt` ne libère pas les attentes tout de suite (:154) | **survit** | tué |
| N9 minuterie du délai jamais effacée | survit (quasi équivalent) | survit |
| N13 `entsorgen` sans `fertigMelden` | **survit** | tué |
| N17 composant : verrou `busyRef` retiré (AudioAufnahme.jsx:112) | **survit** | tué par ma sonde navigateur : **2 envois** |
| N18 composant : Senden pendant `stoppt` ignoré (AudioAufnahme.jsx:125) | **survit** | tué par ma sonde navigateur : 0 envoi |

→ **Mineur m-T3-2.**
- Les chemins Senden du composant (verrou `busyRef` et attente pendant `stoppt`, point 3 de l'annonce) ne sont couverts par aucun banc du lot, ni en node ni dans le navigateur.
- N2 et N13 ne sont pas couverts non plus : leur effet n'est visible que dans le délai, sans conséquence sur l'envoi.

### Mutants à 11057c4c2 (wiedergabe.js)
Chaque mutant est joué en unitaire (40 tests) et au banc navigateur.

| mutant | unitaire 40 | navigateur |
|---|---|---|
| W1 `play()` non enveloppé | tué | exit 1 |
| W2 pas de cession (toujours `andereAnhalten`) | tué (3) | exit 1 |
| W3 `play` non rendu au démontage | tué | exit 0 |
| W6 rendu sans distinguer `eigen` | tué | exit 0 |
| W4 départ natif jamais renuméroté si une entrée existe (:29) | **survit** | exit 0 |
| W7 `perAufruf` jamais consommé (:30) | **survit** | exit 0 |
| W5 `>` devient `>=` | survit | équivalent : les numéros sont uniques et non nuls |
| W8 cession sans se mettre en pause | survit | quasi équivalent : l'autre écouteur le met en pause juste après |

→ W4 et W7 décrivent un cas réel que le code traite bien, mais qu'aucun banc ne fige. Le cas : un élément déjà lancé par le bouton est repris par une commande native (écran verrouillé, casque) pendant qu'un élément plus récent joue. Ce trou de banc fait partie de **m-T3-6**.

## 5. 11057c4c2, les questions posées
- **Fuite de l'enveloppe après démontage** (vrai Chromium) :
  - pendant l'inscription, `play` est une propriété propre de l'élément ;
  - après `blaseVerbinden(...)()`, la propriété propre a disparu et `a.play === HTMLMediaElement.prototype.play` ;
  - `stand` est une WeakMap et ne garde aucun élément.
  - **Pas de fuite.**
- **Élément désinscrit puis réinscrit** (vrai Chromium) : il y a une seule enveloppe, pas de double emballage. « c puis a » donne a qui joue et c en pause. Deux `play()` dans la même tâche donnent le dernier qui gagne. **OK.**
- **Réécoute pendant la lecture d'une bulle** : la réécoute native met la bulle en pause. **OK.** Il y a une limite de conception : si `spielen(bulle)` et un départ natif de la réécoute tombent dans la **même tâche**, c'est la bulle qui gagne. Le départ natif ne reçoit son numéro qu'à l'événement, et la bulle compare alors contre un numéro 0. Ce cas n'est pas atteignable par un geste humain : c'est une observation, pas un défaut.
- **Rejet de la promesse `play()` (autoplay bloqué)** :
  - Chromium sans tête ne bloque pas l'autoplay, même avec `--autoplay-policy=document-user-activation-required`. J'ai donc fait la sonde en node, avec un élément qui suit la spec : `NotAllowedError` rejette, sans événement `play`, et `paused` ne change pas.
  - Le numéro **n'est pas libéré**. L'enveloppe (:25) pose `{nr, perAufruf:true}`, et sans événement `play`, rien ne consomme ce `perAufruf`.
  - Déroulé : A est rejeté, puis B joue par le bouton, puis A est repris par une commande native. A reprend son **ancien** numéro, plus petit que celui de B, et **se met lui-même en pause** pendant que B continue (attendu `{A:false,B:true}`, obtenu `{A:true,B:false}`).
  - Même résultat quand A est désinscrit puis réinscrit entre-temps, car la WeakMap survit à la désinscription.
  - Le témoin sans rejet préalable est correct.
  - Il faut un 2e geste pour que A joue.
  - → **Mineur m-T3-6** (wiedergabe.js:25 et :29-30). Correctif : dans l'enveloppe, `.catch(() => { const s = stand.get(el); if (s && el.paused) s.perAufruf = false; })`, et `stand.delete(el)` à la désinscription. Ce n'est pas atteignable par le bouton de la bulle, où `play()` est synchrone dans le clic. Le déclencheur est un `play()` refusé, par exemple sur iOS hors geste.

## 6. dateiGrenze.js
- `src/lib/dateiGrenze.js` n'importe rien et exporte `DATEI_DATA_URL_MAX = 3400000`. C'est la valeur d'avant (33aa1d16f:files.js:14).
- `files.js` l'importe et la réexporte (`export { DATEI_DATA_URL_MAX }`). `prepFile` compare toujours `data.length > DATEI_DATA_URL_MAX` et lève le même message, mot pour mot : « Datei zu groß (max. ~2,5 MB) ». **Comportement identique.**
- `vertrag.js` n'importe que `../../../lib/dateiGrenze.js`. Le seul autre importeur de la constante est le banc audio.
- Bancs qui importent `lib/files.js` (git grep, 25 fichiers, sans le banc de branchement) : **25/25 fichiers, 334/334 tests, code 0.** Le lot annonce 475 tests, avec une autre sélection.

## 7. Bancs, portes, build, lint, invariants
| contrôle | 34df66b75 | 11057c4c2 |
|---|---|---|
| banc audio `dispoteam-audio.test.jsx` | **35/35** (rouge **10/35** sur 33aa1d16f, rejoué) | **40/40** |
| ma sonde (15 tests) | 15/15 | 15/15 |
| banc navigateur | vert, exit 0 | vert, exit 0 (dont `rennenOk`) |
| `src/modules/dispoteam` | 112 verts + 6 rouges (tous dans `dispoteam-audio-branche.test.jsx`) | 117 verts + 6 rouges (idem) |
| `liens.mjs --plan --controle` | **0** | **0** |
| `refus-motif-leer.mjs` | **0** | **0** |
| `npm run build` | **0** (`git status` propre) | **0** |
| App.jsx / roles.js / styles.js | 22 520 / 1 901 / 21 440 | idem |
| hex/rgba dans audioStil.js | 0 | 0 |

- **ESLint sur les fichiers touchés** : à 34df66b75, il y a 5 erreurs, contre 3 à la base. Les 2 nouvelles :
  - AudioAufnahme.jsx:78 `react-hooks/refs` : `phaseRef.current = onPhase` pendant le rendu. Elle vient de 633da5622 (`onPhase`).
  - dispoteam-audio.test.jsx:19 `anzeigeArt` importé mais inutilisé. Il l'est devenu en 633da5622, quand le banc de l'ancien client a été réécrit.

  Les 3 erreurs anciennes : `only-export-components` :24, `set-state-in-effect` :104, `Buffer` non défini dans le banc. À 11057c4c2, `wiedergabe.js` et le banc navigateur sont propres. → **Mineur m-T3-4.**
- **Banc de branchement** (633da5622) : il est volontairement ROUGE (6/8) et il est **dans le glob par défaut** de vitest, si bien que `npm test` et tout `npx vitest run src/modules/dispoteam` sont rouges tant que dispoteam-modern n'a pas branché. Le train ne doit pas l'inscrire dans les bancs du lot avant ce branchement. → **Mineur m-T3-5** (c'est un constat de procédure).
- **BRANCHEMENT.md:25** : `nimmtAuf = ["startet","nimmt-auf","stoppt","fertig"]`. « stoppt » est inclus. **OK.**

## 8. Captures 390 px (clair et sombre)
- `startet` affiche le texte « Mikrofon wird geöffnet… », un Abbrechen et un micro plein, sans voile à 50 %. `stoppt` après 2:00 affiche « Aufnahme wird beendet … » avec Senden.
- « Zu groß » montre une prise de 2:00 à 192 kbit/s, soit environ 2,9 Mo : c'est réaliste, et Senden est désactivé.
- Les bulles (spielt, bereit, lädt, nicht verfügbar) sont lisibles dans les deux thèmes. En sombre, le micro de `startet` est rose sur fond foncé et le Senden désactivé est peu contrasté, ce qui reste acceptable.
- Je n'ai vu aucun débordement à 390 px.

## Mineurs (aucun bloquant, aucun majeur)
- **m-T3-1** aufnahme.js:127/133 : un pas de plus de 1,5 s arrête la prise, sans message. C'est un faux arrêt sur un fil principal bloqué, et sur un appareil à tics de 2 s, l'arrêt tombe à 0:01.
- **m-T3-2** AudioAufnahme.jsx:112/125 : les chemins Senden du composant (verrou, attente pendant `stoppt`) ne sont couverts par aucun banc du lot. N17 et N18 survivent, ainsi que N2 et N13.
- **m-T3-3** Le banc navigateur n'est câblé nulle part : ni vitest, ni npm, ni train.
- **m-T3-4** ESLint : 2 erreurs nouvelles (AudioAufnahme.jsx:78, dispoteam-audio.test.jsx:19).
- **m-T3-5** Le banc de branchement, volontairement rouge, est dans le glob vitest par défaut.
- **m-T3-6** (11057c4c2) wiedergabe.js:25/29-30 : après un `play()` rejeté, le numéro est périmé, et la reprise native suivante cède à tort une fois. Ce cas survit aussi à la réinscription. W4 et W7 ne sont tués par aucun banc.

Toutes les sondes et tous les mutants ont été écrits dans un worktree jetable, puis supprimés. Aucune branche de lot n'a été modifiée.
