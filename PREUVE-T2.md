# PREUVE T2 — relecture adverse de `coord/dispoteam-audio` @ 33aa1d16f

## VERDICT : ACCEPTÉ (avec mineurs)

Les deux bloquants (B1, B2) et les deux majeurs (M3, M4) de T1 sont corrigés. Je l'ai vérifié par mes propres sondes et mutants, pas seulement par les bancs du lot. Aucun nouveau bloquant ni majeur n'est apparu. Les mineurs restants sont listés ci-dessous.

## Identité
- 33aa1d16f : `git show | git patch-id --stable` → `3fdd7ac9d737e7eac4bce7ad53917b612302e46c`. Le patch-id annoncé est **confirmé**.
- Graphe : 07a9a2661 → da9a3ffb3 (merge de 073e02c4c, sans rebase) → 33aa1d16f. Le merge ne fait qu'ajouter : `073e02c4c..da9a3ffb3` = 14 fichiers audio, aucune ligne retirée.
- `git diff 073e02c4c 33aa1d16f` : `src/modules/dispoteam/audio/*`, 1 .md, 4 png, et `src/lib/files.js` (+2/−1).
- Le changement de `files.js` ne fait qu'extraire une constante : `DATEI_DATA_URL_MAX=3400000`, et `prepFile` compare désormais à cette constante. Même borne et même message (« Datei zu groß (max. ~2,5 MB) ») : le comportement est **identique**.

## 1. Sondes de T1 rejouées (fichier jetable, supprimé)
| sonde | T1 | T2 |
|---|---|---|
| R1 démontage pendant getUserMedia, flux livré en retard | piste ouverte, phase `nimmt-auf` | piste **arrêtée** (aufnahme.js:74), rien n'enregistre |
| R2 double clic micro | 2 gUM, 1 flux orphelin | **1 seul gUM** (verrou `startet`, :65), piste et AudioContext fermés |
| R3 `rec.start()` lève | rejet non rattrapé, piste ouverte | phase `fehler`/`start-fehler`, piste arrêtée, AudioContext fermé, aucun rejet |
| R3b `new MediaRecorder` lève | — | `fehler`/`nicht-moeglich`, piste arrêtée |
| Bord de taille, VRAI `prepFile`* | écart de 595 755 o | `AUDIO_MAX_BYTES`=2 549 973 : la taille max passe ; max+1 → « Sprachnachricht zu groß (max. 2,5 MB) » ; `prepFile` à max+3 refuse. Webm/opus et mp4 cohérents. |

\* Node n'a pas de FileReader et le dépôt n'a ni jsdom ni happy-dom. J'ai donc remplacé FileReader par une version qui produit `data:<type>;base64,<b64>`, comme un navigateur. `prepFile` lui-même est le vrai.

## 2. Mutants (banc audio, 27 tests)
| mutant | verdict |
|---|---|
| M1a (T1, survivant) : catch de `new MediaRecorder` sans nettoyage (aufnahme.js:77) | **tué** (1 rouge) |
| M1c : catch de `rec.start` sans nettoyage (:98) | tué |
| M1d : flux tardif non fermé (:74) | tué (2 rouges) |
| M2 : verrou `startet` retiré (:65) | tué |
| M3b (T1, survivant) : `blaseVerbinden` sans `anmelden` (wiedergabe.js:101) | **tué** (2 rouges) |
| M3e : écouteur `play` natif retiré (wiedergabe.js:73) | tué |
| M3c : AudioBlase n'appelle plus `blaseVerbinden` (AudioBlase.jsx, effet `[el]`) | **SURVIT** |
| M3d : la réécoute ne s'inscrit plus (AudioAufnahme.jsx:79) | **SURVIT** |

Lecture de M3c et M3d : les fonctions sont testées, mais les deux lignes qui les branchent dans les composants ne le sont pas, parce qu'aucun environnement DOM ne permet de jouer les effets React. Le code est juste à la lecture. C'est donc un mineur de banc. L'annonce « M3b tué » est vraie pour `wiedergabe.js`, fausse pour la ligne qui l'appelle.

