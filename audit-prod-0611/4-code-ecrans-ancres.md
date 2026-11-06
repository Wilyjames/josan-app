# Volet 4 — code, écrans manquants, ancres, gardes (PRODUCTION cfb9bb5b4)

Contrôle du 2026-11-06 (09:35–09:46), fait dans le worktree
`/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/prod` (HEAD = `cfb9bb5b4de472f5…`).
Aucune base de données, aucun navigateur, aucun commit, aucun push. Logs : `scratchpad/logs4/`.
Les artefacts que la chaîne a réécrits (13 fichiers `docs/AUTOPILOT/VT2609/LAUF-4/*.json`) sont restés en place sans commit.
Seuls l'horodatage et la tête ont changé (`git diff -U0` : 16+/16−, aucune ligne de fond).

## 0. Verdict en une phrase

La chaîne, les deux portes et le banc du train sont **verts sur la prod**. Mais ce vert ne couvre pas les défauts de l'audit ca85b48a4 :
**les 25 constats de l'audit (23 confirmés et 2 du critique, lots H1/H2/H3) sont tous encore dans le code de prod**, octet pour octet.
Le gate sweep ne regarde ni la file d'écritures ni la cascade, et il ne joue jamais l'écran.

## 1. La chaîne LAUF 4 (sortie nue de chaque étape)

| étape | code | chiffre |
|---|---|---|
| `npm run build` | 0 | dist/ bâti, OCR posé, SW étampé |
| `kontrollen.mjs` jusqu'au point fixe | 0 | **1 passage** : point fixe atteint d'emblée, « 0 fichier(s) réécrit(s) », 16 `*.kontrolle.json` inchangés (md5) ; 3363 gestes sur 16 jours |
| `liens.mjs` | 0 | 4679 liens, 544 portes sur 544 |
| `liens.mjs --plan` | 0 | 4679 liens ouverts, 0 sans geste |
| `liens.mjs --tabellen` | 0 | 544 portes, 49 tables, 0 écrivain introuvable |
| `liens.mjs --ancres` | 0 | 2877 ancres sur 77 vues ; **474 citées et absentes** (225 avec candidate, 249 sans) |
| `profil-tage.mjs` | 0 | 7487 gestes, 100 trous (16 profils × 28 jours) |
| `joubar.mjs` | 0 | **4467/7487 jouables (59,7 %)** |
| `ecran/leseplan.mjs` | 0 | 1513 lectures P5, 867 sans arrivée, 0 sans porte |
| `leser-anker.mjs --tabelle` (K7) | 0 | 49 noms au tas, 41 à poser, 0 faute, 9 dérives |
| `--lots v3 --tabelle` | 0 | 481 noms, 176 à poser, 0 faute, 6 dérives |
| `--lots kontrolle --tabelle` | 0 | 154 noms, 80 à poser, 0 faute, 1 dérive |
| `leser-anker-poser.mjs` | 0 | 684 lignes, 561 noms, **216 poses**, 1760 citations, 38 fichiers, 77 endroits |
| **PORTE 1** `liens.mjs --plan --controle` | **0** | « la table écrite est celle du code d'aujourd'hui » |
| **PORTE 2** `refus-motif-leer.mjs` | **0** | 0 violation sur 7487 gestes |
| `ERZEUGEN=1 TZ=Europe/Berlin vitest gate-sweep.test.js --maxWorkers=1` | 0 | 1 fichier, 40/40 ; `gate-sweep.json` inchangé |

Compteurs de `kontrollen.mjs` (pour mémoire) : ankerNichtImCode 1131, zweifel 441, nachErgaenzt 341, ohneSchirmLesen 281, ohneBasis 120,
refusOhneMotif 78, ruckwegSansInverse 34, codeWiderspruch 28, rueckwegAbweichung 25, rechtNichtEntziehbar 21, sweepIrrtum 9, glockeManquante 2.

## 2. Le banc du train

