# PREUVE P2C — relecture adverse de coord/dispoteam-alle @ 6e4e87ca9

## VERDICT : REJETÉ

| partie | verdict | raison courte |
|---|---|---|
| (1) corrections de la partie 1 | **REJETÉ** | B1 n'est corrigé que dans `dispoVorname`. Les adresses de fonction donnent encore « Verwaltung », « Dispo », « Master » dans la cloche, le push, l'acteur du Verlauf (ligne jeton 1350) et `fromName`. La décision « la cloche affiche le nom complet » n'est pas appliquée, et un banc fige le contraire. |
| (2) partie 2, messagerie | **REJETÉ** | L'Aufgabe « créée à l'envoi par le donneur » n'est tenue par aucun banc (mutant M5 survivant). Une 2e création, côté destinataire, existe en plus. Une Aufgabe forgée avec un `from` usurpé passe comme une vraie Aufgabe. |
| (3) partie C, Erinnerung programmée | **REJETÉ** | Un MA programme une notification vers la Disposition (mesuré). Le filtre de la cloche sur les backends réels (`tables`, `kv`) n'est tenu par aucun banc (mutants M2c et M2d survivants). |

Le reste tient. La mécanique serveur est saine : rien n'est visible ni poussé avant l'heure, une seule poussée au premier tic, retrait existant, portes de notify intactes, migrations idempotentes en SECURITY DEFINER avec `search_path=''`, GRANT étroits. Les invariants, les portes, le build et la fusion sont bons.

## Objet

- Plage : `c8c924263..6e4e87ca9`, 7 commits (602f8829c, 0a6c8ebd2, 7ab2d1bc9, 66817c1c6, c817a8a2d, f433672c5, 6e4e87ca9).
- `git diff c8c924263 6e4e87ca9 | git patch-id --stable` → `f8cd901eca8dea8561c6652c4fe9f0f97897e76a` : **conforme** à l'annonce.
- Fusion avec la prod : `git merge-tree --write-tree 78c7a3e0d 6e4e87ca9` → code 0, arbre `d9094f6fc0e9…`, **aucun conflit**. La base commune est c8c924263, et aucun fichier n'est touché des deux côtés.

## Constats

### BLOQUANT

**B1-bis — Une adresse de fonction donne encore un rôle comme nom, dans la cloche, le push et le Verlauf.**
Endroits en cause :
- `src/modules/dispoteam/logic.js:84-89` (`vorname`) ;
- `src/modules/dispoteam/logic.js:94-97` (`anzeigeName`) ;
- `src/modules/chat/logic.js:464` (`dispoIch`) ;
- `src/lib/roles.js:108` (`dispoName`) ;
- `src/legacy/App.jsx:1350` (jeton).

La constante `FUNKTIONS_ADRESSEN` et `istFunktionsWort` ne servent que dans `dispoVorname` et `unterzeichnerName`. Le prénom de la cloche (`vorname`) est pourtant lui aussi « tiré de l'e-mail », et il ne passe pas par la constante. Cela contredit la décision : « refusé s'il vaut un rôle ou une adresse de fonction (une seule constante) ».

Mesuré à 6e4e87ca9 :

| adresse | `dispoVorname` | acteur du Verlauf (l.1350) | `dispoIch().name` | titre de la cloche |
|---|---|---|---|---|
| verwaltung@ | « » | **Verwaltung** | Verwaltung | **Neue Nachricht von Verwaltung** |
| dispo@ | « » | **Dispo** | Dispo | Neue Nachricht von Dispo |
| master@josan.local | « » | **Master** | Master | Neue Nachricht von Master |
| lohn@ | « » | Lohn | Lohn | Neue Nachricht von Lohn |
| qm@ | « » | Qm | Qm | Neue Nachricht von Qm |
| 7@ (drole verwaltung) | « » | **Verwaltung** (rôle de `dispoName`) | Kollege | — |

Scénario : c'est le scénario même de B1 dans PREUVE.md (« L'acteur du Verlauf devient « Verwaltung » (App.jsx:1350) »), qui se reproduit tel quel. La ligne jeton 1350 remplace le repli sur l'e-mail par `dispoName`, et `dispoName` rend `nameAusEmail` (« Verwaltung ») puis le libellé de rôle. L'accès `verwaltung@firma` sans nom écrit donc « Verwaltung » au Verlauf. Son collègue reçoit sur son téléphone « Neue Nachricht von Verwaltung ».

