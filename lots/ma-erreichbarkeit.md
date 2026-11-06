# Passation — lot `ma-erreichbarkeit` (LAUF 4, josan-app) — 06.11.2026, version détaillée

> **06.11 ~20:45Z — LIRE D'ABORD §12 (tour 10, RENDU 15).** Les §9, §10 et §11 décrivent le tour 8 et sont dépassés.


Ce fichier suffit pour reprendre le lot sans rien demander. Le §10 est le prompt prêt à coller.
Heures : celles des commits sont en Europe/Berlin (+01:00) ; celles des messages du coordinateur sont en UTC (Z).
Données des bancs : toujours inventées (« Jon Doe », « Max Muster »… ne sont pas des personnes réelles).

---

## 0. Identité

| | |
|---|---|
| Dépôt | `josan-app` (clone dans `/home/user/josan-app`) |
| Branche du lot | `coord/ma-erreichbarkeit` : avance rapide seulement, jamais de force-push, ni stash, ni PR |
| **Tête** | **`cb83d208b`** (tour 7), patch-id `--stable` `ede226a6514492612ae9010740b3038c3e891158` |
| Base (prod) | `d61b5c158` ; merge-base avec `origin/v2-socle` : `71d168f34` |
| Fusion embarquée | `coord/droits-fuites` @ `db8795799`, par le commit de fusion `c052956b8` (pas de rebase) |
| Preuves des relectures | `origin/coord/preuves-mae-t4` : `PREUVE.md` (relecture du tour 4), `PREUVE-T5.md`, `PREUVE-T6.md` (tête de preuve `c139379ba`), `sondes/` |
| Page d'état | `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/MA-ERREICHBARKEIT.md` : une ligne « RENDU n » par livraison, la dernière est RENDU 11 |
| Coordinateur | la session nommée dans `UEBERGABE-KOORDINATOR.md` (branche `coord/uebergabe`). Messages par `send_message` (MCP claude-code-remote) |
| Skill à charger | `lauf4-lot` (`.claude/skills/lauf4-lot/SKILL.md`) |

État au moment de la passation : arbre propre, tout est poussé, `origin/coord/ma-erreichbarkeit` = `cb83d208b`.

---

## 1. Historique complet (tête, patch-id, verdict, preuve, constats, correctifs)

