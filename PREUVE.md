# PREUVE — relecture adverse de `coord/dispoteam-audio` @ 07a9a2661

## VERDICT : REJETÉ

Deux fuites de micro sont reproduites (bloquant 1 et bloquant 2) : la piste reste
ouverte après un démontage pendant `getUserMedia`, et après un double clic sur le
micro. Le lot promet pourtant des pistes arrêtées à l'annulation et au démontage.

## Identité

- 07a9a2661 : patch-id `bddc29aa9c125716d631e78fb44aea89ac8d8a3d`. Le patch-id annoncé (bddc29aa9c12) est **confirmé**.
- Le parent est **c817a8a2d**. Ce n'est PAS `origin/coord/dispoteam-alle` (073e02c4c). La branche a 3 commits de retard : f433672c5, 6e4e87ca9 (l'ancêtre « 6e4e87ca9 ») et 073e02c4c.
  `git diff origin/coord/dispoteam-alle 07a9a2661 -- src` montre donc aussi 25 fichiers d'alle revenus en arrière (App.jsx, roles.js, logic.js, une migration supprimée…).
  Essai : cherry-pick sur 073e02c4c, propre, avec le même patch-id. Résultat : `vitest src/modules/dispoteam` → 0, 9 fichiers, 90 tests.
- Le diff du lot lui-même ne contient que des fichiers neufs : 9 fichiers dans `src/modules/dispoteam/audio/`, plus 1 .md TABLEAU et 4 png.

## Constats

### BLOQUANT
1. **aufnahme.js:59 (et 100) — un démontage pendant `getUserMedia` laisse le micro ouvert et l'enregistrement tourner.**
   `entsorgen()` met `tot = true` alors que `stream` et `rec` sont encore à null. Ensuite `getUserMedia` se résout, `starten` ne vérifie pas `tot`, et crée puis démarre le MediaRecorder. La ligne 63 remet aussi `verwerfen = false`.
   Sonde P1 : phase `nimmt-auf`, piste `stopped=false`.
   Scénario : on ferme le panneau pendant la demande d'autorisation. Le micro enregistre alors sans rien à l'écran jusqu'à l'arrêt automatique de 2:00.
2. **aufnahme.js:54-55 / AudioAufnahme.jsx:95 — un double clic sur le micro démarre deux `getUserMedia`. Le premier flux, son AudioContext et son intervalle sont perdus pour toujours.**
   La garde de `starten` ne regarde que `phase === "nimmt-auf"`, et le bouton n'est pas désactivé pendant l'attente.
   Sonde P2 : 2 `getUserMedia`, et après `entsorgen()` les pistes sont `[false, true]`. L'intervalle n°1 (`uhr` écrasé, ligne 82) n'est jamais arrêté.
   Scénario : double tap sur iPhone, et le témoin du micro reste allumé jusqu'au rechargement de la page.

### MAJEUR
3. **aufnahme.js:80 — `rec.start()` qui jette n'est pas rattrapé.** La promesse de `starten` est rejetée, et `onStart` (AudioAufnahme.jsx:95) ne l'attend pas : on obtient une unhandled rejection.
   Sonde P3 : `NotSupportedError`, phase `bereit` sans aucun message, piste non arrêtée, AudioContext non fermé.
4. **Limite 3 Mo incohérente — audioSpeichern.js:45 contre lib/files.js:16.** prepFile refuse un data-URL de plus de 3 400 000 caractères, soit au plus **2 549 973 octets** pour `audio/webm;codecs=opus`. AUDIO_MAX_BYTES vaut 3 145 728 octets.
   Un blob dans cet écart de 595 755 octets passe le premier contrôle, puis échoue avec « Datei zu groß (max. ~2,5 MB) ». Deux limites et deux messages différents, donc ; la limite annoncée de 3 Mo est fausse.
   Le banc « genau 3 MiB → resolves » utilise une fausse `prep` et affirme donc une chose fausse pour la vraie chaîne.
   En pratique, à 32 kbit/s, 2 min font environ 480 Ko. Le risque se limite à Safari s'il ignore `audioBitsPerSecond`.