Le banc `wortlaut-260` dit pourtant : « `dispoName` rend un libellé de rôle […] c'est pourquoi la signature ne passe PAS par lui ». L'acteur du Verlauf, lui, y passe maintenant.

### MAJEUR

**MJ1 — (1) La cloche n'affiche pas le nom complet.** `src/modules/dispoteam/logic.js:84-89`, et le banc `src/modules/dispoteam/__tests__/dispoteam-p1-korrektur.test.jsx:99`.
La décision est : « la cloche affiche le nom complet ». Le code ne rend le nom complet que si le prénom est une initiale.
Scénario : Anna Meier écrit, la cloche et le push disent « Neue Nachricht von Anna ». Le banc fige justement `toBe("Neue Nachricht von Anna")`. Corriger la décision fera donc rougir ce banc.

**MJ2 — (2) L'Aufgabe est créée à deux endroits, et celui que la décision exige n'est pas tenu.** `src/modules/dispoteam/components/DispoTeamPanel.jsx:284-294` (à l'envoi) et `:236-248` (chez le destinataire, à l'ouverture).
- Mutant **M5** (`if (art === "aufgabe" && r && r.nachricht)` → `if (false)`) : **SURVIT**, 976/976 verts (dispoteam + notifications + chat + wortlaut-260). Aucun banc ne joue l'envoi depuis le panneau. `dispoteam-arten.test.jsx:75` appelle `nachrichtAlsAufgabe` à la main, avec `drole: "einsatzleiter"`.
- Le repli côté destinataire crée la tâche par le destinataire, avec son propre profil. C'est contraire à « créée à l'envoi par le donneur ». Scénario : l'envoi de la tâche échoue (réseau) ; Eva ouvre le fil ; c'est son client qui crée la tâche « Aufgabe von Tom ».

**MJ3 — (3) Un MA peut programmer une notification vers autrui.** `supabase/migrations/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:43` (le trigger lit `daten.sichtbarAb` pour TOUT expéditeur), et `supabase/functions/notify/index.ts:377` (`sichtbarAb` pris de tout appelant que S2 laisse passer).
Mesuré en pglite : un MA actif appelle `glocke_senden([{an:"dispo", sichtbarAb:+24 h}])`. Résultat : `geschrieben:1`, avec **2 lignes `sichtbar_ab` non nulles** (Tom, Eva). Vers `konto:<Eva>`, la porte S2/E1 refuse : bon. Mais la Disposition est « autrui ».
Scénario : un salarié programme 300 avis vers `dispo` pour 3 h du matin. Ils sont invisibles jusque-là, puis poussés d'un coup sur tous les téléphones de la Disposition.
Correction : n'honorer `sichtbarAb` que pour un expéditeur `role='disposition'`, dans le trigger (via `absender_id`) et dans notify.

**MJ4 — (3) Le filtre de la cloche avant l'heure n'est tenu que sur le backend démo.** `src/modules/notifications/repository.js:455` (kv) et `:1220` (tables).
- Mutant **M2c** (retirer `&& !nochGeplant(n)` en `tables`) : **SURVIT**, 674/674.
- Mutant **M2d** (même retrait en `kv`) : **SURVIT**, 674/674.
- Seul `demo.list` (`:198`) est joué (mutant M2b tué).

Scénario : demain, une régression sur `tables.list` montre à Eva, dès 9 h, l'« Erinnerung von Tom » prévue pour 17 h, et aucun banc ne rougit.

### MINEUR

- **mn1 — (2) Une Aufgabe forgée avec un `from` usurpé passe pour vraie.** `logic.js:454-462` (`profilVon`/`aufgabeGueltig` lisent `m.from` et le registre KV, deux sources que le client écrit).
  - Mesuré : un message `{art:"aufgabe", from:"chefin@…"}` envoyé par un autre donne `anzeigeArt = "aufgabe"`. `nachrichtAlsAufgabe(...).gesetztVon` vaut « Clara Chef ».
  - Même chose si le faussaire passe son propre `drole` à `chefin` dans `state:dispoprofiles` (`anzeigeArt = "aufgabe"`).
  - Ce n'est pas un nouveau pouvoir : un client outillé peut de toute façon appeler `todoSpeichern`. La garde reste donc cosmétique.
  - Durcissement possible : prendre le `drole` de `dispo_team_konten` (serveur), qui est déjà lu à l'ouverture.
