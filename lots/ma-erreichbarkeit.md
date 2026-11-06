# Passation — lot `ma-erreichbarkeit` (LAUF 4, josan-app) — 06.11.2026

> **Prompt à donner tel quel à la nouvelle session.** Tu reprends le lot « ma-erreichbarkeit » du
> LAUF 4 de josan-app, sans autre contexte que ce fichier. Réponds en français, court. Charge d'abord
> le skill `lauf4-lot` et suis-le. Ton coordinateur est la session de coordination nommée dans
> `UEBERGABE-KOORDINATOR.md` (même branche `coord/uebergabe`). Tu lui écris par `send_message`
> (outil MCP claude-code-remote) : « RENDU <tête> » ou « BLOQUÉ <une question> ». Tu n'attends
> jamais une décision du propriétaire : il a délégué ses décisions au coordinateur le 06.11.
> Les commits et les push sur TA branche sont autorisés.

## 1. Identité

| | |
|---|---|
| Branche | `coord/ma-erreichbarkeit` (avance rapide seulement, jamais de force-push) |
| Tête | **`cb83d208b`** (tour 7) |
| patch-id `--stable` de la tête | `ede226a6514492612ae9010740b3038c3e891158` |
| Base (prod) | `d61b5c158` |
| Merge-base avec `origin/v2-socle` | `71d168f34` |
| Fusion embarquée | `coord/droits-fuites` @ `db8795799` (par fusion, commit `c052956b8`) |
| Preuves des relectures | `origin/coord/preuves-mae-t4` : `PREUVE.md` (t4), `PREUVE-T5.md`, `PREUVE-T6.md` (`c139379ba`), dossier `sondes/` |
| Page d'état du lot | `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/MA-ERREICHBARKEIT.md` (une ligne par RENDU) |

Les commits du lot, du plus ancien au plus récent :
`6fda56acc` (D1-D6) → `c052956b8` (fusion droits-fuites) → `8edde93e7` (migration renumérotée 120600) →
`3a0d8781f` (tour 2 B) → `aac5a0346` (tour 2 A) → `b3c4e6aba` (reste M3) → `629864334` (tour 3) →
`a1d5f4678` (tour 4) → `458f3af59` (tour 5) → `12226e080` (tour 6) → `37575e946` (lot D4 absence +
« Letzte Erinnerung ») → `cb83d208b` (tour 7).

## 2. Mandat et décisions, dans l'ordre

**Mandat d'origine.** Joindre chaque Mitarbeiter et lui faire confirmer facilement sa Schicht :
- D1 « nicht gesendet » Schicht par Schicht ;
- D2 échec de `state:wa` dit en clair ;
- D3 MaPlan par maId ;
- D4 rappels serveur de la Bestätigung ;
- D5 invite push dans MaPlan ;
- D6 refus du geste Bestätigen journalisé.

Patron obligatoire : banc ROUGE → correction → banc VERT → mutant tué.