| # | commit (heure) | patch-id | contenu | verdict de la relecture |
|---|---|---|---|---|
| 1 | `6fda56acc` (12:50) | `7aa5cc91b66fc259` | D1 à D6 | — |
| 1b | `c052956b8` | (fusion) | fusion de `coord/droits-fuites` @ `db8795799` | — |
| 1c | `8edde93e7` (13:11) | `4ef9d7282d2ed85c` | migration D4 renumérotée `20261106120600` (après les 6 de droits-fuites) ; `quelle_unlesbar` journalisé et compté | accepté |
| 2B | `3a0d8781f` (13:24) | `1b208d48728851e4` | D4 en jours de Berlin (J+1, J+3) ; cloche stable par palier ; jamais après le début de la Schicht ; une règle « offen » (`bestaetigung_offen`) ; D6 étape schreiben journalisée | accepté |
| 2A | `aac5a0346` (13:53) | `7a96a2bf36108a25` | B1 setter `state:wa` à verdict (`lib/verdiktSetter.js`) ; B2 `me` par le maId de la session (`lib/meineSchicht.js`) ; marques honnêtes (`NichtGesendetMarke.jsx`) ; refus et absence écartés | accepté |
| M3 | `b3c4e6aba` (14:20) | `ccedfae6861a79e2` | conf2 sous la clé du nom de la CELLULE (« Ganze Woche ») | relu au tour 3 |
| 3 | `629864334` (15:00) | `01382495761514c1` | R1 vraies `urlaubFreigaben` ; R2 un message par personne (`personenKanon`) ; R3/R4 D4 par (semaine, maId), ancre au premier envoi ; R5 `\u0000` exact ; R6 projection v1 | relu au tour 4 |
| 4 | `a1d5f4678` (15:42) | `7f513b1fc7d73d48` | P1 reçu par nom de cellule ; P2 palier D4 sur cellules ouvertes (avec extension SQL d'absence) ; P3 « wird geprüft » ; P4 | **REJETÉ** (`PREUVE.md`) |
| 5 | `458f3af59` (16:24) | `62547444ba709b25` | B1 wa.me n'écrit que les clés des noms du texte ; M1 `urlaubFreigabenLesen` avec statut ; m4 marques en « fehler » ; M2 extension SQL RETIRÉE ; m5 « Letzte » finale ; m6 TZ fixe | **REJETÉ** (`PREUVE-T5.md`) |
| 6 | `12226e080` (17:04) | `75d391280c467245` | règle B1' ; M1' ; m-401 ; R1 gate-sweep remis | **REJETÉ** pour MJ1 seul (`PREUVE-T6.md` §I) |
| D4+ | `37575e946` (17:25) | `a4924a55ca931801` | migration `20261106150200` : absence accordée dans D4, fonction « Letzte Erinnerung » | **delta ACCEPTÉ** avec mineurs (`PREUVE-T6.md` §II) |
| 7 | `cb83d208b` (17:54) | `ede226a651449261` | MJ1 et les mineurs a à h | **en attente de relecture** |

### Constats de la relecture du tour 4 (`PREUVE.md`) → corrigés au tour 5
- **B1 (bloquant)** : `gesendet()` (App.jsx:13024) écrivait les clés `state:wa` des deux noms du maId (« Jon Doe » et « John Doe ») alors que le texte wa.me (sur les Einsätze bruts) ne portait que le lundi. Le mardi passait pour reçu.
  - Correctif du tour 5 : l'écran WhatsApp canonise ses Einsätze (`personenKanon`, App.jsx:12830). Le lien n'écrit que les clés des noms de cellule PRÉSENTS dans le texte (`zellNamenImText` et `waSchluesselImText`, planSenden.js:278 et :288).
- **M1** : `{}` « lu » et `{}` « pas lu » se ressemblaient. Un Urlaub « abgelehnt » écartait l'homme en silence.
  - Correctif : `urlaubFreigabenLesen` (fichier neuf) rend `{stand, freigaben}` ; `freigabenSicht` rend « laedt », « gelesen » ou « fehler ».
- **M2** : l'extension SQL d'absence avait une deuxième signature et un cast de date qui levait (2026-02-30).
  - Correctif : l'extension est retirée ; il ne reste qu'une signature à 4 arguments.
- m4, m5 et m6 : comme dans le tableau.

### Constats T5 (`PREUVE-T5.md`) → corrigés au tour 6
- **B1' (bloquant)** : la clé était partagée avec un HOMONYME.
  - Scénario : ma-1 (fiche « Maxi Muster ») a « Max Muster » le mercredi et « Maxi Muster » le jeudi ; ma-2 (« Max Muster ») a une cellule le vendredi. wa.me vers « Maxi Muster » écrivait `max muster`, donc le vendredi de ma-2 passait pour reçu.
  - Le tour 5 avait aussi SUPPRIMÉ l'assertion de banc du tour 4 qui gardait ce cas.
- **B1''** : même défaut avec une cellule « Jon Doe » sans maId.
- **Règle du coordinateur (tour 6)** : on écrit la clé d'un nom de cellule SEULEMENT si TOUTES les cellules ouvertes de la semaine qui portent ce nom (tous maId, sans maId compris) sont dans le texte envoyé. Sinon, les cellules restent « à envoyer ».
  - Correctif : `waSchluesselSchreibbar`, planSenden.js:313. Elle sert à wa.me (`waSchluesselZuSchreiben`, :334, appelée en App.jsx:13024) ET à l'in-app (`planAnAlleSenden`, :380).
  - L'assertion du tour 4 est REMISE dans `tour4-p1-p3-p4.test.jsx`.
- **M1'** : au clic, la porte relisait `state:verwaltung` par `sGet` et obtenait null ; l'Urlaub écartait alors Anna alors que la ligne la comptait.
  - Correctif : `planAnAlleSenden({ freigabenStand })` reçoit l'état de la ligne (`PlanSendenKnopf.jsx`, `freigabenStand: pruefung`). `abwesenheitsLeser` (:486) relit par `urlaubFreigabenLesen` et applique la doctrine `planAusschluss` (:226). En « fehler », un Urlaub n'écarte personne ; un Krank écarte toujours.
- **R1** : `src/diagnose/gate-sweep.json` avait été posé par le tour 5. Correctif : remis à sa version de `a1d5f4678`.
- **m-401** : sur une session morte, `sGet` appelle `sitzungTotMelden` et pas `leseFehlerMelden` (storage.js:491), donc l'écran disait « gelesen ».
  - Correctif : `urlaubFreigabenLesen` lit le garde APRÈS sa lecture et inscrit `state:verwaltung` à leseFehler. `sGet` n'est pas touché.

### Constats T6 (`PREUVE-T6.md`) → corrigés au tour 7 (`cb83d208b`)
- **MJ1 (majeur)** : une cellule « Jon Doe » SANS maId et SANS fiche (« ohne Akte ») bloquait pour toujours la clé `jon doe`. Résultat : 3 clics « Nicht gesendete Schichten senden » = 3 envois à John Doe, et l'état ne se soldait jamais.
  - Correctif : `zelleHatEmpfaenger` (planSenden.js:308). Une cellule sans destinataire ne compte plus dans `draussen`.
  - La grille marque la cellule « ohneAkte » (`nichtGesendeteSchichten`, :193 → `NichtGesendetMarke.jsx`, « 📵 nicht zustellbar (ohne Akte) »).
  - La liste WhatsApp ne la dit jamais « gesendet » (`waPersonGesendet`, :345 ; App.jsx:12874, :12973, :13083) et affiche « nicht zustellbar (ohne Akte) » (`WaZeileHinweis.jsx`).
- **m1** : limite wa.me / homonymes de fiche. Elle est DÉCLARÉE (voir §6). `waSendeHinweis` (:351) rend « inApp », et l'écran dit « Gleicher Name wie ein anderer Mitarbeiter — per In-App senden ».
- **m2** : un 401 dans la fenêtre de grâce de 5 s (`sitzung-tot.js`, `sperreBis`) ne levait pas le garde.
  - Correctif : un compteur `sitzungTotMeldungen()` (sitzung-tot.js:130) avance à chaque signalement, grâce comprise. Le comportement de `sitzungTotMelden` est inchangé.
  - `lesungMitStand` (urlaubFreigabenLesen.js:33) compare le compteur avant et après la lecture.
- **m3** : `state:antraege` (`abwesenheitsLeser`) et `state:conf2` (`abgelehntLeser`, :497) sont lus par `sitzungsLesung` (urlaubFreigabenLesen.js:43). Ils s'inscrivent à leseFehler sur un 401 ; la valeur rendue est inchangée.
- **m4** : bancs qui tuent MU1, MU3 et S5 (voir §5).
- **m6 → e)** : date invalide ; **m7 → f)** : NBSP ; **m10 → g)** : `erinnerungFuer` par le nom ; **m5/m11 → h)** : ESLint. Voir §2.
- **m9** : `search_path = public, pg_temp`, accepté.
- **Oubli à moi** : `37575e946` avait rendu rouge `audit-schirm-rendu.test.js` ⑨ (`bestaetigung/ErinnerungVermerk` est vide sans donnée). Corrigé dans `cb83d208b` : déclaration ajoutée sur la ligne voisine (la ligne qui déclare `NichtGesendetMarke`), sans déplacer de ligne.

---

## 2. Décisions du coordinateur (dans l'ordre, avec l'heure)

1. **06.11 matin, brief d'origine** : lot D1 à D6 ; patron rouge → correction → vert → mutant tué.
2. **RENDU 2** : renumérotation `20261106120600` ; fusion (pas de rebase) de `coord/droits-fuites`.
3. **Tour 2 B** : paliers en jours de Berlin ; une règle « offen » ; l'acteur de D6 = celui du journal d'audit.
4. **Reste de M3** : pas de clé conf2 par maId, pas de réécriture des noms du plan ; clé conf2 = nom de la CELLULE. Le TRAIN 22 (normaliser les noms) est hors lot.
5. **Tour 5** : m5 « Letzte Erinnerung » (palier 2) FINALE jusqu'à la réponse ; extension SQL d'absence retirée en attendant une décision.
6. **Brief de reprise, tour 6** (avant 16:00Z) :
   - règle B1' : clé seulement si TOUTES les cellules du nom sont dans le texte ;
   - M1' : le clic suit la source et l'état de la ligne ; si la lecture a échoué, personne n'est écarté par une absence (Urlaub) ;
   - 401 = erreur de lecture au registre leseFehler, sans toucher les autres appelants de `sGet` ;
   - lot suivant accepté : absence accordée dans D4 en SQL (règle IDENTIQUE à `deckung.js` ; cast de date sûr ; doctrine du client si la lecture tombe ; coût 350 cellules × 3000 antraege < 300 ms) et fonction SECURITY DEFINER {maId, stufe, am} pour un appelant Dispo, affichée dans la liste « Plan senden / Bestätigung ».