5. **Bancs aveugles (mutants qui survivent).** Le chemin d'erreur après `getUserMedia` n'est pas testé (M1a). L'inscription de la bulle dans `wiedergabe` n'est pas testée (M3b). Les points 1 à 3 ne sont couverts par aucun banc.

### MINEUR
6. aufnahme.js:92 / AudioAufnahme.jsx:98 — **course entre l'arrêt automatique à 2:00 et Senden.** Si on clique pendant que `onstop` est en attente, `stoppen()` rend `null` et le clic ne fait rien ; on passe ensuite à la réécoute (sonde P5). Il n'y a ni double envoi ni perte, mais le clic est muet.
7. aufnahme.js (onstop) — **un enregistrement de 0 octet** arrive en phase `fertig` (sonde P4). Ce n'est que `audioSpeichern:44` qui le refuse ; ça dépend donc du branchement futur.
8. AudioAufnahme.jsx:86-92 — la garde contre le double envoi est `busy` en *state* (fermeture), pas un ref. Elle tient dans React 18 grâce au rendu entre les clics et au `disabled`. Pendant la phase `nimmt-auf`, Senden n'est pas désactivé, et c'est l'état `inactive` du MediaRecorder qui sauve la mise. Je n'ai pas reproduit de double envoi.
9. vertrag.js:55 — **`mime` non borné** : `audio/x" onerror="…` passe, et `dateiId` et `mime` n'ont pas de longueur maximale (sonde P7). Il n'y a pas d'injection aujourd'hui : React échappe les attributs et la bulle n'utilise pas `mime` (`src` = `datei.data`). Je recommande une liste blanche (`AUDIO_MIME_KANDIDATEN` et ses variantes).
10. AudioBlase.jsx:91/96 — la bulle ne valide ni `wellenform` (elle fait un `map` sur ce qu'on lui donne) ni le préfixe `data:audio/` du fichier lu. Elle compte sur `istAudioNachricht` en amont, qui n'est pas encore branché.
11. AudioAufnahme.jsx:45 — le lecteur de réécoute `<audio controls>` n'est pas inscrit dans `wiedergabe` : il peut jouer en même temps qu'une bulle.
12. AudioBlase.jsx:84 — l'écouteur `error` est anonyme et n'est jamais retiré. AudioBlase.jsx:95 : si l'élément est recréé, `tempo` est conservé mais `playbackRate` repart à 1.
13. AudioAufnahme.jsx:55 — `aria-pressed="false"` est figé, et la règle CSS `[aria-pressed="true"]` ne sert à rien. L'aria-label « Sprachnachricht, 0:42 » est correct (BlaseAnsicht:37). `tt(audioAriaText(...))` passe une phrase composée à `tt`, sans effet puisque `tt` est l'identité (i18n.js:17, maison 100 % allemande). Aucun texte sans tt qui ait un effet.
14. Rien à signaler sur : ObjectURL (révoqué dans le nettoyage de l'effet, AudioAufnahme.jsx:83) ; AudioContext de `wellenformBerechnen` (fermé dans `finally`) ; AudioContext d'enregistrement (fermé dans `aufraeumen`, sauf dans les cas 1 à 3). `ctx.close()` rend une promesse non rattrapée (bruit).

## Droits (lecture de `file:<id>`)
- La bulle passe par `getFile(dateiId)`, qui lit `sGet("file:"+id)` (files.js:184) : **confirmé**.
- `app_state_ma_lese_datei` (migrations/20261103180000…:262) : pour un MA, vrai seulement si l'une de ces conditions tient : il est l'auteur (`app_state_ma_dateiautor`) ; dokp où il est partie ; pièce inexistante ; son LN, Quali ou Antrag (`app_state_ma_datei`) ; sa Personalakte ; sa paie ou son document de santé. Un audio Dispo ne remplit aucune de ces conditions, donc `false`, et `app_state_ma_lesen_urteil` rend `false` (règle `file:*` = `eigene_datei`).
  **Confirmé SOUS CONDITION** : ce juge n'agit que si `app_state_ma_schalter.lesen_scharf = true`, valeur posée par `20261103180290_s1_schalter_ein.sql` (« à poser APRÈS le test staging »). Avec le retour arrière en un seul UPDATE, ou si cette migration n'est pas posée, le MA lit **tous** les `file:*` (constat C1). Je n'ai pas vérifié l'état de la prod : aucune base n'a été ouverte.
- **Qui d'autre** : toute session `authenticated` qui n'est pas une session MA. `app_state_lesbar` → `coalesce(…, lese_urteil, true)`. Il n'y a pas de ligne Lesematrix `file:*`, et `datei_urteil` / `datei_gesundheit` ne jugent que la paie et la santé. Donc **tout compte Dispo, quels que soient ses droits**, lit l'audio, même sans être dans la conversation. Le bucket `kv-dateien` suit la même règle (`kv_dateien_lesbar` = `app_state_lesbar`).
- **anon : non** : `revoke select … from anon` (20260807000000:64), policies `to authenticated`, bucket non public.

## Banc
- `TZ=Europe/Berlin npx vitest run src/modules/dispoteam` à 07a9a2661 : **code 0, 8 fichiers, 77 tests** (dont `dispoteam-audio.test.jsx` 15/15).
- Après cherry-pick sur 073e02c4c : code 0, 9 fichiers, 90 tests.

## Mutants (banc audio seul)
| mutant | effet | verdict |
|---|---|---|
| M1a : `aufraeumen()` retiré du catch de `new MediaRecorder` (aufnahme.js:62) | pistes non arrêtées sur erreur | **SURVIT** (15/15) |
| M1b : `aufraeumen` n'arrête plus les pistes | | tué (3 rouges) |
| M2 : limite 3 Mo retirée (audioSpeichern.js:45) | | tué (1 rouge) |
| M3a : `spielen` ne met plus les autres en pause (wiedergabe.js:13) | | tué (1 rouge) |
| M3b : la bulle ne s'inscrit plus (`anmelden` neutralisé, AudioBlase.jsx:79) | deux lectures en même temps dans le vrai fil | **SURVIT** (15/15) |

## Invariants, portes, build (à 07a9a2661)
- App.jsx 22520, roles.js 1901, styles.js 21440 : **OK** (identiques sur 073e02c4c).
- audioStil.js : 0 hex, 0 rgba ; les 12 jetons utilisés sont tous définis ailleurs.
- Aucun artefact fabriqué dans le commit (ni json, ni gate-sweep, ni kontrolle). `git status` reste propre après les portes et le build.
- `liens.mjs --plan --controle` → **0** ; `refus-motif-leer.mjs` → **0** ; `npx vite build` → **0**.

## Captures (`docs/AUTOPILOT/VT2609/LAUF-4/dispoteam-audio/`)
- Ce sont des vues de démonstration (« Daten erfunden »), pas le panneau réel : normal pour des composants isolés.
- En 390 px, le bouton de vitesse « 1× » / « 1,5× » devient un carré d'environ 56 px. Il est minuscule en 1440, et la bulle double de hauteur. C'est probablement la hauteur tactile minimale globale.
- En 390 px, « max. 2:00 » passe sur deux lignes. La barre de progression du lecteur de réécoute est très courte.
- L'état « Zu groß » montre une prise de 1:58, impossible à 32 kbit/s (environ 470 Ko). La barre n'a pas de lecteur (zone vide), et Senden reste actif, ce qui permet de réessayer à l'infini.
- Dark : contraste correct. Le bouton « lädt » (désactivé) est peu contrasté, ce qui est acceptable.

## Sondes
Les sondes P1 à P7 étaient dans un fichier de test jetable, supprimé : rien n'a été commité sur la branche du lot. Chaque sonde simule la séquence décrite dans le constat qui la cite.