Décisions du coordinateur, datées du 06.11 :
1. **Tour 1, puis RENDU 2.** Migration D4 renumérotée `20261106120600`, après les 6 migrations de droits-fuites. `coord/droits-fuites` est fusionnée (pas rebasée). `quelle_unlesbar` est journalisé et compté.
2. **Tour 2 B.** Paliers D4 en jours de Berlin : J+1, puis J+3. Une cloche stable par palier. Jamais après le début de la Schicht. Une seule règle « offen » (`bestaetigung_offen`, sans EXECUTE client). D6 : l'acteur reste celui du journal d'audit.
3. **Tour 2 A.** Setter de `state:wa` à verdict (`lib/verdiktSetter.js`). `me` se trouve par le maId de la session, jamais sous viewAs. Marques « nicht gesendet » / « Änderung nicht gesendet ». Refus et absence accordée écartés (`planAusschluss`).
4. **Reste de M3.** Pas de clé conf2 par maId, et pas de réécriture des noms du plan. conf2 se lit et s'écrit sous wKey(tag, **nom de la CELLULE**). Hors lot, TRAIN 22 : normaliser les noms de cellule sur la fiche.
5. **Tour 3.** Les vraies `urlaubFreigaben` vont dans le plan ; inconnues → un Urlaub n'écarte personne. Un message et une cloche par personne (`personenKanon`). D4 groupe par (semaine, maId) et ancre le palier sur le premier envoi. `\u0000` exact.
6. **Tour 4.** « Reçu » se juge par nom de cellule. Palier D4 sur les cellules OUVERTES. « wird geprüft » / « Prüfung nicht möglich ».
7. **Tour 5.** Le lien wa.me n'écrit que les clés des noms présents dans son texte. `urlaubFreigabenLesen` rend un statut. m5 : « Letzte Erinnerung » (palier 2) est **finale** jusqu'à la réponse. m6 : les bancs fixent `TZ=Europe/Berlin`. L'extension SQL d'absence est retirée de 120600 : **une seule signature à 4 arguments** de `bestaetigung_offen`.
8. **Tour 6 (règle B1').** On n'écrit la clé d'un nom de cellule que si TOUTES les cellules ouvertes de ce nom (tous maId, sans maId compris) sont dans le texte envoyé. Le clic suit la source et l'état de la ligne (M1'). Un 401 compte comme lecture tombée, au registre `leseFehler`, sans changer `sGet` pour les autres. `gate-sweep.json` est remis à sa version de `a1d5f4678`.
9. **Lot suivant (accepté).** L'absence accordée entre dans D4 en SQL, avec la règle de `deckung.js`. Une fonction SECURITY DEFINER rend {maId, stufe, am} à un appelant Dispo ; « Letzte Erinnerung gesendet am … » s'affiche dans la liste de l'écran WhatsApp. Numéro **réservé : `20261106150200`** (140200, 150000 et 150100 sont pris).
10. **Tour 7 (relecture PREUVE-T6) :**
    - **MJ1** : une cellule qui ne peut partir vers personne (sans maId ET sans fiche, « ohne Akte ») ne bloque plus la clé. Règle : une clé s'écrit si toutes les cellules ouvertes de ce nom **qui ont un destinataire** sont dans le texte. L'orpheline reste visible : « nicht zustellbar (ohne Akte) ».
    - a) la limite wa.me / homonymes de fiche est déclarée (« per In-App senden »), avec un banc qui la fige ;
    - b) un 401 dans la fenêtre de grâce de 5 s rend « fehler » ;
    - c) `state:antraege` et `state:conf2` vont à `leseFehler` sur un 401 ;
    - d) bancs qui tuent MU1, MU3 et S5 ;
    - e) date invalide : le SQL fait comme `deckung.js` (comparaison en texte), toujours compté et journalisé ;
    - f) NBSP normalisé localement dans D4, sans toucher `namens_schluessel` ;
    - g) `erinnerungFuer` rattache aussi par le nom ;
    - h) ESLint 0 dans les bancs.
    - `search_path = public, pg_temp` accepté. La migration 150200 se corrige sur place.

## 3. Fait et accepté (preuves)
- **Lot D4 « absence + Letzte Erinnerung »** (`37575e946`) : delta ACCEPTÉ, avec mineurs (traités au tour 7). Preuve : `PREUVE-T6.md` §II. L'équivalence SQL/`deckung.js` tient sur 32 cas sur 35 ; les 3 écarts sont fermés au tour 7.
- **B1'/B1''** (tour 6) fermés : fuzz sur 1498 mondes, 0 cas. **M1'** tient dans tous les états. **R1** : `gate-sweep.json` sans diff. Preuve : `PREUVE-T6.md` §I « Ce qui tient ».
- Ce qui tenait déjà et ne doit pas casser :
  - le MA à deux noms reçoit UN message avec tous ses jours ;
  - comparaison des noms par égalité (« Jon » ≠ « Jonas ») ;
  - grille et ligne cohérentes dans les 3 états (laedt, gelesen, fehler) ;
  - migration 120600 à signature unique ;
  - m5 « Letzte » finale ;
  - m6 TZ fixe.

  Preuve : `PREUVE-T5.md` « Ce qui tient ».
- `12226e080` (tour 6) comme tête : REJETÉ pour MJ1 seul, corrigé dans `cb83d208b`.