7. **16:05Z** : numéro de migration RÉSERVÉ `20261106150200` (140200 anrufen-glocke, 150000 K3 et 150100 dispoteam sont pris). Commits au-dessus de `12226e080`. Confirmer que la ligne 73 est libre.
8. **16:38Z, tour 7** :
   - **ohne Akte (MJ1)** : une cellule qui ne peut partir vers PERSONNE (sans maId ET sans fiche) ne bloque plus la clé. Règle : TOUTES les cellules ouvertes du nom **qui ont un destinataire** doivent être dans le texte. L'orpheline reste visible « nicht zustellbar (ohne Akte) ». Rouge exigé : 3 clics → 1 envoi, état soldé. Le fuzz B1' reste à 0.
   - **wa.me (a)** : déclarer la limite des homonymes de fiche dans le code et à l'écran (« per In-App senden »), avec un banc qui la fige. La fermer par maId seulement si c'est simple ; ce n'est pas simple, voir §6.
   - **401 (b, c)** : en grâce → « fehler », jamais « gelesen » sur {} ; `state:antraege` et `state:conf2` → leseFehler sur un 401.
   - **date invalide (e)** : aligner le SQL sur `deckung.js` ; si le client couvre, le SQL couvre, toujours compté et journalisé ; un malade ne doit pas recevoir « Schicht bestätigen ».
   - **NBSP (f)** : normaliser localement dans D4, sans changer `namens_schluessel`.
   - **search_path** : `public, pg_temp` accepté (convention de la maison).
   - La migration 150200 se corrige SUR PLACE (elle n'est pas posée).
9. **16:54Z** : passation demandée (ce fichier). **17:13Z** : version détaillée demandée.

---

## 3. Fichiers touchés et fonctions clés (à la tête `cb83d208b`)

**`src/modules/einsatzsteuerung/planSenden.js`**
- `planSendenLage` :132 : compteur de la ligne « Plan senden » (`offen`, `veraltet`, `zuSenden`, `mitFiche`).
- `nichtGesendeteSchichten` :193 : Map id → « neu » | « geaendert » | « ohneAkte ».
- `planAusschluss` :226 : prédicat d'exclusion (refus conf2, absence accordée ; `freigaben === undefined` → un Urlaub n'écarte personne).
- `personenKanon` :240 : un destinataire par maId ; `zellName` garde le nom du plan.
- `zellNamenImText` :278 et `waSchluesselImText` :288 : noms de cellule et clés d'un texte.
- `zelleHatEmpfaenger` :308 : maId, ou fiche au nom de la cellule.
- **`waSchluesselSchreibbar` :313** : LA règle B1'/MJ1. Elle exclut une clé si une cellule du nom, AVEC destinataire, est hors des textes envoyés. Sans `stammdaten`, toute cellule compte.
- `waSchluesselZuSchreiben` :334 (wa.me), `waPersonGesendet` :345, `waSendeHinweis` :351.
- `planAnAlleSenden` :380 : envoi in-app (filtre `schreibbar` avec `stammdaten || {}`), paramètres `freigabenStand` et `freigabenLesen`.
- `abwesenheitsLeser` :486, `abgelehntLeser` :497.

**Autres fichiers**
- `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx` : la ligne « Plan senden » ; le bouton passe `freigabenStand: pruefung`.
- `src/modules/einsatzsteuerung/components/NichtGesendetMarke.jsx` : marques neu / geaendert / ohneAkte.
- `src/modules/einsatzsteuerung/components/WaZeileHinweis.jsx` (neuf) : sous le nom, dans la liste WhatsApp ; vermerk + « ohne Akte » + « per In-App senden ».
- `src/modules/verwaltung/urlaubFreigabenLesen.js` : `lesungMitStand` :33, `sitzungsLesung` :43, **`urlaubFreigabenLesen` :44** (`{stand: "gelesen"|"fehler", freigaben}`), `freigabenSicht` :59.
- `src/modules/verwaltung/hooks.js` : `useVerwaltung` → `urlaubFreigaben` et `urlaubFreigabenStand` (query `["verwaltung","urlaubFreigaben"]`).
- `src/lib/sitzung-tot.js` :130 `sitzungTotMeldungen` : compteur ajouté au tour 7 dans ce fichier hors lot ; seul ce compteur a été ajouté.
- `src/modules/bestaetigung/erinnerungenWoche.js` : `erinnerungenWocheLesen` :19 (RPC `bestaetigung_erinnerungen_woche`, null sur refus ou panne), `useErinnerungenWoche` :36, `erinnerungFuer` :45 (par maId ET par fiche au nom), `erinnerungText` :61.
- `src/modules/bestaetigung/components/ErinnerungVermerk.jsx` : « 🔔 Letzte Erinnerung gesendet am TT.MM., HH:MM » (palier 2) ou « Erinnerung gesendet am … » (palier 1), heure de Berlin.
- Autres fichiers des tours 1 à 3 : `src/lib/verdiktSetter.js`, `src/lib/meineSchicht.js`, `src/lib/planNachricht.js`, `src/lib/befehle.js`, `src/modules/bestaetigung/{befehle,hooks,logic,repository}.js`.

**Migrations**
- `supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql` : `bestaetigung_offen` :74 (4 arguments), `bestaetigung_erinnern` :126, `ma_fristen_glocken` :226 (5e bloc).
- `supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql` :
  - `bestaetigung_iso_tag` :58 (date valide ou null, ne lève jamais) ;
  - `bestaetigung_name_norm` :69 (espaces Unicode → ' ' puis `namens_schluessel`) ;
  - `bestaetigung_abwesenheiten` :82 (antraege normalisés : von, bis, aid, nk, gueltig, antrag_id) ;
  - **`bestaetigung_offen` :120** (même signature, + colonne `ma_zelle`) ;
  - `bestaetigung_offen_anwesend` :171 (anti-join maId puis nom, ancre APRÈS filtre) ;
  - `bestaetigung_erinnern` :193 ;
  - **`bestaetigung_erinnerungen_woche` :305** (SECURITY DEFINER ; Dispo = `app_state_drole()` dans `app_state_dispo_profil` ET `app_state_lese_recht('plan.select')`, sinon 42501 ; EXECUTE authenticated et service_role seulement).

**App.jsx** : voir §7.

---

## 4. Bancs (`src/__tests__/ma-erreichbarkeit/`, 18 fichiers, tous verts à `cb83d208b`)