`npx vitest run src/__tests__/lauf4/{ecran-schirmnamen,kontrollen,kontrollen-motif,liens,ecran-befehle,invarianten-register,code-anker-register,leser-anker,leser-anker-tragen,leser-anker-uebertragen,leser-anker-poser,ecran-p5}.test.js src/__tests__/gate-sweep.test.js --maxWorkers=2`
→ **code 0, 13 fichiers sur 13, 194 tests sur 194**. Joué après la chaîne, avec cette liste exacte et sans banc de lot.

## 3. Les constats

### B1 [BLOQUANT] Les 25 défauts de l'audit ca85b48a4 sont tous présents dans cfb9bb5b4
- **Preuve 1 :** `git merge-base --is-ancestor ca85b48a4 cfb9bb5b4` est vrai, avec 20 commits d'écart. Sous `src/`, ces commits ne touchent que les styles, `LeitstandBericht.jsx`, `LnManagementView.jsx` et `App.jsx`.
- **Preuve 2 :** j'ai comparé le md5 des fichiers de l'audit entre ca85b48a4 et la prod. Ils sont **IDENTIQUES** : `baustelleCascade.js`, `storage.js`, `supabase.js`, `planung.js`, `fahrgemeinschaft/repository.js`, `FgVorschlaege.jsx`, `verwaltung/repository.js`, `VerwaltungBereich.jsx`, `chat/repository.js`, `backup.js`, `duplikationSchreiben.js`, `d6Ziele.js`, `d6Anmelden.js`, `schrumpfRefus.js`, `OfflineLeiste.jsx`.
- **Preuve 3 :** `App.jsx` a changé de `2+/2−`. Ce sont des remplacements purs aux lignes 919 (couleur des KPI) et 5264 (bouton de menu). Aucune ligne n'a bougé, donc les citations `App.jsx:8556` et `App.jsx:8598` restent exactes.
- **Preuve 4 :** chaque extrait cité par l'audit a été retrouvé par grep à la même ligne (tableau ci-dessous).