## 4. Fait, pas encore relu
- **`cb83d208b` (tour 7)**, RENDU envoyé :
  - **MJ1** : `zelleHatEmpfaenger`, `waPersonGesendet`, `waSendeHinweis` (planSenden.js). La marque `ohneAkte` vient de `NichtGesendetMarke.jsx`. Le composant `WaZeileHinweis.jsx` rend vermerk + « ohne Akte » + « per In-App senden ».
  - **b)** compteur `sitzungTotMeldungen()` dans `src/lib/sitzung-tot.js`. C'est un fichier hors lot ; on n'y a ajouté que le compteur, le comportement est inchangé.
  - **c)** `sitzungsLesung` (urlaubFreigabenLesen.js).
  - **e/f)** migration 150200 corrigée sur place : plus de filtre `gueltig`, et `bestaetigung_name_norm`.
  - **g)** `erinnerungFuer(…, stammdaten)`.
  - **Registre** `audit-schirm-rendu.test.js` ⑨ : `bestaetigung/ErinnerungVermerk` déclaré sur la ligne voisine. C'était rouge depuis `37575e946`, un oubli.
  - **Bancs** : rouge 22 ✗ sur `37575e946`, puis vert ; 13 mutants tués sur 13. ma-erreichbarkeit 18 fichiers à 0 ; voisins 53 fichiers / 975 essais à 0.
  - ERZEUGEN 40/40 ; kontrollen au point fixe (2 passages) ; chaîne 0 ; portes 0/0 ; build 0.