| fichier | essais `it` | ce qu'il prouve |
|---|---|---|
| d1-nicht-gesendet | 9 | D1 marque par Schicht |
| d2-wa-schreiben-fehlt | 3 | D2 verdict de state:wa |
| d3-ma-schicht-nach-maid | 8 | D3 MaPlan par maId |
| d4-bestaetigung-erinnerung-pglite | 15 | D4 paliers, nuit, quelle_unlesbar (pglite) |
| d5-push-einladung | 5 | D5 |
| d6-bestaetigen-refus-journal | 5 | D6 |
| m3-zellname-schluessel | 12 | clé conf2 = nom de cellule |
| tour2a-d1-d3 | 14 | rendus grille, ligne, marque |
| tour3-r1-r2-r6 / tour3-d4-r3-r4-r5-pglite | 10 / 9 | tour 3 |
| tour4-p1-p3-p4 | 13 | P1/P3/P4 ; **assertion homonyme du tour 4 REMISE** |
| tour4-d4-p2-pglite | 3 | P2 ; épingle « offen ne lit pas antraege » restreinte à `bestaetigung_offen` (raison écrite) |
| tour5-b1-m1-m4 | 10 | B1, M1, m4 ; épingles des lignes App |
| tour6-b1-m1-401 | 11 | B1'/B1'' (2 semaines), M1', m-401 |
| lot-d4-abwesenheit-letzte-pglite | 24 (+7 cas d'équivalence en boucle) | absence SQL ; **équivalence SQL ↔ `deckendeAbwesenheit`** (dates impossibles, NBSP, U+202F, S5, maId à espaces) ; coût ; droits de la RPC ; signature unique ; rejeu |
| lot-letzte-erinnerung-anzeige | 6 | lecture et rendu du vermerk |
| **tour7-mj1-m1-401** | 15 (×2 semaines pour MJ1, m1 et fuzz) | MJ1 3 clics → `[[John Doe],[],[]]` et soldé ; ohneAkte ; limite m1 figée ; **mini-fuzz B1'** ; m2, m3, MU3 ; m10 |

**Mini-fuzz B1'** (`tour7-mj1-m1-401.test.jsx`, describe « B1' reste fermé »).
- **Monde** : 300 mondes par semaine, générateur déterministe (graine 7). Vivier de noms : Ali / Alina / ali / Max Muster / Maxi Muster / Jon Doe / John Doe. maId au hasard ou absents, fiches au hasard.
- **Ce qu'il prouve** : pour chaque destinataire `n`, aucune clé écrite par `waSchluesselZuSchreiben` n'a une cellule AVEC destinataire hors du texte de `n` (dans le texte ⇔ `gleicherName(e.name, n)`, la règle de `planNachricht`). **État : 0.**
- **Fuzz de la relecture** : la relecture en a un plus large (1498 mondes, in-app compris) dans `sondes/zz-probe-t6.test.jsx`. Il faut le recopier dans `src/__tests__/ma-erreichbarkeit/` pour le jouer. Il donnait 0 sur `12226e080`.
- **Commande** : `npx vitest run src/__tests__/ma-erreichbarkeit/tour7-mj1-m1-401.test.jsx`

Commandes des bancs :
```
npx vitest run src/__tests__/ma-erreichbarkeit/ > log 2>&1; echo EXIT=$?          # 18 fichiers, ~3 min (pglite)
# voisins (~55 fichiers, ~20 min, en arrière-plan) :
F=$(grep -rlE "planSenden|urlaubFreigabenLesen|PlanSendenKnopf|WhatsAppExport|ma_fristen_glocken|bestaetigung_erinnern|bestaetigung_offen|wax-rn|NichtGesendetMarke|sitzung-tot|sitzungTot|leseFehler|erinnerungenWoche|20261106" src/__tests__ | sort -u | tr '\n' ' ')
npx vitest run $F > vois.log 2>&1; echo EXIT=$?                                     # dernier : 53 fichiers / 975 essais à 0
```

---

## 5. Mutants (scripts dans le scratchpad, à refaire au besoin : patch Python, vitest, restauration)

- **Tour 6** (5) : clé écrite si une seule cellule du nom est dans le texte ; in-app sans filtre ; `freigabenStand` ignoré ; fehler → null ; 401 ignoré. **Tous TUÉS.**
- **Lot D4** (12) :
  - L1 freigabe null ne couvre pas ; L2 bis sans repli ; L3 deletedAt false = supprimé ; L4 la date lève ;
  - L5 non-objet illisible ; L5b exception = l'Urlaub couvre ; L6 ancre avant filtre ; L7 id ignoré ;
  - L8 Dispo non vérifiée ; L8b plan.select non vérifié ; L9 texte toujours « Letzte » ; L10 la plus ancienne cloche gagne.
  - **Tous TUÉS.**
- **Tour 7** (13) :
  - MU1 `draussen` sur le nom canonique ; MU3 garde lu avant la lecture ; MJ1 ohne Akte bloque ; in-app sans stammdaten ;
  - compteur 401 ignoré ; conf2 non inscrit ; grille ohneAkte muette ; hinweis inApp muet ; gesendet pour ohne Akte ;
  - erinnerung sans nom ; S5 nom même avec mitarbeiterId ; filtre `gueltig` remis ; NBSP non normé.
  - **13/13 TUÉS.**
- **Mutants de la relecture qui ont survécu ou sont équivalents** :
  - MU6 (401 sans inscription) survit aux sondes, mais il est tué par les bancs du lot.
  - **MU7** (`an.includes` au lieu de `gleicherName`) survit partout. Il est quasi-équivalent : il ne produit que des faux négatifs (clé non écrite), jamais un faux « reçu ». Il n'est pas tué ; c'est connu de la relecture.
- **Avant le tour 7 (MU3)** : la variante « garde lu avant la lecture » survivait au compteur. Elle est tuée par le cas « session revenue pendant la lecture → gelesen ».

---

## 6. Limites déclarées

1. **wa.me et homonymes de fiche (m1)**.
   - Cas : ma-1 « Maxi Muster » porte une cellule « Max Muster » ; ma-2 s'appelle « Max Muster ».
   - Effet : aucun wa.me ne peut écrire `max muster`, car il faudrait les cellules des deux personnes dans un même texte. L'écran dit « per In-App senden ».
   - L'in-app, qui sert les deux dans un même lot, solde le cas. Banc qui fige la limite : `tour7-mj1-m1-401.test.jsx` (« m1 · limite… »).
   - Ce n'est pas fermé par maId : il faudrait une clé `state:wa` par personne, et D4 (SQL) et `schichtFreigegeben` lisent `wKey(tag, nom)`. C'est hors tour.