- **mn2 — (2) Écritures de la liste entière.** `nachrichtenRepository.js:44` (`senden`) et `:62` (`gelesen`, qui écrit désormais aussi `antwort.gesehen`) font encore `sSet` de la liste entière.
  - Le CAS du magasin transforme une course en collision, pas en perte silencieuse.
  - Mutant **M9** (`aufgabeVermerken` revenu à `sSet` de la liste) : **SURVIT**. Le passage par `uebernehmen` n'est figé par aucun banc.
- **mn3 — (3) Une programmée sans appareil est close avant l'heure.** `20261106140000…sql:246` : le ménage `ohne_abo` clôt une notification programmée dès le premier tic si le destinataire n'a pas d'appareil.
  - Mesuré : `push_ergebnis='ohne_abo'`, `push_gesendet_am=now()` alors que `sichtbar_ab` est à +24 h.
  - Scénario : Eva installe le push ce soir ; l'Erinnerung de demain 9 h ne sonnera pas sur son téléphone.
- **mn4 — (3) La colonne `sichtbar_ab` n'est pas lue par la cloche.** `glockeZeilen.js:24` (`SPALTEN`) ne lit pas `sichtbar_ab`. Le filtre client ne repose que sur `daten.sichtbarAb`. Une ligne écrite par `notify` / `notification_upsert_geplant` (où `daten` est nul) serait visible avant l'heure pour un lecteur `tables`.
- **mn5 — (3) `push_uhr_ticken` n'est jugé que par une regex.** Dans le banc du lot, `dispoteam-erinnerung-sichtbar-ab-pglite.test.js:151`, il n'est jugé que par une regex sur le texte. Je l'ai joué (voir plus bas) : le comportement est bon.
- **mn6 — (2) La pastille de l'Erinnerung arrive en retard.** `DispoTeamKopf.jsx:32` : `useMemo([dispoMsgs, ich])` calcule `Date.now()` une seule fois. Une Erinnerung qui arrive à échéance n'allume la pastille qu'au prochain changement de `dispomsgs`, mais le push, lui, part à l'heure.
- **mn7 — (2) Un ancien client affiche une Erinnerung destinataire tout de suite**, sans `sichtbarFuer`. C'est transitoire, jusqu'au rechargement.
- **mn8 — (2) Retrait de l'Erinnerung.** `nachrichtenRepository.js:102` : à l'annulation, les ids de la cloche sont recalculés avec la présence du moment, pas celle de l'envoi. Un destinataire adressé seulement par la présence (sans `toIds`) ne voit pas sa cloche retirée.
- **mn9 — (2) Le titre de la tâche part au Verlauf.** Le Verlauf du module ne garde jamais le texte (mutant M7 tué). Mais la tâche passe par `koordinationRepository.todoSpeichern`, qui journalise son `titel`. Pour une Aufgabe sans note, `text === titel`.
- **mn10 — (2) `aufgabeErledigtSetzen` ne vérifie pas qui coche** (`logic.js:485`). Seule l'interface réserve la case au destinataire.
- **mn11 — (1) m4 n'est pas traité.** `dispoName` donne le même acteur pour `anna.meier@a` et `anna.meier@b`. `chef@` donne « Chef », qui n'est pas dans `FUNKTIONS_ADRESSEN`.

## (1) Chaque point de PREUVE.md

« Mutant » = mutant à moi, joué sur dispoteam et chat (374 tests).