| lot | gravité de l'audit | fichier:ligne (prod) | extrait retrouvé | présent |
|---|---|---|---|---|
| H1 | mineur | src/lib/baustelleCascade.js:871-872 | `urteil = error ? null : data;` / `catch { urteil = null; }` | OUI |
| H1 | majeur | src/lib/baustelleCascade.js:100-101 et :2306 | `return { ok: true, geprueft: false, grund: "rolle_nicht_erklaert" }` / `drole: eintrag.drole \|\| null` | OUI |
| H1 | majeur | src/lib/baustelleCascade.js:1481, :1486 | `sGet("chat:konv:" + z.von, null)` puis `sSet("chat:konv:" + a.von, null)` | OUI |
| H2 | majeur | src/lib/storage.js:2353 (et supabase.js:232) | `updated_at:g.updated_at\|\|null` alors que get() rend `am:` | OUI |
| H2 | majeur | src/lib/storage.js:2132, :2206 | `kennung=(x)=>…(x.id??x.sid??x.tag??null)` / `return meinsGewinnt?meins:server` | OUI |
| H2 | majeur | src/lib/storage.js:492, :501 | `versionen.parken=key;versionen.delete(key)` / `spiegelLesen(key,fb)` | OUI |
| H2 | majeur | src/data/repositories/planung.js:1377-1380 | `kvKopieIstAermer(...)` puis `tabellenSchreiben(tag, woche)` | OUI |
| H2 | mineur | src/data/repositories/planung.js:1520, :1531 | `catch { /* illisible : on retente tel quel */ }` / listener `online` | OUI |
| H2 | majeur | src/supabase.js:1105 | `select("version").eq("key", key).maybeSingle()` (ohneErwartungSchreiben) | OUI |
| H2 | mineur | src/lib/storage.js:932 | `let ausstandCache=null` ; **0** `addEventListener("storage")` | OUI |
| H2 | majeur | src/lib/storage.js:2183-2184 | récursion `dreiWege` par clé d'objet | OUI |
| H2 | majeur | src/lib/storage.js:470, :483 | `if(stand)versionen.set(key,stand)` puis `const wartend=ausstandWert(key)` | OUI |
| H2 | mineur | src/lib/storage.js:20, :2323, :2584 | `HALTEGRUENDE` contient « verweigert », « se retente UNE fois », `TEIL_PAUSE_MS=5*60*1000` (l'extrait textuel cité pour :888 n'existe plus tel quel, mais le mécanisme est intact et le fichier est identique à ca85b48a4) | OUI |
| H2 | majeur | src/lib/storage.js:1114 | `if(konto)o[key].konto=konto` | OUI |
| H2 | majeur | src/lib/storage.js:819, :1384 | `ausstandMerken(key,json,"netz",…)` sans base | OUI |
| H2 | majeur | src/supabase.js:353 | `if (eigenGelesen.hat(aktuellesKonto, key)) return eigenSchreiben` | OUI |
| H2 | mineur | src/lib/storage.js:2374 | `zeilenListe(meins)&&zeilenListe(server)?zeilenVereinigen` | OUI |
| H2 | mineur | src/lib/storage.js:1021, :1494 | `if(!kt\|\|kt===id)continue` / `o[key].konto&&…` | OUI |
| H2 | à vérifier (critique) | src/lib/storage.js:1025 | `if(meins&&Object.keys(meins).length)` (retour des entrées parquées sans âge) | OUI |
| H3 | mineur | src/modules/fahrgemeinschaft/repository.js:57-58 | `catch { return false; }` | OUI |
| H3 | majeur | src/modules/verwaltung/repository.js:1707-1708, :1745-1746 | `norm(await sGet(VERWALTUNG_KEY, null))` puis sSet inconditionnel ; effet au montage `VerwaltungBereich.jsx:246-247` | OUI |
| H3 | majeur | src/modules/verwaltung/repository.js:544 (aussi :826, :982) | `(await akteLesen()) \|\| LEERE_AKTE()` ; effet au montage `VerwaltungBereich.jsx:252` | OUI |
| H3 | majeur | src/modules/chat/repository.js:1490 ; App.jsx:8556 | `await sSet(CHAT_KONV_KEY(m.von), null)` | OUI |
| H3 | mineur | src/lib/backup.js:1695, :1736 | `rueckwegVerloren = grund;` puis la restauration continue (`plan:week:<t>` → null) | OUI |
| H3 | à vérifier (critique) | src/legacy/App.jsx:8598 | `await Promise.all(namen.map(async k=>[k,await sGet(k,{})]))` | OUI |