2. **Cellule avec maId mais sans fiche** : elle compte comme ayant un destinataire, selon la lettre de la décision (« sans maId ET sans fiche »). Elle peut donc encore bloquer une clé, mais c'est un cas de données cassées.
3. **Deux homonymes au MÊME nom de fiche** (deux maId « Max Muster ») : un seul destinataire à l'écran WhatsApp, limite connue depuis le tour 5. L'in-app sépare par maId.
4. **D4 sans maId** : une personne sans maId (ni par la cellule ni par le nom de fiche) est comptée `ohne_ma` et ne reçoit pas de cloche.
5. **m-ws (déjà présent avant le lot)** : `gesendet()` part du `waState` du rendu ; une écriture concurrente entre le rendu et le clic serait écrasée.
6. **TRAIN 22 (hors lot)** : normaliser les noms de cellule du plan sur la fiche.

---

## 7. Jetons App.jsx et migrations

**App.jsx** (22520 lignes, à garder) : remplacements purs, jamais d'ajout ni de suppression de ligne.

| ligne | ce qu'elle porte (lot) |
|---|---|
| **74** | imports : `planAnAlleSenden, weltFuerMa, schichtFreigegeben, nichtGesendeteSchichten, planAusschluss, waSchluesselZuSchreiben, waPersonGesendet, zellNamenImText, personenKanon` ; `useErinnerungenWoche` ; `WaZeileHinweis` |
| **12830** | `const eins=useMemo(()=>personenKanon(...).eins, ...);const erinnerungen=useErinnerungenWoche(week&&week.tag);` |
| **12874** | `const curSent=waPersonGesendet(week,eins,cur,waState,data.stammdaten);` |
| **12973** | `const nSent=names.filter(n=>waPersonGesendet(week,eins,n,waState,data.stammdaten)).length;` |
| **13024** | `const gesendet=()=>{...waSchluesselZuSchreiben(week,eins,cur,data.stammdaten)...}` |
| **13083** | `const sent=waPersonGesendet(week,eins,n,waState,data.stammdaten);` |
| **13087** | `<span className="wax-rn">{n}<WaZeileHinweis week={week} eins={eins} name={n} stammdaten={data.stammdaten} erinnerungen={erinnerungen}/></span>` |