| point | corrigé ? | banc / mutant |
|---|---|---|
| B1 | **à moitié** : `dispoVorname` et `unterzeichnerName` oui ; `vorname`, `dispoIch`, `anzeigeName`, l.1350 non (voir B1-bis) | M11 (garde retirée de `dispoVorname`) **tué** |
| M1 | oui (`absenderName`) | P-M1 tué |
| M2 | oui (`vonNameAnzeige`, bulle et Verlauf du chat) | P-M2 tué |
| M3 | oui (`dispo_team_konten`, Ehemalige en lecture seule, repli sur le registre avec une note) | P-M3 tué (2) ; la note de repli : M10 **SURVIT** |
| M4 | initiale corrigée ; « nom complet » **non** (MJ1) | P-M4 tué |
| M5 | oui (`nameSauber` partout) | M6 (garde « @ » de `dispoIch`) tué |
| m1 | oui (rôle au lieu de « Kollege ») | P-m1 tué |
| m2 | oui (ß=ss) | P-m2 tué |
| m3 | oui (o'brien, +tag, NFC, {}) | banc m3 |
| m4 | **non traité** | — |
| m5 | oui (la pastille ne compte que l'annuaire) | P-m5 tué |
| m6 | oui (`gruppenFiltern`) | banc M3 (`gruppenFiltern`) |
| m7 | tableau mis à jour | — |
| m8 | oui (`@example.test`) | — |
| m9 | oui (scrollIntoView, `--tx-body`, alignement du point) | banc m9 |

Jetons App.jsx : numstat **8/8**, et exactement sur les lignes 1350, 5577, 17783, 17864, 17874, 18180, 18191 et 18254. Ce sont des remplacements purs (une ligne pour une ligne). Les 4 bancs anciens modifiés (q21, n471, wortlaut-260, dispoteam-logic) suivent le nouveau texte d'une ligne jeton, ou remplacent une valeur exacte par une autre valeur exacte. Aucune borne n'est relâchée.

## Exécutions (worktree jetable à 6e4e87ca9, node_modules lié)

- `TZ=Europe/Berlin npx vitest run src/modules/dispoteam src/modules/chat src/modules/notifications src/lib` → **code 0**, 639 fichiers, **7690 passés + 1 expected fail** (7691).
- Bancs pglite de push et de notifications : les 63 fichiers qui touchent `notifications`, `glocke_senden` ou `notification_upsert`, dont `push-kette-uhr`, `sim5-abw-push-*`, `sim5-o4-migrationen-zweimal`, `perf-notifications-policy` et `dispoteam-erinnerung-sichtbar-ab` → **code 0**, 63/63, **925/925**.
- Bancs modifiés `q21-zugang-entzug`, `n471` et `wortlaut-260` → **code 0**, 3 fichiers, **26/26**.
- **Rouges sur c8c924263** : sources src et supabase remises à c8c924263, bancs de 6e4e87ca9 conservés, 8 fichiers → **code 1**, **48 rouges**, 37 verts, 8 sautés. Exemples significatifs :
  - s61 : `dispoIch(NINA,{}).name` = `nina.brandt@josan-test.invalid`, attendu « Nina Brandt » ;
  - arten « Frage » : `Error: Unbekannte Art` ;
  - p1-korrektur B1 : `dispoVorname("anna.meier@…")` = « », attendu « Anna » ;
  - pglite : la migration 20261106140000 est absente (plus de colonne `sichtbar_ab`) ;
  - wortlaut-260 : `unterzeichnerName("niemand@")` rend l'adresse.

  Les sources ont ensuite été remises à 6e4e87ca9. `git diff 6e4e87ca9` était vide.
- **Mutants à moi** :

| mutant | bancs | résultat |
|---|---|---|
| M1 : Aufgabe forgée acceptée (`anzeigeArt` sans `aufgabeGueltig`) | dispoteam + notif, 674 | **tué** (1) |
| M2a : Erinnerung visible avant l'heure dans le fil (`sichtbarFuer` → `!!m`) | 674 | **tué** (1) |
| M2b : `nochGeplant` → false | 674 | **tué** (1, via demo) |
| M2c : filtre de la cloche retiré en `tables` | 674 | **SURVIT** |
| M2d : filtre de la cloche retiré en `kv` | 674 | **SURVIT** |
| M3a : notification programmée poussée avant l'heure (`push_faellige_beanspruchen` sans `sichtbar_ab <= now()`) | pglite du lot, 8 | **tué** (3) |
| M3b : idem dans `v_faellig` de `push_uhr_ticken` | pglite, 8 | **tué** (1, regex seulement) |
| M4a : `dispo_team_konten` ouverte (`and exists` → `or exists`) | pglite, 8 | **tué** (1) |
| M4c : `dispo_team_konten` sans aucune garde (ouverte à authenticated) | pglite, 8 | **tué** (1) |
| M4b : `grant … to anon` | pglite, 8 | **tué** (1) |
| M5 : plus de création de l'Aufgabe à l'envoi | 976 | **SURVIT** |
| M7 : le texte dans le Verlauf | 976 | **tué** (1) |
| M8 : annulation sans retrait de la cloche | 976 | **tué** (1) |
| M9 : `aufgabeVermerken` réécrit la liste entière | 674 | **SURVIT** |
| M10 : note de repli sur le registre retirée | 674 | **SURVIT** |

- **Sonde pglite à moi** (toutes les migrations du dépôt) :
  - `push_uhr_ticken` avec une seule programmée créée il y a 2 jours, échéance à +1 h → `'nichts'`. La ligne n'est ni ménagée ni « veraltet ».
  - Après l'heure → `'aufgerufen'`. Réclamée une fois (`["dm:u1…"]`), puis `[]`.
  - Un MA lit les notifications d'Eva → **0** ; Eva lit la sienne → 1.
  - Droits d'EXECUTE :
    - `notification_upsert_geplant` : authenticated false, anon false ;
    - fonction de trigger : authenticated false ;
    - `push_uhr_ticken` et `push_faellige_beanspruchen` : authenticated false ;
    - `dispo_team_konten` : anon false, authenticated true (la garde est dans le corps : un MA ou un compte inactif reçoit `[]`).
  - `prosecdef` vrai et `search_path=""` pour les 4 fonctions SECURITY DEFINER. Le trigger est volontairement en invoker, avec `search_path=""`.
  - Retour de `dispo_team_konten` : `TABLE(id uuid, email text, drole text, aktiv boolean)`.
  - 20261106140100 rejouée deux fois → 1 fonction ; 20261106140000 rejouée deux fois (banc du lot) → même état.
  - `notification_upsert` est inchangée : une seule signature.
  - La garde `ma:*` et le retrait borné (`zurueckziehen`, `or(empfaenger_id, absender_id)` pour un non-Dispo) de `notify/index.ts` sont intacts. Le diff de notify ajoute seulement 6 lignes, après le routage.
- **Invariants** :
  - `wc -l` : src/legacy/App.jsx **22520** (8+/8−, lignes autorisées), src/lib/roles.js **1901** (13/13), src/styles.js **21440** (non touché) ✔.
  - Hors code : `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/DISPOTEAM-ALLE.md` et 9 captures png.
  - Aucun journal, aucun résultat de banc ni dist commité ✔.
- **Portes** :
  - `node scripts/v10/lauf4/liens.mjs --plan --controle` → **0** (« 7487 gestes, 4681 liens ouverts. Rien à relancer ») ;
  - `node scripts/v10/lauf4/refus-motif-leer.mjs` → **0** (« 0 violation sur 7487 gestes »).
- **Build** : `npm run build` → **0** (« built in 7.46s »).
- Aucune base réelle, aucune app ouverte. Pas de commit sur la branche du lot, pas de stash. Worktree supprimé à la fin.

## Pour lever le rejet

1. Faire passer `vorname` et `dispoIch` (prénom tiré de l'e-mail) par `istFunktionsWort`, et sortir la l.1350 du repli sur un rôle (par exemple `dispoVorname || unterzeichnerName || "Kollege"`). Ajouter un banc qui tue M11-bis : « cloche de `verwaltung@` ≠ "… von Verwaltung" ».
2. Appliquer « nom complet » dans `dmGlocke` (ou faire préciser la décision), puis corriger `p1-korrektur.test.jsx:99`.
3. Ajouter un banc qui joue l'envoi d'une Aufgabe depuis le panneau (tue M5). Décider du sort du repli côté destinataire (le supprimer, ou le justifier par écrit).
4. Ne laisser programmer que la Disposition (trigger et notify). Ajouter un banc pglite « un MA vers `dispo` avec `sichtbarAb` → `sichtbar_ab` nul ou refus ».
5. Ajouter des bancs `kv.list` et `tables.list` avec une programmée (tuent M2c et M2d).