## 5. Reste à faire
- **Tour 7 : FAIT** (voir §4). Il reste à attendre la relecture adverse de `cb83d208b`, puis à traiter ses retours par des commits **au-dessus** de `cb83d208b`.
- Critères d'acceptation du tour 7, à garder verts :
  - scénario Jon/John Doe, 3 clics → envois `[[John Doe],[],[]]`, `zuSenden=[]`, semaine normale ET semaine à cheval sur deux mois ;
  - fuzz B1' à 0 ;
  - équivalence SQL ↔ `deckung.js` par cas (dates impossibles, NBSP, maId d'un autre) ;
  - ESLint 0 sur les fichiers du lot.
- Hors lot, à ne pas faire sans ordre : TRAIN 22 (noms de cellule normalisés sur la fiche) ; fermeture par maId de la limite wa.me (il faudrait une clé `state:wa` par personne, lue aussi par D4 et la Bestätigung).

## 6. Jetons et migrations
- **App.jsx** reste à 22520 lignes, en remplacements purs seulement. Lignes tenues par ce lot : **74, 12830, 12874, 12973, 13024, 13083, 13087**. Le coordinateur a nommé 74, 12830, 13024 et 13087 ; 12874, 12973 et 13083 sont dans `WhatsAppExport` et ont été remplacées aux tours 5 et 7. **73 est libre** : elle n'a plus été touchée depuis le tour 2.
- Lignes tenues par d'autres lots, à ne JAMAIS toucher : 408, 1350, 2962, 5249, 5577, 5973, 6017, 6070, 6167, 13808, 17783, 17864, 17874, 18180, 18191, 18254, 21556.
- **Migrations : aucune n'est posée.** C'est le coordinateur qui les pose, d'abord en staging. Ordre de pose :
  1. les 6 migrations droits-fuites `20261106120000`…`120500`, si elles ne sont pas déjà posées ;
  2. **`20261106120600_lauf4_bestaetigung_erinnerung.sql`** ;
  3. **`20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql`** (elle refait `bestaetigung_offen` en drop/create, garde la même signature à 4 arguments et ajoute la colonne `ma_zelle`) ;
  4. ensuite seulement, le client qui appelle `bestaetigung_erinnerungen_woche`. Sans la migration, la RPC échoue et l'écran n'affiche rien : c'est voulu, aucune erreur visible.

## 7. Pièges, limites, rouges attendus
- **Limite déclarée m1** : wa.me et homonymes de fiche (ma-1 « Maxi Muster » avec une cellule « Max Muster », et ma-2 « Max Muster »). Aucun wa.me ne peut écrire `max muster`. L'écran dit « per In-App senden », et l'in-app solde le cas. Un banc la fige (`tour7-mj1-m1-401.test.jsx`).
- **Artefacts fabriqués : ne JAMAIS les commiter.** Il s'agit de `src/diagnose/gate-sweep.json`, `docs/AUTOPILOT/VT2609/LAUF-4/*.json`, `drehbuch/*.kontrolle.json`, etc. Après la chaîne : `git checkout -- docs/ src/diagnose/gate-sweep.json`.
- **Rouge sur l'ancien code** : un banc qui importe un composant neuf tombe à l'import. Importe en paresseux pour obtenir un rouge de **comportement** (voir `zeile()` dans le banc tour 7).
- **Équivalence D4** : `deckung.js` compare les dates en TEXTE. Le SQL fait pareil (pas de cast dans le filtre) et compte l'invalide à part (`bestaetigung_iso_tag`).
- **pglite** : une base par fichier, et les migrations sont rejouées depuis `supabase/migrations` (`migrationsListe()`). Une migration renommée doit l'être aussi dans les bancs.
- **Interdits** : PR, `git stash`, force-push, main et v2-socle, base réelle, déploiement, ouvrir l'app staging ou prod, secrets, données personnelles réelles, identifiant de modèle dans les commits, commentaires GitHub, sous-agents.

## 8. Commandes exactes
```
# bancs du lot (TZ fixé dans les fichiers)
npx vitest run src/__tests__/ma-erreichbarkeit/ > log 2>&1; echo EXIT=$?
# bancs voisins (≈ 55 fichiers, ~20 min : à lancer en arrière-plan)
F=$(grep -rlE "planSenden|urlaubFreigabenLesen|PlanSendenKnopf|WhatsAppExport|ma_fristen_glocken|bestaetigung_erinnern|bestaetigung_offen|wax-rn|NichtGesendetMarke|sitzung-tot|sitzungTot|leseFehler|erinnerungenWoche|20261106" src/__tests__ | sort -u); npx vitest run $F
# gate-sweep
ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js
# chaîne : kontrollen JUSQU'AU POINT FIXE (2 passages aujourd'hui), puis
node scripts/v10/lauf4/kontrollen.mjs
for c in "liens.mjs" "liens.mjs --plan" "liens.mjs --tabellen" "liens.mjs --ancres" "profil-tage.mjs" "joubar.mjs" "ecran/leseplan.mjs" "leser-anker.mjs --tabelle" "leser-anker.mjs --lots v3 --tabelle" "leser-anker.mjs --lots kontrolle --tabelle" "leser-anker-poser.mjs"; do node scripts/v10/lauf4/$c > c.log 2>&1; echo "[$c]=$?"; done
# les deux portes, code nu
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?
npm run build; echo $?
# puis REVERTER les artefacts
git checkout -- docs/ src/diagnose/gate-sweep.json
# ESLint des fichiers touchés
npx eslint <fichiers>
# rouge sur l'ancien code : worktree jetable à la tête précédente, y copier les nouveaux bancs
git worktree add <scratchpad>/wt <sha-précédent>; ln -s $PWD/node_modules <scratchpad>/wt/node_modules
```
Pied de commit : `Co-Authored-By:` et `Claude-Session:`, comme le brief du coordinateur les donne. Pas d'identifiant de modèle ailleurs.

## 9. État de l'arbre
Arbre propre, tout est poussé : `origin/coord/ma-erreichbarkeit` = `cb83d208b`, `git status` vide.

## 10. Prochain geste
Attendre le message du coordinateur, c'est-à-dire la relecture adverse de `cb83d208b` (elle arrivera sur `coord/preuves-mae-t4`, probablement `PREUVE-T7.md`). Pour chaque point :
1. banc rouge sur `cb83d208b` ;
2. correction ;
3. vert, mutants ;
4. chaîne, portes, build ;
5. ligne d'état dans `TABLEAU/MA-ERREICHBARKEIT.md` ;
6. commit au-dessus, push ;
7. « RENDU <sha> » avec patch-id, rouges, mutants et codes.

S'il n'y a rien dans la file : écrire RENDU, puis s'arrêter, sans inventer de travail.