- **Liste complète des hunks du lot contre la base `d61b5c158`** (`git diff -U0 d61b5c158 cb83d208b -- src/legacy/App.jsx`), à ne pas casser : 73-74, 381, 1964, 4036, 6484, 6545, 6723, 7237 (`PlanEdit` : `planAusser` / `nichtGesendet`), 10756, 10845, 11926, 11950, 12824-12825 et 12920, 12922 (retrait de Bestätigung), 12830, 12874, 12973, 13024, 13083, 13087, 19580, 20635, 20662, 20671, 20785. Tous font une ligne pour une ligne.
- **Ligne 73** : elle porte ENCORE un changement des tours 1-2 par rapport à la base (imports `meineSchicht`, `verdiktSetter`, `NichtGesendetMarke`), mais elle n'a plus été touchée depuis. Le coordinateur la considère LIBÉRÉE pour un autre lot : n'y écris plus. Mes imports vont en 74.
- **Interdites** (tenues par d'autres lots) : 408, 1350, 2962, 5249, 5577, 5973, 6017, 6070, 6167, 13808, 17783, 17864, 17874, 18180, 18191, 18254, 21556.
- Les épingles des bancs citent ces lignes mot pour mot (`tour4`, `tour5`, `lot-letzte-erinnerung-anzeige`) : si tu changes une ligne, change l'épingle avec elle.

**Migrations : AUCUNE n'est posée** (ni staging ni prod). C'est le coordinateur qui les pose, d'abord en staging, dans cet ordre :
1. les 6 de droits-fuites `20261106120000` … `20261106120500` (si ce n'est pas déjà fait) ;
2. `20261106120600_lauf4_bestaetigung_erinnerung.sql` :
   - `bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)` (drop/create) ;
   - `bestaetigung_erinnern(timestamptz)` (07-21 h Berlin, paliers J+1 et J+3, notschalter `read_from["bestaetigung:erinnerung_server"]="aus"`) ;
   - `ma_fristen_glocken(date)` avec un 5e bloc. Rollback dans l'en-tête ;
3. `20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql` :
   - idempotente ; refait `bestaetigung_offen` en drop/create avec la MÊME signature et la colonne `ma_zelle` ;
   - crée `bestaetigung_iso_tag`, `bestaetigung_name_norm`, `bestaetigung_abwesenheiten`, `bestaetigung_offen_anwesend` et `bestaetigung_erinnerungen_woche` ;
   - remplace `bestaetigung_erinnern`. Rollback dans l'en-tête ;
4. le client part avec le train. Avant la migration 3, la RPC échoue et le vermerk n'affiche rien, c'est voulu.

Deux bancs E6 hors lot attendent `bestaetigung` dans les blocs de `ma_fristen_glocken` (noté dans TABLEAU, « À poser par la coordination »).

---

## 8. Pièges

- **gate-sweep réécrit par le banc** : `ERZEUGEN=1 … gate-sweep.test.js` RÉÉCRIT `src/diagnose/gate-sweep.json` (horodatage, numéros de ligne). La chaîne réécrit aussi `docs/AUTOPILOT/VT2609/LAUF-4/*.json` et `drehbuch/*.kontrolle.json`.
  - **Ne JAMAIS les commiter** (le tour 5 l'a fait : R1).
  - Après la chaîne : `git checkout -- docs/ src/diagnose/gate-sweep.json`. La ligne d'état `TABLEAU/MA-ERREICHBARKEIT.md` s'ajoute APRÈS ce checkout.
- **kontrollen.mjs** : il n'est pas idempotent en une passe. Boucle jusqu'au point fixe (2 passes aujourd'hui).
- **Épingles** : plusieurs bancs épinglent des lignes App.jsx mot pour mot (tour5 l.86-91, tour4, lot-letzte-erinnerung-anzeige).
- **Registre `audit-schirm-rendu.test.js` ⑨** : un composant neuf qui ne rend RIEN sans props doit y être déclaré, sur une ligne existante. Ce banc est voisin, et le lot l'a oublié une fois.
- **Rouge sur l'ancien code** : un banc qui importe un module neuf tombe à l'import. Importe-le en paresseux (`await import` dans l'essai) pour un rouge de COMPORTEMENT, et donne un repli (`PS.nouvelle || PS.ancienne`).
- **pglite** : les migrations sont rejouées depuis `supabase/migrations` par `migrationsListe()`. Si tu renommes une migration, renomme-la aussi dans les bancs (chemin de rejeu dans `lot-d4-…`). Une base par fichier ; `beforeEach` purge les cloches.
- **`deckung.js` compare les dates en TEXTE** : le SQL fait pareil, sans cast dans le filtre. L'invalide n'est que compté (`bestaetigung_iso_tag`).
- **`namens_schluessel`** (SQL, 20260912140000) ne réduit pas le NBSP sous pglite. On normalise dans `bestaetigung_name_norm`, jamais dans `namens_schluessel` (une épingle le vérifie).
- **ESLint** : les bancs portent `/* global process */` en tête (`process.env.TZ`).
- **Commandes longues** : plus de 2 min passent en arrière-plan. Lance-les avec `run_in_background` et un Monitor « until grep … ». Pas de `sleep`.

---

## 9. Geste en cours et file

- **Geste en cours** : aucun. Le tour 7 est livré (`cb83d208b`) et le RENDU est envoyé. J'attends la relecture adverse de `cb83d208b`, attendue sur `origin/coord/preuves-mae-t4` (probablement `PREUVE-T7.md`).
- **File** : vide en dehors de cette relecture. Ne rien inventer.
- **Critères à garder verts** :
  - MJ1 : 3 clics → `[[John Doe],[],[]]`, `zuSenden=[]`, sur les 2 semaines ;
  - fuzz B1' à 0 ;
  - équivalence SQL ↔ `deckung.js` ;
  - signature unique à 4 arguments de `bestaetigung_offen` ;
  - m5 « Letzte » finale ;
  - TZ fixe ;
  - ESLint 0 ;
  - App.jsx à 22520 lignes ;
  - aucun artefact posé.

---

## 10. PROMPT DE REPRISE (à coller tel quel dans la nouvelle session)

```
Tu es le lot « ma-erreichbarkeit » du LAUF 4 de josan-app, en REPRISE après passation.
Réponds en français, court. Charge d'abord le skill lauf4-lot et suis-le.
Lis ensuite, sans rien demander : `git show origin/coord/uebergabe:lots/ma-erreichbarkeit.md`
(tout y est : historique, décisions, fichiers:lignes, bancs, mutants, limites, jetons, pièges).
Ton coordinateur est la session nommée dans `git show origin/coord/uebergabe:UEBERGABE-KOORDINATOR.md`.
Tu lui écris par send_message (MCP claude-code-remote) : « RENDU <sha> » ou « BLOQUÉ <une question> ».
Tu n'attends jamais une décision du propriétaire ; il a délégué ses décisions au coordinateur.

BRANCHE : origin/coord/ma-erreichbarkeit @ cb83d208b (tour 7, patch-id ede226a651449261).
Continue dessus en avance rapide. Commits et push AUTORISÉS sur cette branche seulement.
Vérifie d'abord : git fetch origin coord/ma-erreichbarkeit coord/preuves-mae-t4 ;
git checkout -B coord/ma-erreichbarkeit origin/coord/ma-erreichbarkeit ; git status vide.

GESTE : la relecture adverse de cb83d208b arrive sur origin/coord/preuves-mae-t4 (PREUVE-T7.md)
ou par message du coordinateur. Pour chaque constat :
1. banc ROUGE sur cb83d208b ;
2. correction ;
3. banc vert, puis mutants tués ;
4. ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js (40/40) ;
5. kontrollen.mjs jusqu'au point fixe, puis la chaîne (§4 et §8 du fichier) ;
6. les deux portes : `node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?` et
   `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?` ;
7. npm run build ;
8. git checkout -- docs/ src/diagnose/gate-sweep.json ;
9. ligne d'état dans docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/MA-ERREICHBARKEIT.md ;
10. commit au-dessus, push ;
11. RENDU avec sha, patch-id --stable, rouge → vert, mutants, codes.

App.jsx reste à 22520 lignes, en remplacements purs. Lignes du lot : 74, 12830, 12874, 12973, 13024,
13083, 13087. Interdites : 408, 1350, 2962, 5249, 5577, 5973, 6017, 6070, 6167, 13808, 17783, 17864,
17874, 18180, 18191, 18254, 21556.
Migrations 20261106120600 et 20261106150200 : non posées, c'est le coordinateur qui les pose. 150200
se corrige sur place.
INTERDITS : PR, git stash, force-push, main, v2-socle, base réelle, déploiement, ouvrir l'app
staging ou prod, secret, donnée personnelle réelle, identifiant de modèle dans un commit,
commentaire GitHub, sous-agents, artefacts fabriqués posés.
Pied de commit : les lignes Co-Authored-By et Claude-Session que ton environnement donne.
Si la file est vide : écris RENDU et arrête-toi.
```

---

## 11. MISE À JOUR 17:23Z — verdict du tour 7 et file du tour 8

**`cb83d208b` (tour 7) : REJETÉ pour 1 majeur.** Preuve : `origin/coord/preuves-mae-t4`, `PREUVE-T7.md` (commit `6bbc9d639`).

Ce qui tient :
- B1' : 0 sur 1999 mondes ;
- le scénario Jon/John Doe annoncé ;
- b) 401 en grâce ;
- d) mutants ;
- App.jsx ;
- m7 (déclaration `ErinnerungVermerk` dans audit-schirm-rendu) : réparation jugée légitime.

**FILE DU TOUR 8**, en commits au-dessus de `cb83d208b`, dans cet ordre :

1. **MJ1' (majeur)**, `planSenden.js:308-312` : une cellule dont le maId ne pointe vers AUCUNE fiche est « ohne Akte ».
   - Décision : `zelleHatEmpfaenger` résout le destinataire EXACTEMENT comme `ficheFuer` (planSenden.js, fonction privée près de `planAnAlleSenden`), par UNE seule fonction partagée. La présence d'un maId ne suffit pas.
   - Rouge exigé : ma-7 et une cellule au maId `ma-alt` sans fiche ; 3 clics → 1 seul envoi. Fuzz : 0 monde qui renvoie.
2. **m2** : se règle par la même fonction partagée. Une cellule livrée par le maId d'une cellule voisine (`ficheFuer` cherche par nom une cellule voisine qui a un maId avec fiche) n'est plus « nicht zustellbar ».
3. **m1** : une cellule qui GAGNE un destinataire après l'envoi (on lui pose un maId ou une fiche) redevient « à envoyer ». La clé déjà écrite ne doit pas couvrir quelqu'un qui n'a rien reçu. Rouge : scénario ma-9 (voir PREUVE-T7).
4. **m3** (SQL, migration 150200, à corriger SUR PLACE) : trim de TOUS les blancs Unicode, comme `String.trim` (par regexp, pas `btrim`), et `collate "C"` sur les comparaisons de texte (von, bis, iso). Rouges : mitarbeiterId « \tm7 », et NBSP avant `von`.
5. **m4** : bancs qui tuent N9 et N10 (câblage de `sitzungsLesung` dans `abwesenheitsLeser` l.489 et `abgelehntLeser` l.502) et S9 (voir PREUVE-T7).
6. **m5** : on ne monte JAMAIS la borne de 300 ms. Sortir le banc de coût dans un fichier à part, joué sans parallélisme (par ex. `npx vitest run <fichier> --no-file-parallelism`). Un rouge de charge, s'il y en a un, doit être déclaré.
7. **m6** : `curKey` (App.jsx:12873) est préexistant, on n'y touche pas.

Ensuite : patron habituel (§10), puis RENDU avec sha, patch-id, rouges et mutants.

**État au moment de cette mise à jour** : `origin/coord/ma-erreichbarkeit` = `cb83d208b`, arbre propre, rien de commencé pour le tour 8. L'usage était presque épuisé.

### Tour 8 — avancement (au fil de l'eau)
- [x] 1/6 MJ1' et m2 : `6ecefb8f6`. `zelleHatEmpfaenger(e, stammdaten, eins)` = `!!ficheFuer(stammdaten, e.name, eins)`. La grille juge sur les Einsätze canonisés. Banc `tour8-mj1b-m1-m2.test.jsx` : 10 ✗ sur cb83d208b, puis vert ; fuzz 0 renvoi et 0 faux « ohneAkte » ; mutant « maId suffit » tué. Banc du tour 6 (ma-2 sans fiche) aligné sur MJ1', raison écrite.
- [x] 2/6 m1 : `ba638f50a`. Clé `ohne:<wKey>` = « b<bi>:t<d>:p<pi>,… » (cellules sans destinataire au moment de l'écriture), lue par la Lage, la grille, `waPersonGesendet` et le SQL de D4 (150200 sur place, CTE `offen`). Une cellule déjà reçue et inchangée ne bloque plus. `namenVon` rend l'union (renvoi sans fin trouvé par le fuzz). App.jsx 13024 → `waEintraege(week,eins,cur,data.stammdaten,t,waState)`, import 74. Mutants m1 7/7 tués. **Résidu déclaré** : `schichtFreigegeben` (par nom) ne lit pas la liste ; il s'aligne au prochain envoi.
- [x] 3/6 m3 : `4bc57ac1f`. Fonction `bestaetigung_trim` (blancs ECMAScript), appliquée à von, bis, mitarbeiterId et à la maId de la cellule ; `collate "C"` sur iso/von/bis. Cas d'équivalence ajoutés : « \tm7 », NBSP avant von, U+FEFF/LF autour de bis, date non ISO. 3 mutants btrim tués. **Limite** : sous pglite, la collation par défaut est déjà C, donc un mutant « sans collate » n'est pas tuable ici ; c'est une garde pour la prod.
- [x] 4/6 m4 : `e40886384`. Bancs N9 (`abwesenheitsLeser`), N10 (`abgelehntLeser`, dont la lecture injectée passe désormais aussi par `sitzungsLesung`) et S9 (NBSP dans le nom de CELLULE, pglite) ; les 3 mutants sont tués.
- [~] 5/6 m5 : **WIP `e1ce6a5f8` (BASCULE ICI)**. Le banc de coût est sorti dans `lot-d4-kosten-pglite.test.js`, à jouer SEUL avec `--no-file-parallelism` ; borne de 300 ms inchangée.
  - Le trim de m3 coûtait jusqu'à 260 ms. Optimisé : `bestaetigung_trim` et `bestaetigung_name_norm` utilisent une regexp à motif LITTÉRAL (échappements `\uXXXX` de la regexp Postgres), sans construction par `chr()` à chaque ligne. Mesures : 212, 220 et 200 ms.
  - **À FAIRE EN PREMIER** : le dernier changement (caractères bruts remplacés par des échappements `\u`) n'a PAS été rejoué. Lancer `npx vitest run src/__tests__/ma-erreichbarkeit/lot-d4-abwesenheit-letzte-pglite.test.js` (attendu 35/35, avec les cas « \tm7 », NBSP, U+FEFF, U+202F), puis le banc de coût isolé ×3 (attendu < 300 ms).
  - Si les échappements `\u` ne marchent pas dans la classe de caractères, revenir aux caractères littéraux, qui ont été mesurés verts.
  - Tentative abandonnée : un helper `bestaetigung_ist_blank` avec chemin rapide, plus lent (330-445 ms) parce que les fonctions SQL avec `set search_path` ne sont pas inlinées.
- [ ] 6/6 m6 : rien à faire (`curKey`, App.jsx:12873, est préexistant et ne se touche pas). À dire dans le RENDU.
- **Reste après le point 5** :
  1. suite `ma-erreichbarkeit/` complète ;
  2. bancs voisins (§4) ;
  3. ERZEUGEN 40/40, kontrollen jusqu'au point fixe, chaîne, les deux portes, build ;
  4. `git checkout -- docs/ src/diagnose/gate-sweep.json` ;
  5. ESLint sur les fichiers touchés ;
  6. ligne d'état dans TABLEAU ;
  7. RENDU tour 8 (sha, patch-id, rouges sur cb83d208b : tour8 10 ✗ et plus ; mutants : MJ1' 1, m1 7, m3 3, m4 3 ; codes).
- Lignes App.jsx touchées au tour 8 : 74 (import `waEintraege` au lieu de `waSchluesselZuSchreiben`) et 13024 (`waEintraege(week,eins,cur,data.stammdaten,t,waState)`).

---

## 12. MISE À JOUR — tour 10 (06.11, ~20:45Z) : état, têtes, migrations, reste, pièges

### État
- **Tour 8** : ACCEPTÉ (PREUVE-T8 `18edee888`). **Tour 9** (`410ca576f`) : REJETÉ, 4 majeurs (PREUVE-T9 sur `coord/preuves-mae-t4` `5e213defb`) ; kit `b79dcdc80` ACCEPTÉ (3 mineurs k1–k3).
- **Tour 10 RENDU 15** : MJ1–MJ4, mi-1, mi-7 et k1–k3 fermés. Contre-relecture du delta `410ca576f..077e2e1c5` chez le compte C ; la ronde suivante chez le compte B.

### Têtes
| branche | tête | contenu |
|---|---|---|
| `coord/ma-erreichbarkeit` | **`077e2e1c5`** (code `7e85e647b` + ligne d'état) | patch-id `git diff-tree -p 410ca576f 077e2e1c5 \| git patch-id --stable` = `7a357c0563f3fc8d1ae5bdf621290e994a1d29af` |
| `coord/mae-pose` | **`939ca47df`** | kit : A/B/C/D = blobs de `7e85e647b` (vérifié : diff vide) ; registre des quatre versions ; §2.2 ter (D) |
| `coord/mae-posenote` | **`b12579557`** | note de pose, encart tour 10 en tête |
| `coord/preuves-mae-t4` | `5e213defb` | PREUVE-T9 + sondes (relecteur, ne pas écrire) |

### Ce que fait le tour 10
- **MJ1, renommage → `state:wa_ohne`.** La règle suit les CELLULES (`waOhneKarteUmhaengen`, `src/lib/bugs947/umbenennen.js`). Une entrée « pos@ » ou « pos@<id renommé> » passe sous le nom neuf et QUITTE l'ancien ; une entrée d'une autre maId reste ; si la clé neuve existe, elle reçoit l'union. La recopie aveugle de la liste entière (karteUmhaengen) ne suffit pas : l'ancienne liste devient périmée par la règle mi-1, et John est renvoyé.
  - Branchements : `umbenennenPlan({waOhne})` (champ seulement s'il est passé, sinon `l16-x11` rougit sur `zahlen`), porte `waOhneUmhaengen(alt,neu,id)` (planSenden.js).
  - Repli démo/hors ligne App.jsx:3050 (jeton accordé) : la LISTE d'abord, la clé neuve de `state:wa` seulement après (refus → rien ne bouge, Jonathan reste « à envoyer »).
  - Migration **D `20261106150700`** : `mitarbeiter_umbenennen` de r33 + forme `'ohne'` → `wa_ohne_umbenennen_karte` (parité SQL=JS sur 300 cartes au banc).
- **MJ2.** `waGesendet` et `planAnAlleSenden` jugent DANS la mise à jour fonctionnelle de `state:wa_ohne`, sur la liste que `waOhneSchreiben` vient de relire. `frischGelesen` faux → `false`, rien d'écrit. `fn` qui rend la liste lue telle quelle → pas d'écriture.
- **MJ3.** La porte liens tombait à cause d'un alias local `const sSet = …` dans `waOhneSchreiben`. `setzerBereich("sSet")` rattachait la ligne à `unterwegsMappe.fileAblegen`. L'alias est retiré (imports statiques `sGet, sSet, frischGelesen`).
- **MJ4.** `"state:wa_ohne"` est posée sur la ligne de `"state:eventlog_stand"`, sans ligne ajoutée : 8 lignes ajoutées décalaient `src/lib/backup.js:873` cité par LIENS-PLAN, et la porte repassait à 1.
- **mi-1.** 150200 : CTE `liste(hier)`, `gruppe`, `kand`, `veraltet`, `gelistet`, la même règle que `listeAufloesen`. L'empreinte de `bestaetigung_offen` est maintenant `4b2b1ac1…`/`f8a44cf3…`.
- **mi-7.** `useQuery(…, queryClient)` avec le client de `data/queryClient.js`, sans try/catch.

### Migrations du lot (RIEN n'est posé ; pose = coordinateur seulement)
Ordre : droits-fuites 120000…120500, 120510 → A `120600` → B `150200` → C `150500` → D `150700` → client.
- C `150500` : une ligne Ergänzung `state:wa_ohne` (même droit que `state:wa`), bloc `do` gardé.
- D `150700` : indépendante de A, B et C ; après r33 (en prod). Sans elle, un renommage en équipe perd la liste.
- Rejeu ×2 : `scratchpad/pose/idem10.mjs` (avec 120510 copiée puis retirée) → `EXIT_IDEM=0` deux fois.

### Bancs (codes nus, tour 10)
- `tour10-t9-majeurs.test.js` 13/13 et `tour10-t9-majeurs-pglite.test.js` 6/6 ; `lot-d4-abwesenheit-letzte-pglite` 43/43 ; coût seul (`--no-file-parallelism`) 0.
- Voisins : 71 fichiers (1213), 54 fichiers WhatsAppExport/echtzeitKarte/state:wa (1095), 61 fichiers App.jsx/umbenennen (926), tous verts.
- 16 mutants sur 16 tués (`scratchpad/mut10/mut10.py`).
- Portes et outils : liens 0, refus 0, gate-sweep 40/40, build 0, `echtzeit-karte --check` 0, ESLint 0. App.jsx : 22520 lignes (74, 3050).

### Ce qui reste
- Attendre le verdict de la contre-relecture (compte C).
- Mineurs T9 non traités : mi-2 (grille PlanEdit, `useMemo` sans la liste) et mi-3 (`state:wa_ohne` fermée au MA par S1 seul, à ajouter à « verbergen »). mi-4 : U4 et Q2 survivent (bénins), U1 et Q4 sont équivalents.
- mi-5 et mi-6 : déclarés et transmis au hotfix.
- Conflit connu avec `coord/hygiene-base` sur planSenden.js : résolution écrite dans PREUVE-T9 (garder la fin de mae ENTIÈRE et la ligne A-a de `setMsgs`).

### Pièges (en plus du §8)
- **Fichiers fabriqués.** Ne jamais commiter `docs/` ni `src/diagnose/gate-sweep.json` ; faire `git checkout -- docs/ src/diagnose/gate-sweep.json` après la chaîne. La ligne d'état s'ajoute APRÈS ce checkout.
- **Lignes citées par les tables.** Une ligne ajoutée dans un fichier cité par LIENS-PLAN (ex. `backup.js:873`) rougit la porte liens : préférer un remplacement pur.
- **Alias locaux.** Ne pas nommer une variable locale `sSet` ou `sGet` : liens la prend pour un setter.
- **Bancs qui passent par le vrai storage.** En tour2a, le vrai storage est en mode équipe sans serveur, donc la lecture tombe et le geste refuse. Il faut injecter `setWaOhne`.
- **Lancement en arrière-plan.** Un `find` vide donné à vitest joue TOUTE la suite. C'est arrivé au tour 9 (50 517 essais, aucun verdict) : vérifier la liste avant de lancer.
- **Règle VITESSE.** Jouer les bancs du lot et les voisins directs, jamais la suite entière.