**Bilan : 25 constats sur 25 présents, dont 15 majeurs, 8 mineurs et 2 à vérifier. Aucun correctif H1, H2 ou H3 n'est en prod.**
C'est bloquant pour l'intégrité des données. Trois chemins détruisent des données sans aucun geste : la migration au montage de Verwaltung (écriture d'une Verwaltung vide), `personalakteTrennen` (peut vider la Personalakte et le journal médical) et la mise à null de `chat:konv`.

### M1 [MAJEUR] Le gate sweep ne voit pas les défauts de l'audit : il n'y a pas de porte pour eux, ou il les marque « gruen »
- **Preuve :** la commande `grep -c` dans `src/diagnose/gate-sweep.json` et dans `seiten-abdeckung.json` rend **0** pour chacune de ces fonctions : `baustelleSidecarsLoeschen`, `baustelleKaskadenWiederaufnehmen`, `kaskadeVorpruefung`, `zusammenfuehrenUndSenden`, `ausstandSenden`, `rejeuInDieTabellen`, `planRejeuErneut`.
- Sur `storage.js`, `supabase.js` et `baustelleCascade.js`, le sweep n'a qu'**une** porte : `baustelleCascade.verwaisteBaustellendatenBereinigen`. Il couvre 71 fichiers au total.
- Exemples de verts que l'audit contredit :
  - `fahrgemeinschaftenRepository.aktualitaetPruefen` (fahrgemeinschaft/repository.js:1435) est marqué CLOSED MONTH = **gruen**, alors que la garde est fail-open (H3, :58).
  - `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` et `personalakteTrennen` sont marqués STALE VERSION/CAS = **gruen**, alors que l'écriture se fait à version inconnue (H2 supabase.js:1104).
- **Effet :** « 0 rouge au sweep » ne permet de rien conclure sur la file d'écritures, la fusion ou la cascade.

### M2 [MAJEUR] STALE VERSION/CAS n'est jamais joué au banc, et l'écran n'est jamais joué
- **Preuve :** colonne `banc` de `gate-sweep.json`, contrôle STALE VERSION/CAS : **0 PASS, 0 FAIL, 524 BLOCKED**, 176 non joués, 15 sans objet.
- Le motif dominant parmi les cellules BLOCKED (259) est « la seconde écriture passe : en MEM la version du magasin est inerte (storage.js…) ». Autrement dit, le banc tourne en MEM, où le CAS n'existe pas. Les verts CAS (523) sont donc tous des verts de **lecture textuelle**.
- **Preuve :** `summeSpalten.ecran` = {pass 0, fail 0, blockiert 0, **nichtGespielt 7865**}. Dans `seiten-abdeckung.json`, `summeLauf4.ecran` = 2 PASS et 765 non joués.

### M3 [MAJEUR] La colonne « banc » du sweep ne mesure pas le code de prod
- **Preuve :** les 28 fichiers `BEWEIS-BANC-*.jsonl` lus par le sweep (`herkunft.gelesen.banc` : 21 fichiers, 6919 lignes) ont été commités entre le **18.10 et le 31.10** (14 le 31.10, 10 le 25.10). La prod est du 06.11.
- Exemple de verdict périmé : le banc FAIL WRONG ACTOR / LIVE RIGHT REMOVED sur `dokumentAblage.korrekturAnfordern` (src/lib/dokument/ablage.js:1092) a été corrigé le 05.11 par `2aedb566e` (`wacheManager("korrekturAnfordern")`, ablage.js:1092-1093).
- **Effet :** les 52 cellules banc FAIL et les 2771 BLOCKED sont l'état du 31.10, pas celui de la prod. Ce sont des minorants qui ne valent que pour cette date.

### M4 [MAJEUR] 14 portes « rot » au gate sweep, toutes sur la messagerie Dispo, sans garde
Comptes par contrôle dans `src/diagnose/gate-sweep.json` (715 portes, dont 544 écrivent ; total gruen 4443, rot 14, ohne 3408) :

| contrôle | rot | ohne | gruen | banc PASS / FAIL / BLOCKED / non joué / sans objet |
|---|---|---|---|---|
| GOOD ACTOR | 4 | 171 | 540 | 356 / 1 / 170 / 175 / 13 |
| WRONG ACTOR | 4 | 187 | 524 | 417 / 1 / 74 / 211 / 12 |
| LIVE RIGHT REMOVED | 0 | 191 | 524 | 420 / 2 / 82 / 196 / 15 |
| CLOSED MONTH | 0 | 521 | 194 | 187 / 3 / 334 / 176 / 15 |
| MISSING REASON | 0 | 512 | 203 | 169 / 1 / 353 / 177 / 15 |
| STALE VERSION/CAS | 0 | 192 | 523 | 0 / 0 / 524 / 176 / 15 |
| DOUBLE CLICK | 1 | 192 | 522 | 335 / 9 / 181 / 175 / 15 |
| IDEMPOTENCE | 0 | 238 | 477 | 339 / 6 / 180 / 175 / 15 |
| AUDIT | 4 | 178 | 533 | 255 / 13 / 258 / 175 / 14 |
| NOTIFICATION | 0 | 461 | 254 | 294 / 10 / 222 / 175 / 14 |
| RÜCKWEG | 1 | 565 | 149 | 126 / 6 / 393 / 176 / 14 |

Les 14 portes rouges sont toutes dans `src/modules/dispoteam/nachrichtenRepository.js` :
- `dispoNachrichtenRepository.senden` (:22) : GOOD ACTOR (A1), WRONG ACTOR (W1), AUDIT (P1), RÜCKWEG (R1).
- `dispoNachrichtenRepository.gelesen` (:41) : GOOD ACTOR, WRONG ACTOR, AUDIT.
- `dispoNachrichtenRepository.uebernehmen` (:50) : GOOD ACTOR, WRONG ACTOR, AUDIT.
- `dispoNachrichtenRepository.aufgabeVermerken` (:57) : GOOD ACTOR, WRONG ACTOR, DOUBLE CLICK (D1), AUDIT.

Ces portes n'ont ni acteur, ni contrôle de droit, ni journal. C'est **voulu et écrit** (`nachrichtenRepository.js:64-69`, « KEINE Garde hier, und das ist Absicht … ne change aucun droit d'accès »).
Ce rouge relève donc du propriétaire : soit une décision à signer, soit une garde à poser. Le sweep le compte comme une vraie faute.

### M5 [MAJEUR] 1010 gestes n'ont aucune recette d'écran, et 531 attendent une ancre
- **Preuve :** `joubar.mjs` rend « aucune recette (15j, 1010 fautifs) ; essai interdit sans ancre (13j, 531 fautifs) ; basis fautif (9j, 68) ».
- Le décompte détaillé vient de `scratchpad/scripts4/sans-recette.mjs`, qui appelle les mêmes fonctions que le juge (`pruefeGesteAmSchirm`, `nurTrockenSpielbar`). Il redonne exactement 1010, ce qui croise le chiffre.
  - **Aucune recette :** 1010 gestes (dont 489 jouables à blanc, 521 pas du tout), **341 portes distinctes**, **65 vues de départ**. Vues les plus touchées : ln 91, plan 83, unterkunft 74, lohnauto 47, fuel 45, matverfolgung 43, durchfuehrung 40.
  - **Essai interdit sans ancre :** 531 gestes, **173 portes distinctes**. Exemples : kraftstoff annehmen/ablehnen/anfrageWiederOeffnen, lohnKlaerung.
- Au registre `src/diagnose/seiten-abdeckung.json` (767 fonctions), la campagne de septembre donne `result` = BLOCKED pour 8, FAIL pour 7, « braucht Staging » pour 42 et « ausgelassen » pour 11.
- Hors registre, le sweep compte 418 lignes de banc, dont 410 bloquées (`ausserRegister.banc`). Exemples : `anwesenheit.fahrtStatusMelden` 256, `rechte.schreibrechtSetzen` 101.
- **Thermomètre :** JOUBAR 4467/7487 (59,7 %) ; tête cfb9bb5b4 ; instrument `scripts/v10/lauf4/joubar.mjs`.

### M6 [MAJEUR] 216 ancres attendues ne sont pas posées dans l'app
- **Preuve :** `ANKER-APP-A-POSER.md` rend 216 noms et 1760 citations, sur 38 fichiers et 77 endroits. Ce sont 5 composants partagés (18 noms) et 72 racines d'écran (37 poses).
- **Recomptage depuis les trois tables** (lignes `proposition = "ancre-a-poser"`) : 297 lignes, 216 noms distincts, 1760 citations. Un seul nom est marqué `sansEcran`. Ces poses se répartissent sur **79 écrans**.
- Par écran (noms à poser / citations) :
  - telefon-hochformat-474 : 62/62
  - fuel : 17/142
  - diagnose : 16/80
  - lohnauto : 15/183
  - unterkunft : 13/110
  - ma-tab:material : 11/46
  - rentab : 10/203
  - statkosten : 9/76
  - statzuord : 8/109
  - fahrgemeinschaft : 8/64
  - msgs : 7/59
  - ma-tab:plan : 6/6
  - todosall : 5/34
  - ziele : 5/38
  - unbest, material : 4 chacun
  - bestaetigungen : 2/95
  - les 62 autres écrans : 1 à 3 noms chacun (liste complète dans `scratchpad/logs4/ancres-par-ecran.tsv`)
- Par fichier source, ceux qui portent le plus : `StatistikBereich.jsx` (22 ancres, 416 citations), `App.jsx` (64, 275), `BueroTab.jsx` (4, 105), `TeamleiterBereich.jsx` (17, 100), `BestaetigungenTab.jsx` (1, 94), `DiagnoseView.jsx` (16, 83), `LeitstandBelege.jsx` (4, 83).
- Par ailleurs, `liens.mjs --ancres` donne **474 ancres citées et absentes** (249 sans candidate dans leur vue), et `kontrollen.mjs` donne ankerNichtImCode **1131**.

### m1 [mineur] 9 verts NOTIFICATION du sweep sont faux, et 2 cloches manquent
- **Preuve :** j'ai appelé `erzeugeKontrollen()` (le `bericht` de `kontrollen.mjs`). Il signale **9** cas `sweepIrrtum`, où le sweep dit NOTIFICATION gruen alors qu'il n'y a « aucun destinataire dans la source » :
  - 8 portes `nichtkonformitaetenRepository.*` (src/lib/audit/nichtkonformitaeten.js:1096) ;
  - `materialRepository.ausgabeStornieren` (src/modules/material/repository.js:1746).
- `glockeManquante` 2 : `kraftstoffRepository.vorschussFehlend` (kraftstoff/repository.js:1522) et `verwaltungRepository.mitarbeiterEntfernt` (verwaltung/repository.js:1093).
- `codeWiderspruch` : 28 cas où le code refuse alors que le sweep classe en G0, R2 ou I0.

### m2 [mineur, à vérifier] Le même garde-mois fail-open se retrouve dans trois autres portes que l'audit ne cite pas
- **Preuve :** `grep -A1 "await abschlussRepository.istGeschlossen"` trouve, en plus de fahrgemeinschaft :58 :
  - src/modules/durchfuehrung/repository.js:168 (`catch { return null; } // magasin illisible`) ;
  - src/modules/zeitbefund/repository.js:153 ;
  - src/modules/ln/dossierRepository.js:114.
- Ce sont des gestes d'utilisateur, pas des écrivains automatiques, donc hors du périmètre de l'audit. Mais un magasin illisible y vaut « mois ouvert ».
- Le banc (31.10) a aussi un FAIL CLOSED MONTH sur `zeitbefundRepository.abrechnungNachtragen` (zeitbefund/repository.js:152) et sur `bueroRepository.monatOeffnen` (lohn/buero.js:843) : « 2026-12 clos, l'écriture datée de 2026-12 passe ». À rejouer sur la prod.

### m3 [mineur] 4 désaccords entre l'oracle et le code : l'oracle attend un refus, le banc obtient « ok »
Ils viennent de `seiten-abdeckung.json` (banc du 31.10) :
- `kraftstoffRepository.einreichen` ;
- `planungRepository.writeWeek` (nicht-planbar) ;
- `fuhrparkRepository.kfzKostenLoeschen` (rend `{schon:true}` : l'objet est absent du monde) ;
- `lnManagementRepository.neuZuordnen`. Celui-ci est **une décision du propriétaire** : managementRepository.js:633, « R3.5.1 L-B1 … passe après la clôture ». L'oracle est donc périmé.

Ce ne sont pas des failles prouvées. Ils sont à trier.

### m4 [mineur] Les étiquettes de tête des artefacts sont trompeuses
- Les trois `ANKER-LECTEUR-*-TABLE.json` et `ANKER-APP-A-POSER.md` annoncent « tête de la mesure `30855b13d` » (train 70, 14.10), alors qu'ils viennent d'être régénérés sur cfb9bb5b4. Le contenu n'a pas changé ; seul l'en-tête est périmé.
- `JOUBAR-TABELLE.json` a `kopf` = cfb9bb5b4, juste. En revanche sa `ligneEtat` nomme « socle 71d168f34 » (24.10). C'est la référence locale `origin/v2-socle` que `joubar.mjs:262` lit, pas la tête mesurée.

## 4. Ce qui est sain

- La chaîne est stable : point fixe en 1 passage, et les artefacts régénérés ne diffèrent des artefacts commités que par l'heure et la tête. **Les artefacts de la prod sont donc cohérents avec son code.**
- Les deux portes et le banc du train sont à 0.
- `refus-motif-vide` : 0 violation. `schreibtOhneGarde` : 0, hors dispoNachrichten, qui sort du jeu par fiche.