## 3. Nouveaux trous cherchés
- **Abbrechen pendant `startet`, puis nouveau clic** (API) : j'ai testé trois ordres (gUM1 après gUM2, gUM1 avant gUM2, gUM1 refusé tard). Dans les trois cas, le flux 1 est fermé dès son arrivée, l'enregistrement 2 tourne, et tout est fermé à `entsorgen`. Abbrechen suivi d'un refus tardif reste en `bereit`, sans message parasite. **OK.**
- **Démontage pendant decodeAudioData** (envoi en cours) : l'AudioContext de `wellenformBerechnen` est fermé dans le `finally` (audioSpeichern.js:37). Le recorder a déjà été entsorgé, et `abbrechen()` puis `setState` sur un composant démonté ne font rien. Le dépôt continue, ce qui est voulu puisque Senden a été cliqué. Aucune fuite.
- **Page cachée (visibilitychange)** : rien n'est géré, aucun écouteur. Sonde N4 : horloge figée 5 min puis un tic → `fertig` avec `dauerMs`=120 000, durée prise sur l'horloge et non sur le média. → mineur m3.
- **Lecture unique entre deux fils ouverts** : l'ensemble des lecteurs est global au module. A joue puis B joue → A en pause. La réécoute joue → A et B en pause. B fermé puis A joue → OK. **OK** dans un même document ; deux onglets ne sont pas couverts, ce qui est normal.

## Mineurs restants
- m1. AudioAufnahme.jsx:58-62 — en phase `startet`, la vue n'offre que le micro désactivé : **pas de bouton Abbrechen**. Si la demande d'autorisation reste en suspens (fenêtre d'autorisation ignorée), l'écran reste bloqué jusqu'au remontage. L'API sait annuler (aufnahme.js:118), mais l'interface ne l'expose pas.
- m2. aufnahme.js:111/124 — « Stopp und anhören » puis Abbrechen avant `onstop` (arrêt asynchrone du navigateur) : on passe en `bereit`, puis en `fertig`, et l'annulation est défaite (sonde N2). Avec Senden comme premier geste, le message part malgré Abbrechen. Cause : la ligne 124 ne met pas `rec=null` et ne pose pas `verwerfen`.
- m2b. aufnahme.js:65 — un clic sur le micro pendant l'arrêt asynchrone (phase encore `nimmt-auf`) est ignoré sans retour (sonde N3).
- m3. Pas de `visibilitychange` : l'enregistrement continue page cachée, et la durée vient de l'horloge murale (voir N4).
- m4. Course arrêt automatique 2:00 / Senden (constat 6 de T1) : toujours là. `stoppen()` rend `null` si `onstop` est en attente, et Senden ne fait rien (AudioAufnahme.jsx:114).
- m5. vertrag.js:16 — le contrat, annoncé « sans dépendance », importe maintenant `lib/files.js`, donc toute la chaîne `storage.js`. Une constante feuille serait plus sûre pour un futur import depuis `logic.js` ou le service worker.
- m6. vertrag.js:27 — la liste blanche accepte des `mime` plus longs que le type de référence, par exemple `audio/ogg; codecs="opus,vorbis"` : borne trop large de 6 octets, et c'est le message de `prepFile` qui revient (sonde N5). Le recorder ne produit jamais ces types : le cas est théorique.
- m7. Un `decodeAudioData` qui ne rend jamais la main garde `busy` pour toujours : pas de délai maximal.
- m8. Bancs : M3c et M3d survivent (voir §2).

## 4. Bancs, portes, build, invariants (à 33aa1d16f)
- `TZ=Europe/Berlin npx vitest run src/modules/dispoteam` → **0**, 9 fichiers, 102 tests (banc audio 27).
- Les 25 fichiers de test qui importent `lib/files.js` (git grep) → **0**, 25 fichiers, 326 tests.
- `liens.mjs --plan --controle` → **0** ; `refus-motif-leer.mjs` → **0** ; `npx vite build` → **0**.
- App.jsx 22520, roles.js 1901, styles.js 21440 : OK. audioStil.js : 0 hex ou rgba. Aucun artefact fabriqué, `git status` propre.

## Captures 390 px (clair et sombre)
- Corrigé : le bouton de vitesse est redevenu une pastille ; « max. 2:00 » tient sur une ligne ; le lecteur de réécoute prend la largeur ; Senden est désactivé quand la prise est trop lourde.
- Restent :
  - « Mikrofon wird geöffnet » est un rond rose pâle (couleur de danger à 50 % d'opacité), sans texte et sans Abbrechen (m1) ;
  - l'état « Zu groß » montre toujours une prise de 1:58, irréaliste à 32 kbit/s (données de démo) ;
  - en sombre, le Senden désactivé est peu contrasté, ce qui reste acceptable.
