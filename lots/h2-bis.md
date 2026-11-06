# Passation H2-bis — la file d'écritures du client (gate-sweep) — 06.11.2026, ~18 h 15

Dépôt Wilyjames/josan-app (React 19 / Vite 8, vitest 4). Langue de travail : français. Ce fichier se suffit à
lui-même : tout ce qui y est tranché ne se redemande pas. Heures en UTC (heure de Berlin = UTC + 1).

---------------------------------------------------------------------------------------------------------------
## 0. PROMPT DE REPRISE (à coller tel quel dans une session neuve)

> Tu reprends le lot « H2-bis » (gate-sweep : la file d'écritures du client) du LAUF 4 de josan-app.
> Réponds en français. Charge d'abord le skill `lauf4-lot`, puis lis EN ENTIER `lots/h2-bis.md` de la branche
> `origin/coord/uebergabe` (`git fetch origin coord/uebergabe && git show origin/coord/uebergabe:lots/h2-bis.md`).
> Ta seule branche d'écriture est `coord/h2-bis`, tête attendue `4aeeb0f2c` : `git fetch origin coord/h2-bis &&
> git checkout -B coord/h2-bis origin/coord/h2-bis`. Avance rapide seulement ; jamais de force-push, de stash,
> de PR, de merge ; rien vers les branches A ou B ; aucune migration ; aucun artefact fabriqué posé.
> Avant tout geste, vérifie : `wc -l < src/legacy/App.jsx` = 22520, et la suite du §8 à 0 rouge.
> État : le tour 7 (`f9e3dbd1c` + `4aeeb0f2c`) est livré, RENDU envoyé, EN RELECTURE chez le coordinateur.
> Prochain geste : obtenir ce verdict. Le coordinateur de TON compte (celui qui t'a lancé) le donne ; pour joindre
> l'ancien coordinateur, suis `KANAL.md` de `coord/uebergabe` (branche `coord/kanal`). Pas de sleep, pas de boucle.
> ACCEPTÉ → lot fini (voir §9). REJETÉ → tour 8 au-dessus de `4aeeb0f2c`, même patron : banc ROUGE sur la tête
> rejetée, correctif, VERT, MUTANTS tués ; portes 0/0 ; ERZEUGEN gate-sweep 40/40 ; build 0 ; App.jsx 22520 ;
> push ; RENDU (sha, patch-id --stable, rouge/vert/mutant par point, 12 lignes au plus) par `send_message`.
> Pied de commit : celui de `git log -1 --format=%B origin/coord/h2-bis | tail -2`, avec l'URL de TA session.
> Une question = une seule, avec ta recommandation, au coordinateur ; jamais au propriétaire.

---------------------------------------------------------------------------------------------------------------
## 1. Identité

| | |
|---|---|
| Branche d'écriture | `coord/h2-bis` (et rien d'autre) |
| Tête | `4aeeb0f2c71aeca5b235d10eec782a049b53998d` |
| Socle des numéros de ligne de storage.js | `57734cf9b` |
| Patch-id du dernier RENDU | `git diff 8587f0f62 4aeeb0f2c \| git patch-id --stable` = `3d4b27dbb1b89f5ec788b56fe858d00d070646db` |
| Preuves du coordinateur | `origin/coord/preuves-h2b-t3` : PREUVE.md (T3, `8c6c10042`), sondes S1-S8 (`5d852b547`), PREUVE-T4.md (`c4fd2412a`), sondes N1-N5 (`01273da3e`), PREUVE-T5.md (`306ebb007`), PREUVE-T6.md (`6360550aa`) |
| Brief du tour 3 | `origin/coord/sync-fenetres:SYNC/REPRISE-gate-sweep/H2-BIS-TOUR3.md` (commit `f4ec957f0`) |
| Historique du lot (fenêtres d'avant) | `origin/coord/sync-fenetres:SYNC/ETAT-gate-sweep.md` |
| Captures du tiroir | `docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/H2-BIS-T6/tiroir-clair.png`, `tiroir-sombre.png` |

---------------------------------------------------------------------------------------------------------------
## 2. Historique complet, tour par tour

Le lot : la file locale des écritures (`src/lib/storage.js`, clés `ausstand:*`) — mise en file hors ligne,
fusion automatique des collisions (trois voies), trace au Verlauf des valeurs écrasées, borne contre la boucle
de fusion, journal local des mouvements, Papierkorb, Diagnose « Warteschlange & Papierkorb ».

### Tours 1-2 (fenêtres précédentes, 06.11 matin, jusqu'à `c5a76011a`)
`9c490eecf` (1 · ausstand:basis suit les autres onglets), `fc23aa233` (2 · collision sur clé déjà retenue),
`ed875efbe` (3 · journal des sorties de file), `c88d84da9` (4 · trace > 60 Kio coupée), `1105831e3`
(5 · borne « schleife » : 5 fusions de la même (clé, ts) → garée), `285d123cf` (6 · Diagnose Warteschlange &
Papierkorb hors d'App.jsx), `5fe582c42`, `da342b9b7` (rouges hérités de H2, versionVergessen), `7fcb4f0c5`
(relecture interne), `67f0af664` (tour 2 : M1 « la coupe ne sert qu'à spur-offen quand la copie locale existe »,
M2 « la décision remet le compteur à zéro », mineurs), `c5a76011a` (D9 fail-closed). Artefacts de chaîne posés
à l'époque : `287fab6da`, `29dbdaecd`, `8628e16cd` (ce lot n'en pose plus). Essai à blanc vers A sur `c8c924263`
(tour 2) : 47 cherry-picks (36 H2 sans `a0cc2762b` + 11 H2-bis) sans conflit, 35 bancs / 150 tests verts.

### Tour 3 — tête `2097587ee`, patch-id `49a3e6c48c76f58749792d89175f396e12b3e2bd` — REJETÉ (PREUVE.md)
Correctifs du rejet de `c5a76011a` :
- MAJ-1 : `imVerlauf` n'embarquait que `konflikte.slice(0,200)` → `ganz` exige `konflikte.length<=200`.
- m1 : trace > 64 Kio garée sous la fausse cause « schleife » → cause `spur_zu_gross` ; `schleifeZaehlen`
  ne compte que les fusions ABOUTIES (`r==="gesendet"`).
- m2 : `ausstandBestaetigen` vidait le compteur AVANT de vérifier l'entrée → après la vérification.
- m3 : `ausstand_schleife_gestoppt` écrivait `nachher:"beiseitegelegt"` → `"geparkt"`.
- m4 : journal sous la clé neuve `ausstand:journal2`, ≤ 500 lignes, 1 lecture + 1 écriture par sSet,
  « eingereiht » sur le disque AVANT l'envoi.
- m5 : `ausstandWiederherstellen` écrit « wiederhergestellt » au journal.
Banc `h2bis-tour3.test.js`. Constats du rejet : MA-1 (une trace impossible — S1 > 200 conflits, S2 une valeur
> 20 000 signes, S3 sous 64 Kio compacte mais au-dessus en `jsonb::text` — n'était ni garée ni comptée : boucle
sans fin, Tafel sans cause) ; mi-1 (remplacement = 2 lectures/écritures), mi-2 (journal sans fin de ligne),
mi-3 (« gesendet » en mémoire 500 ms), mi-4 (nom de la personne en clair), mi-5 (spur_zu_gross décidée regarée),
mi-6 (ancienne clé jamais purgée).

### Tour 4 — tête `bf019f459`, patch-id `886788e89a22dbd5c338b3cc0a5edd4b07b17379` — REJETÉ (PREUVE-T4.md)
- MA-1 : sans copie locale, la trace part ENTIÈRE ou l'entrée est garée `spur_zu_gross` au 1er tour (> 200 conflits,
  une valeur > VERLAUF_WERT_GRENZE, ou > 65 536 octets MESURÉS comme `jsonb::text`). Parcage dit : « geparkt » au
  journal + ligne Verlauf `ausstand_spur_zu_gross` (nachher geparkt, sans valeur). Bord exact au banc.
- mi-1 à mi-6 corrigés (mi-5 de ce tour « la décision fait partir » fut ANNULÉ par la décision du tour 5).
Banc `h2bis-tour4.test.js`. Constat du rejet B-1 : une entrée `spur_zu_gross` DÉCIDÉE écrasait la valeur du
collègue sans copie (N1 250 conflits ; N2 5 × 15 000 signes ; N3 décision posée, réseau tombé, collègue réécrit,
saisie perdue) ; mineur : grund en clair au journal. Sondes N4 (bord exact sur 9 jeux de caractères) et N5
(`\u0000`, surrogat seul) : conformes.

### Tour 5 — tête `5ed312f0c`, patch-id `10f4861e44a20a7f475238757b5a36cea8f3c7e8` — ACCEPTÉ (PREUVE-T5.md)
Décision du coordinateur (§3, 15:15) appliquée :
- (1) `ausstandBestaetigen` refuse une entrée garée `spur_zu_gross` ; la trace impossible gare TOUJOURS, même une
  entrée décidée pour une autre cause. Deux gestes : fichier (`ausstandAlsDatei`) puis Papierkorb, ou Papierkorb.
- (2) plus de geste groupé : une par une (`haltGesten`).
- (3) `geparkt.sv` → `entschiedenAuf` ; serveur changé avant l'envoi → décision effacée (`entschiedenGilt`).
- (4) N1, N2, N3 en bancs. Mineur : motif haché (`g-…`).
- Journal : PLUS de minuteur (le minuteur de 500 ms du tour 3 écrivait au milieu d'une passe sans rapport :
  `k4-lesen-schreibt-nie-dokumente` ⑤ rouge depuis `2097587ee`) ; choix accepté.
Banc `h2bis-tour5.test.js`. Réserve : en ligne, le bandeau ne s'affiche pas → le fichier n'était jamais proposé
en ligne → tour 6 (tiroir du bureau).

### Tour 6 — tête `8587f0f62` (3 commits) — REJETÉ (PREUVE-T6.md) ; les 6 points tiennent
- `8901e6f10` (patch-id `4f719c7dad5b1dd942cb60528972e65d19c0df67`) : 3 nom de fichier haché
  (`meine-version-<h8>-<ts>.json`), 4 export refusé sans compte connu, 6 limite « schleife » déclarée.
- `6ecdafbe8` (`cf6a6a24a1136beb286eaec76605c45dedff192e`) : 2 rejeu Diagnose → REJEU_ZU_GROSS.
- `8587f0f62` (`0f286931f63f72dae8bf6a32c327238d34f53f6e`) : 1 tiroir du bureau (jeton App.jsx), 5 = (c).
- Ensemble `git diff 5ed312f0c 8587f0f62` : `60c197c95327fec5a4ff2453ffdc240623321887`.
Banc `h2bis-tour6.test.js`. Constats : B-1 venu du TOUR 5 (manqué par la relecture T5) — `useRef` appelé APRÈS
deux retours anticipés dans OfflineLeiste → au passage hors ligne, toute l'app plantait et la saisie était perdue ;
mi-1 (« Verwerfen attend le fichier » sans banc), mi-2 (import statique ET dynamique du même module), mi-3
(échec en console seulement), mi-4, mi-5 (boîte « Verwerfen » derrière « Version des Kollegen behalten »),
mi-6, mi-7.

### Tour 7 — tête `4aeeb0f2c` (2 commits) — RENDU envoyé, EN RELECTURE
- `f9e3dbd1c` (patch-id `5ac56f3ab7e67b2d77937da765681f1d73f8f8cb`) : mi-1, mi-3, mi-5 (ausstandDatei.js ; App.jsx 3945/3947).
- `4aeeb0f2c` (`e385b7a0fad1233150f537c882f0b0f0930d4d0f`) : B-1 (hooks remontés), mi-2 (import dynamique partout).
- Ensemble `git diff 8587f0f62 4aeeb0f2c` : `3d4b27dbb1b89f5ec788b56fe858d00d070646db`.
Banc `h2bis-tour7.test.js` : 9 rouges sur `8587f0f62` → 9 verts ; 10 mutants tués. ESLint rules-of-hooks 1 → 0.
mi-4, mi-6, mi-7 acceptés tels quels.

---------------------------------------------------------------------------------------------------------------
## 3. Décisions du coordinateur, avec leur heure (06.11.2026, UTC)

| Heure | Décision |
|---|---|
| 14:11 | Brief du tour 3 posé (`f4ec957f0`) : MAJ-1 et m1-m5 ; rien vers A ni vers B. |
| 14:20 | Clause 548 (modèles) LEVÉE pour toute la flotte, sur autorisation du propriétaire (trace `SYNC/GO.md:116`). |
| 14:45 | Tour 3 REJETÉ (MA-1 + mi-1..mi-6) ; les bornes ne montent jamais ; banc au BORD de 64 Kio (mutant « seuil + 4096 » doit mourir). |
| 14:59 | Règle de la flotte : toute question « pour le propriétaire » va au coordinateur, qui tranche ; ne jamais bloquer. |
| 15:15 | Tour 4 REJETÉ (B-1). DÉCISION : une `spur_zu_gross` n'écrase JAMAIS le serveur ; deux gestes seulement (« Version des Kollegen behalten » = ausstandVerwerfen ; « Meine Version als Datei sichern » = fichier JSON puis Papierkorb) ; le bouton « senden » n'existe pas pour elles ; la Tafel dit pourquoi ; le groupé ne touche plus les garées ; `entschieden` s'efface si le serveur change ; N1-N3 en bancs ; grund haché. |
| 16:01 | Tour 5 ACCEPTÉ ; minuteur retiré : accepté ; tour 6 ordonné (1 tiroir, JETON App.jsx 3943-3947 ; 2 rejeu ; 3 nom haché ; 4 compte inconnu ; 5 registre ; 6 schleife déclarée ; captures clair/sombre). |
| 16:03 | Point 5 = (c) : phrases par `tt()`, citées dans commit et RENDU ; pas de registre, pas de traduction ; ne pas toucher `docs/ANFORDERUNGEN-WORTLAUT.md`. |
| 16:44 | Tour 6 REJETÉ (B-1 hooks) ; tour 7 : B-1, mi-1, mi-2, mi-3, mi-5 ; mi-4, mi-6, mi-7 acceptés ; App.jsx 3945 et 3947 seulement. |
| 16:54 | Passation demandée ; 17:13 : passation au maximum de détail (ce fichier). |

Phrases allemandes neuves (toutes du coordinateur, par `tt()`, sans registre) :
« zu groß, um die Kollegen-Version zu sichern » · « Meine Version als Datei sichern » · « Version des Kollegen
behalten » · « Version des Kollegen behalten? » · « Datei konnte nicht gesichert werden — nichts wurde verworfen ».
Toute autre phrase doit être réutilisée de l'existant (grep dans src) ; sinon, demander au coordinateur.

---------------------------------------------------------------------------------------------------------------
## 4. Fichiers et fonctions clés (lignes à `4aeeb0f2c`)

### src/lib/storage.js (3293 lignes ; numéros de `57734cf9b` à préserver jusqu'à la l. 3197)
- `HALTEGRUENDE` (l. 20) = {kollision, verweigert} : seules ces entrées attendent un geste.
- Mise en file (l. 1112-1115) : `entschieden` + `entschiedenAuf` voyagent avec la MÊME saisie redéposée ; `h2bisMerkJournal`.
- `ausstandBestaetigen` (l. 1138) : refuse `spur_zu_gross` (l. 1140), vide le compteur de boucle APRÈS vérification, pose `entschieden` + `entschiedenAuf: geparkt.sv`.
- `korbAnhaengen` (l. 1224, Papierkorb sans borne) ; `ausstandVerwerfen` (l. 1240, journal : motif haché) ; `ausstandWiederherstellen` (l. 1293, journal « wiederhergestellt », acteur haché).
- `ausstandErledigt` (fin de la l. 1331) ; `ausstehendeSchreibungen` (l. 1393 : `wartetAufBestaetigung` = garée, champ `geparkt`).
- `VERLAUF_WERT_GRENZE=20000` (l. 2224) ; `ausstandAutomatischSpur` (l. 2231 : nachher « geparkt » pour `ausstand_schleife_gestoppt` et `ausstand_spur_zu_gross`) ; `spurBegrenzt` (l. 2256) ; `spurOhneWarten` (l. 2277) ; `spurNachholen` (l. 2283).
- `ausstandSelbstErledigenRoh` (l. 2338) ; l. 2342 : borne « schleife », puis fusion ; `schleifeZaehlen` seulement si « gesendet ».
- `zusammenfuehrenUndSenden` (l. 2360) : l. 2382 `h2ParkGrund(… eintrag: entschiedenGilt(…))` puis parcage avec `sv` ; l. 2399 `ganz` ; l. 2400 `if(!ganz||spurZuGross(zeile))return spurZuGrossParken(…)` (jamais d'envoi sans trace entière quand la copie locale manque).
- `h2Geparkt` (l. 2971) ; `h2ParkGrund` (l. 2976) ; `zurEntscheidungParken(key,eintrag,ursache,sv)` (l. 2985 : pose `geparkt.sv`, efface `entschieden`).
- Journal : `FILE_JOURNAL_KEY="ausstand:journal2"`, MAX 500 (l. 3103) ; `fileJournal` (l. 3120 : seuls « ersetzt » et « gesendet » attendent en mémoire) ; `ausstandJournal` (l. 3137).
- `spurDetailsKappen` (l. 3151) ; `SCHLEIFE_KEY="ausstand:fusionen"`, `SCHLEIFE_MAX=5` (l. 3170) ; `schleifeErreicht` (l. 3172) ; `schleifeZaehlen` (l. 3173) ; `SPUR_TABELLE_GRENZE=65536` (l. 3186) ; `spurDetailsFuer` (l. 3187, mesure `jsonb::text`) ; `schleifeVergessen` (l. 3196) ; `schleifeSpur` (l. **3197**, repère fixe).
- Ajouts de fin : `spurZuGross` (l. 3205) ; `fileJournalLeeren` (l. 3206 : répare la fin, purge l'ancienne clé, recoupe à 500 ; écouteurs `pagehide` / `visibilitychange`) ; `spurPgBytes` (l. 3235) ; `fileAkteurHash` (l. 3240) ; `spurZuGrossParken` (l. 3241) ; `fileGrundHash` (l. 3262) ; `entschiedenGilt` (l. 3264) ; `ausstandAlsDatei` (l. 3275 : compte connu exigé) ; bloc « LIMITE DÉCLARÉE » (l. 3286).

### src/lib/ausstandDatei.js (chargé UNIQUEMENT par `import()`)
`DATEI_FEHLER` (l. 14) ; `dateiSichern(key)` (l. 17 : vrai seulement après `a.click()` sans erreur) ;
`kollegenVersionBehalten(key,{frage,wer})` (l. 31 : boîte « Version des Kollegen behalten? ») ;
`dateiSichernUndBehalten` (l. 41 : Papierkorb QUE si le fichier est parti) ; `gestenMeldung(r)` (l. 47).

### src/components/OfflineLeiste.jsx (bandeau hors ligne)
Hooks tous en tête ; `einzeln = useRef(null)` (l. 73) ; retours anticipés l. 226 (`modus() !== "team"`), l. 243,
l. 260 (`if (online) return null;` : en ligne le bandeau ne s'affiche JAMAIS) ; `bestaetigen` (l. 290, ne confirme
que `einzeln.current`) ; `verwerfen` (l. 327) ; `zuGrossGeste` (l. 344, import dynamique) ; `halt.map` (l. 396).

### src/legacy/App.jsx (tiroir du bureau, `WarteschlangeFuss`)
`verwerfen` (l. 3895) ; l. 3943-3948 : 3945 (motif + deux boutons `spur_zu_gross`, ouvre l'alternative JSX), 3947
(la referme ; « ✕ Verwerfen » pour les autres motifs) ; 3946 inchangée.

### Autres
- `src/lib/kollisionsText.js` : `haltZeile` (l. 208 : `zuGross`, motif) ; `haltGesten` (l. 353).
- `src/modules/diagnose/warteschlange.js` : `warteschlangeBild` (l. 29) ; REJEU_* (l. 79-82) ; `warteschlangeRejeu` (l. 84).
- `src/modules/diagnose/components/WarteschlangeTafel.jsx` : l. 66, phrase `spur_zu_gross` dans la colonne motif.

---------------------------------------------------------------------------------------------------------------
## 5. Bancs (tous verts à `4aeeb0f2c`)

| Banc | Prouve | Tests |
|---|---|---|
| `src/__tests__/h2bis/h2bis-tour3.test.js` | MAJ-1, m1-m5 | 9 |
| `src/__tests__/h2bis/h2bis-tour4.test.js` | S1-S3, bord 64 Kio (`jsonb::text`), mi-1..mi-6, pagehide | 12 |
| `src/__tests__/h2bis/h2bis-tour5.test.js` | N1, N2, N3, décision pour une autre cause, décision effacée, motif haché | 10 |
| `src/__tests__/h2bis/h2bis-tour6.test.js` | tiroir, rejeu, nom haché, compte inconnu, schleife déclarée | 7 |
| `src/__tests__/h2bis/h2bis-tour7.test.js` | **RENDU vite + Chromium** : en ligne → hors ligne (« Kein Netz ») → en ligne, sans « Rendered more hooks » ; hooks avant le 1er retour ; mi-1/2/3/5 | 9 |
| `src/__tests__/h2bis/*` + `src/__tests__/h2/*` | H2 et H2-bis tours 1-2, sondes zz-* du coordinateur | 36 fichiers en tout |
| `src/__tests__/k4-lesen-schreibt-nie-dokumente.test.js` | aucune écriture différée pendant une passe | 6 |
| Épingles de source historiques | `components/__tests__/sim5-j-lohn-block-2-band-verwerfen`, `band-nennt-was-wartet-n404-suite`, `urgence-2210-nichts-wartet-auf-ok`, `agenten-bau7-app-monatsschloss-und-rueckwege`, `k4/meldung-aenderung-wartet-weg`, `lib/__tests__/agenten-konf2-S97-…` | — |

Le banc de rendu démarre lui-même vite (`createServer`, port libre) et Chromium (`/opt/pw-browsers/chromium`),
ouvre `?dev=dispo`, clique « Administrator », bascule `context.setOffline(true/false)`. ~30 s. Sans Chromium, il
échoue explicitement (il n'est pas sauté). Dernière suite ciblée : 237 fichiers / 3896 tests, 0 rouge ; build 0 ;
portes 0/0 ; ERZEUGEN 40/40 ; App.jsx 22520.

---------------------------------------------------------------------------------------------------------------
## 6. Mutants (tous tués à `4aeeb0f2c`) et équivalents

- Tour 3 (10) : MAJ1 sans `length<=200` ; m1 sans parcage ; m1 compte tout ; m2 « M-i » (remise à zéro en tête) ;
  m3 beiseitegelegt ; m4 ancienne clé / sans recoupe / 2 écritures / eingereiht différé ; m5 sans ligne.
- Tour 4 (14 + celui du relecteur) : seuil ± 4096, `SPUR_TABELLE_GRENZE=65536+4096` (relecteur), mesure compacte,
  ganz seul, sans journal, sans Verlauf, ersetzt immédiat, sans réparation, verworfen différé, jamais vidé, nom en
  clair, sans purge ; puis « minuteur » et « pagehide sans vidage ».
- Tour 5 (12) : décidée part sans copie ; Bestaetigen accepte zu_gross ; groupé confirme les garées ; zu_gross a
  un envoi ; décision éternelle ; sans version au parcage ; grund en clair ; fichier vide ; fichier d'un autre compte ;
  Tafel muette.
- Tour 6 (7) : tiroir sans motif / sans fichier / Verwerfen gardé ; rejeu dit Bestätigung ; nom en clair ; compte
  inconnu accepté ; limite non déclarée.
- Tour 7 (10) : B-1 hook après return ; MA tiroir sans fichier ; MB catch rend true ; MC sans `!d.ok` ; MH sans
  `a.click()` ; MI bandeau sans fichier ; mi-3 tiroir muet ; mi-5 boîte « Verwerfen » ; mi-2 import statique sous
  deux formes (`import "…"` et `import { … } from "…"` derrière un autre import sur la même ligne).
- Équivalents : aucun relevé. Note : « décidée part sans copie » survivait au tour 5 tant que `ausstandBestaetigen`
  refusait l'entrée (chemin masqué) ; tué par le banc « décidée pour une AUTRE cause, puis trace impossible ».

---------------------------------------------------------------------------------------------------------------
## 7. Limites déclarées (acceptées)

- **schleife** (l. 2342 ; bloc l. 3286 ; banc tour 6 · 6) : le parcage « schleife » ne lit pas le serveur (pas de
  `geparkt.sv`) ; sa décision n'a pas d'`entschiedenAuf` et survit à un changement du serveur. Sans perte : la fusion
  suivante reste tracée entière (copie locale ou Verlauf) ou garée `spur_zu_gross`.
- **mi-4** : « fichier produit » = téléchargement DÉCLENCHÉ (`a.click()`) ; le navigateur peut encore l'annuler.
  Filet : la boîte s'ouvre après, et le Papierkorb n'est jamais purgé.
- **mi-6** : le hachage 8 du nom de fichier est un pseudonyme, pas un anonymat (la clé est DANS le fichier).
- **mi-7** : la barre latérale est sombre dans les deux thèmes ; les captures clair / sombre du tiroir se ressemblent.
- En ligne, OfflineLeiste ne s'affiche jamais : en ligne, les gestes passent par le tiroir du bureau.
- « gesendet » peut manquer au journal si l'onglet plante sans `pagehide` avant la prochaine écriture du journal ;
  la file et le serveur portent la vérité, « eingereiht » est déjà sur le disque.

---------------------------------------------------------------------------------------------------------------
## 8. Jetons App.jsx, commandes, pièges

### Jetons
- Tours 6-7 : `src/legacy/App.jsx` lignes **3945 et 3947** seulement (le tour 6 avait 3943-3947), remplacements
  purs ; le fichier reste à **22520** lignes ; 3946 ne se touche pas.
- Plus ancien (fenêtres précédentes, ITEM 6 des ancres) : l. **21556** (`data-anker="ma-antrag-status"` sur le
  `st-chip`), déjà posé ; rien à y faire.
- Aucune migration ; aucun fichier SYNC sans demande expresse ; aucun artefact fabriqué posé.

### Commandes exactes
```
git fetch origin coord/h2-bis && git checkout -B coord/h2-bis origin/coord/h2-bis     # 4aeeb0f2c
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis src/__tests__/h2 > b.log 2>&1; echo EXIT=$?   # 0
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis/h2bis-tour7.test.js > r.log 2>&1; echo EXIT=$?   # rendu en ligne / hors ligne
npx eslint src/components/OfflineLeiste.jsx src/lib/ausstandDatei.js; echo EXIT=$?   # 0 (rules-of-hooks)
TZ=Europe/Berlin npx vitest run src/__tests__/k4-lesen-schreibt-nie-dokumente.test.js src/__tests__/agenten-bau7-app-monatsschloss-und-rueckwege.test.js src/__tests__/k4/meldung-aenderung-wartet-weg.test.js src/components/__tests__/sim5-j-lohn-block-2-band-verwerfen.test.js src/lib/__tests__/agenten-konf2-S97-die-vier-zeilen-die-niemand-lesen-konnte.test.js > e.log 2>&1; echo EXIT=$?
npm run build > build.log 2>&1; echo EXIT=$?; grep -A2 INEFFECTIVE_DYNAMIC_IMPORT build.log | grep -c ausstandDatei   # 0 et 0
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?      # 0
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?             # 0
ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js > g.log 2>&1; echo EXIT=$?; git status --short   # 40/40, arbre propre
wc -l < src/legacy/App.jsx                                        # 22520
grep -n "^function schleifeSpur" src/lib/storage.js               # 3197
git diff <tête rejetée> HEAD | git patch-id --stable              # pour le RENDU
```
Suite ciblée large (237 fichiers, ~10 min, en arrière-plan) : tous les bancs qui citent OfflineLeiste,
kollisionsText, WarteschlangeTafel, haltZeile, warteschlange, fuss-halt, ausstandDatei, ausstandBestaetigen,
ausstandJournal, ausstandWiederherstellen, schleife, spur_zu, ausstandSelbstErledigen, ausstandVerwerfen,
entschieden ou ausstandAlsDatei ; plus sim5-conf2, sim5-t6s, storage (src/lib/__tests__), audit-schirm-rendu,
agenten-speicher-kollision-und-wiederherstellung, agenten-bau-app-ronde6, agenten-bau7, h2bis, h2.

### Pièges
- **Hooks après un `return`** : dans OfflineLeiste, tout hook (useState, useRef, useEffect, useRechteStand…) va AVANT
  `if (modus() !== "team") return null;`. Sinon l'app plante au passage hors ligne (« Rendered more hooks than during
  the previous render »). ESLint `react-hooks/rules-of-hooks` le voit ; le banc de rendu aussi.
- **Écriture différée** : aucun minuteur dans le journal (cassait `k4-lesen-schreibt-nie-dokumente` ⑤).
- **`jsonb::text`** : la table Verlauf mesure `octet_length(details::jsonb::text)` (une espace après « : » et « , ») ;
  toute borne se mesure avec `spurPgBytes`, jamais avec `JSON.stringify(...).length`.
- **Numéros de ligne de storage.js** : remplacements sur place (même nombre de lignes), ajouts en fin.
- **`git checkout <rev> -- fichier`** réécrit aussi l'INDEX : pour essayer une vieille version, `git show <rev>:f > f`,
  puis remettre ta copie (ou `git reset -q -- f`).
- **Stub du global `URL`** dans vitest : casse le chargement des modules ; espionner `URL.createObjectURL` (vi.spyOn).
- **Banc de rendu** : rien à lancer à côté ; une suite > 120 s passe en arrière-plan, attendre sa notification.
- **Épingle bau7** : `✕ {tt("Verwerfen")}` doit rester à moins de 220 signes de `className="fuss-verwerfen"`.

---------------------------------------------------------------------------------------------------------------
## 9. Geste en cours et file

- En cours : RIEN. Le tour 7 (`4aeeb0f2c`) est livré, RENDU envoyé, en relecture chez le coordinateur.
- Arbre propre, tout est poussé : `origin/coord/h2-bis` = `4aeeb0f2c`, aucun fichier modifié ni non suivi.
- File :
  1. Verdict T7. REJETÉ → tour 8 (patron du §0). ACCEPTÉ → lot fini.
  2. Seulement si le coordinateur le demande : `SYNC/REPRISE-gate-sweep/H2-H2BIS-CHERRY-PICK-A.md` sur
     `coord/sync-fenetres` (ajouter `2097587ee`, `bf019f459`, `5ed312f0c`, `8901e6f10`, `6ecdafbe8`, `8587f0f62`,
     `f9e3dbd1c`, `4aeeb0f2c` ; essai à blanc `git worktree add --detach <dir> c8c924263`, `cherry-pick -x` dans
     l'ordre, bancs) et l'état en tête de `SYNC/ETAT-gate-sweep.md`. Rien vers A sans son accord.
