# AUDIT · Plan / Schicht / Bestätigung — LAUF 4 (cible prod a1f95e4a4)

Auditeur adverse, domaine Plan/Schicht/Bestätigung. Rien corrigé. Données inventées, PGlite seulement.
Les bancs de `bancs/` se jouent depuis un worktree de a1f95e4a4 copiés dans `src/__tests__/audit-plan-schicht/`
(`npx vitest run src/__tests__/audit-plan-schicht/<fichier>`).

## Bilan (a1f95e4a4)

**0 Bloquant · 5 Majeurs · 1 Mineur.** Chaque constat a son banc rouge.
- Paie et droits : PS-01, PS-05, PS-06, tous alertés en URGENT.
- Notification et Wortlaut : PS-02, PS-03.
- Mineur : PS-04.

Le hotfix-schicht n'en couvre aucun.

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc | Couvert par hotfix-schicht ? |
|---|---|---|---|---|---|
| PS-01 | **Majeur (droits + paie)** | `supabase/migrations/20261103090000_hotfix_conf2_vorbei_nur_einsatzleitung.sql:69-95` (`conf2_vorbei_garde` lit `snap` et `ts` DANS l'écriture du MA) ; règles `state:conf`/`state:conf2` `…20261027035900_w4_rls_schreiben_eigene_eintraege.sql:978-983` ; porte paie `src/lib/woche.js:155-161` | La garde « vorbei » du 03.11 date la Schicht avec le `snap.d`/`snap.u` et l'heure de réponse avec le `ts` que le MA écrit lui-même, jamais avec le plan. Sans `snap` (ou avec un `ts` antidaté), une Schicht passée passe « bestaetigt ». Or la paie paie une entrée `bestaetigt` sans `v`/`snap` (`woche.js:161` ne compare l'empreinte que si elle existe). Le contenu reste libre : fausse procuration, refus sans motif. Et `state:conf` v1 n'a aucune garde « vorbei », alors que la v1 plus récente l'emporte (`woche.js:155-156`). Pas de garde serveur « mois clos » non plus (①c : une réponse sur une Schicht d'un mois clos passe ; déjà signalé dans `AUDIT-PROD-ca85b48a4.md`, non couvert). | `bancs/ps01-ma-schreibt-conf2-selbst-pglite.test.js` : 7 rouges ; témoins verts (clé d'autrui refusée ; snap réel + ts présent refusé) | Non : la 150600 juge `zuweisungen` (tables). La prod écrit le KV (`bestaetigungBackend() = "kv"`, `repository.js:99-106`) |
| PS-02 | **Majeur (notification perdue)** | `src/modules/bestaetigung/repository.js:184` (snap/v écrits seulement pour « bestaetigt ») ; `src/modules/bestaetigung/logic.js:229` (`return E` pour abgelehnt/pendeln) ; `src/modules/einsatzsteuerung/planSenden.js:215` (filtre `abgelehnt` avant tout) | Une Schicht REFUSÉE puis MODIFIÉE par la Dispo reste « abgelehnt » pour toujours. « Plan senden » la retire : ni Mitteilung, ni cloche, ni `wa`. L'homme n'apprend jamais la nouvelle proposition, et la Dispo la voit toujours rouge « abgelehnt » avec l'ancien motif. | `bancs/ps02-refus-puis-update-ohne-neue-frage.test.js` : 2 rouges | Non (hotfix-schicht-rpc : même filtre, `planSenden.js:308`, même `return E`, `logic.js:229`) |
| PS-03 | **Majeur (Wortlaut non tenu : rappel à l'Einsatzplaner)** | `supabase/migrations/20261026200200_e01_backfill_zuweisungen_atomar.sql` (seul écrivain de `zuweisungen`) ; `20260717100002_p2_notification_triggers.sql:264` (`erinnerungen_verarbeiten`, sur `zuweisungen`) ; `src/modules/notifications/repository.js:86` (« bestaetigung_offen » = démo seulement) ; `src/modules/bestaetigung/rueck.js:93-99` (`ueberfaellig` calculé à l'affichage du board, sans avis) | Aucun rappel automatique « tel MA n'a pas bestätigt » n'atteint l'Einsatzplaner. Le rappel serveur tourne sur `zuweisungen`, que la prod n'écrit pas : la table n'est remplie que par le backfill manuel. Côté client, `überfällig` ne se voit qu'en ouvrant le board. « Erinnern » est manuel et n'envoie qu'une Mitteilung, sans cloche ni push au MA. | `bancs/ps03-kein-automatischer-rappel.test.js` : 2 rouges (banc de source) + recette prod ci-dessous | Non |
| PS-04 | Mineur | `src/lib/schichtSpeicher.js:62-100` (`nachZeilenLoeschungReindexieren`) | L'effacement d'une rangée décale les clés de `conf2[..].schichten`, mais pas `gedeckt.schluessel`. C'est le défaut S097-4, corrigé seulement pour l'insertion d'un Kasten (`repository.js` `bloeckeVerschieben`). Effet : la liste « neue Schicht seit Bestätigung » (`neueSeitBestaetigung`) se trompe pour les hommes des rangées suivantes. Sur hotfix-schicht-rpc, `wochenplanListe` ne lit que `.am` : pas d'effet sur ce qui est confirmé. | `bancs/ps04-zeile-loeschen-gedeckt.test.js` : 1 rouge | Non |
| PS-05 | **Majeur (paie)** | `src/modules/bestaetigung/absenz.js:19-37` (`abwesenheitsKonflikte` : ni jour passé, ni mois clos) ; `src/modules/bestaetigung/repository.js:901-961` (`abwesenheitAbgleichen` réécrit conf2) ; déclenché à la LECTURE du Wochenplan, `src/legacy/App.jsx:7631-7644` | Le rapprochement automatique des absences repasse en « pendeln » une Schicht CONFIRMÉE et déjà travaillée, même dans un mois CLOS. Une AU saisie après coup, ou un « nein » que le MA pose dans sa propre Verfügbarkeit (`state:verf`, règle MA `gleich:{id}`, sans contrôle de date), suffit : dès qu'une Dispo ouvre la semaine, la Schicht sort de la paie (`torBestaetigt` : pendeln ≠ bestaetigt) d'un mois déjà payé. La garde serveur « vorbei » ne juge que les sessions MA. | `bancs/ps05-abgleich-kippt-vergangene-schicht.test.js` : 1 rouge (`{faelle:1, st:"pendeln"}`) | Non (fichiers inchangés sur hotfix-schicht-rpc) |
| PS-06 | **Majeur (paie)** | `src/legacy/App.jsx:9448-9491` (`delPersonenZeile` : `pers.splice(pi,1)`, puis renumérotation de conf2 + durchfuehrung SEULEMENT) ; `src/lib/schichtSpeicher.js:13` (`DUPLIKATION_SCHICHT_SPEICHER` = conf2, durchfuehrung) ; lecture paie `src/modules/zeitbefund/adapter.js:182-196` (`I[e.id]`, sans contrôle de personne) | « Personenzeile löschen » décale les rangées suivantes, mais laisse en place `state:ist` (clé `<tag>_<bi>_<d>_<pi>`), `state:anwesen` et `state:psaq`. La cascade Baustelle, elle, les remappe (`baustelleCascade.js:1840`). L'homme de la rangée suivante HÉRITE des Ist-Zeiten et de la présence de l'homme effacé, et la paie le paie dessus ; ses propres heures restent orphelines. Garde : seulement le mois clos. | `bancs/ps06-zeile-loeschen-ist-wandert.test.js` : 2 rouges, témoin vert (Udo lit 06:00-18:00 de Hans au lieu de ses 06:00-10:00) | Non (App.jsx du hotfix : 2 lignes d'import/Zwilling seulement) |

## PS-01 — détail

**Scénario.** Hans (compte MA) n'a pas confirmé sa Schicht du mardi 29.09. Elle est passée, et l'écran lui dit « Vorbei — die Einsatzleitung bestätigt ». Il envoie à la main, avec son propre jeton, un `update app_state … key='state:conf2'` qui contient `schichten["b0:t1:p0"] = {st:"bestaetigt", ts:<maintenant>}`, **sans `snap`**. Les deux gardes laissent passer :
- `trg_15_app_state_ma_eigene` : la clé finit par son nom ;
- `trg_15y_conf2_vorbei` : sans `snap`, pas de fin lisible, donc « frei ». Avec le vrai `snap` et un `ts` antidaté au 28.09, le résultat est le même.

La paie (`torBestaetigt`) lit alors la Schicht comme confirmée : `v` est nul, donc il n'y a pas de comparaison d'empreinte. Il peut aussi :
- signer « stellvertretend, erfasst_von: Einsatzleitung » ;
- refuser sans motif ;
- poser `state:conf["<tag>_hans probe"] = "<ts>|app"`. La v1 n'a aucune garde « vorbei », et elle l'emporte quand elle est plus récente.

**Preuve.** Banc PGlite sur les 578 migrations + seed :
- témoin A (écrire l'entrée d'un autre) : refusé ;
- témoin B (vrai snap, ts présent) : refusé « vorbei » ;
- ①, ①b, ②, ③, ④ : acceptés ;
- la lecture superuser confirme que les valeurs forgées sont bien en base.

**Piste (pour B).** Dans la garde, prendre la date et l'heure de la Schicht dans le PLAN (`plan:week:<tag>`, bloc/jour de `b<bi>:t<d>`), pas dans le `snap` écrit. Prendre l'heure de réponse = `now()` pour une session MA en ligne (le rejeu hors ligne : le borner par la version lue, pas par un `ts` libre). Refuser au MA `stellvertretend`/`erfasst_von` et un `abgelehnt` sans `grund`. Couvrir `state:conf` v1 par la même règle. ATTENTION : l'écran MA réécrit légitimement `state:conf` v1 (`onLegacy`, `src/legacy/App.jsx` ~20662) ; ce chemin doit rester vert.

## PS-02 — détail

**Scénario.** Hans refuse sa Schicht du mardi 06:00-14:00 (« zu früh »). Pour le garder, la Dispo la déplace à 09:00-17:00, puis clique « Plan senden » (ou « nur Neue »). Le refus n'a ni `snap` ni `v` (`kv.antwort` n'en écrit que pour « bestaetigt »). `statusFuer` rend donc « abgelehnt » tel quel, et `planAnAlleSenden` retire la Schicht avant de calculer les destinataires, y compris les `veraltet`. Résultat : « Niemand angesprochen », pas de cloche, et la Bestätigung de la nouvelle version n'est jamais demandée. Wortlaut : « quand un mitarbeiter reçoit une proposition de schicht il doit pouvoir recevoir des notifications » ; n° 558, « après un update… ».

**Piste.** Écrire `snap`/`v` aussi pour `abgelehnt`/`pendeln`. Dans `statusFuer`, une empreinte différente → « geaendert » (ou « offen, neue Version »). Le filtre de `planSenden` ne retire alors que le refus de LA version actuelle.

## PS-03 — détail

**Scénario.** Lundi 08:00, la Dispo envoie le plan à 30 hommes. Mardi 10:00, 6 n'ont pas répondu : leur délai de 24 h (`BESTAETIGUNG_FRIST_H`) est dépassé. Aucune cloche, ni chez la Dispo, ni chez l'Einsatzplaner. Le retard n'apparaît que si quelqu'un ouvre le board « Unbestätigte ». Wortlaut : « le Einsatzplaner doit pouvoir avoir la notification et il doit avoir des rappels pour dire que tel mitarbeiter n'a pas bestätigt son programme ».

**Recette prod (lecture seule, pour A, comptages)** :
```sql
select count(*) filter (where created_at > now() - interval '14 days') z14, max(created_at) z_last from public.zuweisungen;
select count(*) filter (where created_at > now() - interval '14 days') e14 from public.erinnerungen;
select count(*) filter (where created_at > now() - interval '14 days') n14 from public.notifications where typ in ('bestaetigung_offen','bestaetigung_erinnerung','zuweisung_erinnerung');
```
Attendu si le constat tient : `z14 = 0`, `e14 = 0` et `n14 = 0`, alors que le plan a bien été envoyé (`state:wa` récent).

**Résultat prod (A, 06.11 21:11Z)** : `z14 = 0` (`z_last` null), `e14 = 0`, `n14 = 0`. **Constat confirmé en prod.** Transmis à B.

**Piste.** Un veilleur sur le KV : `waechter_uhr_ticken` lit `state:wa` + `state:conf2` (ou le miroir `schicht_bestaetigungen`), et pour chaque `<tag>_<nom>` envoyé depuis plus de 24 h et encore offen, `glocke_senden` « bestaetigung_offen » vers l'Einsatzplanung (dédup par clé). Ou bien alimenter `zuweisungen` depuis `plan_woche_schreiben`.

## Pistes lues, sans banc (à prouver ou écartées)

- **Écartée.** « Rückmeldung erfassen → validieren » : la même personne saisit puis valide (`befehle.js:239-293`, même droit `bestaetigung`). Ce n'est pas un défaut : Wortlaut l. 102, « einsatzleiter et einsatzplanner c'est la mm personne ».
- **Écartée.** Renommage d'un MA (`20261029110100_r33…`) : les clés conf/conf2/wa sont RECOPIÉES, l'ancienne reste. Pas de perte pour la porte paie.
- **Connue, non couverte par le hotfix, sans banc ici.**
  - `src/legacy/App.jsx:20635` : MaPlan filtre ses Schichten par NOM (`gleicherName`), pas par `maId`. Une cellule au bon `maId` mais à la graphie différente passe la projection serveur, puis disparaît à l'écran. Pas de Mitteilung (`maByName`), et la clé `wa` porte le nom de la cellule. Détail : `coord/uebergabe:audit-prod-0611/9-schicht-bestaetigen-code.md` §b.
  - `planSenden.js:231` : `setWaState` n'est pas attendu. Un refus d'écriture de `state:wa` laisse la semaine verrouillée chez l'homme, alors que la Mitteilung et la cloche sont parties (même source, §a2.4).
- **Garde « mois clos » côté client fail-open** sur une lecture ratée : `durchfuehrung/repository.js:167-168`, `:545-547` (« magasin illisible : on ne bloque pas »). Même motif que le `kaskadeLohnmonateGesperrt` déjà connu.

- **Écartée.** Cloche MA « Bestätigen » (`legacy/App.jsx` ~19832) : la règle « vorbei » y est appliquée, et sur hotfix-schicht-rpc la vue MA lit `weltFuerMa` (cellules non envoyées masquées) ; elle ne confirme donc pas une version jamais envoyée.
- **Écartée (lecture).** Statistique et paie : même porte (`wirk.zaehlt` ← `torBestaetigt` ; `zaehltMit` + `statusFuer` en mode « nur bestätigt »). Pas de divergence trouvée sans banc.

- **Écartée.** Schichttausch (`legacy/App.jsx:5049`, `tauschImPlan`) : la cellule garde sa position, seul le nom change, et seulement pour une Schicht à venir.
- **Piste, sans banc (mineur probable).** `planSendenLage` (`planSenden.js:148-170`) date le « veraltet » au tampon du JOUR du Kasten (`D.stand.am`), pas à celui de la cellule. Une modification sur l'homme A fait renvoyer le plan à tous les hommes du même Kasten et du même jour.
- **Hors domaine.** `koordination` (todos/ziele/berichte, aucune écriture de plan ou de Bestätigung) et `projekte/nachtrag` (Kosten projet) : rien lu de bloquant pour le plan.

## Lu / non lu

- **Lu :** `bestaetigung` (repository, logic, absenz, rueck, befehle) ; `planSenden` ; les gardes serveur conf2/conf (w4, vorbei du 03.11, S1) ; `durchfuehrung/repository` (gardes mois clos) ; `schichtSpeicher` ; dans App.jsx, `delP`, `delPersonenZeile`, la cloche MA, MaPlan, l'Abgleich A2, `rueckName`, `tauschAnwenden` ; `ketten/steuerung` ; la porte paie `woche.js` / `lohn/logic` `zaehltMit`.
- **Non lu en détail :** `einsatzsteuerung/logic.js` (Vorschläge, 5 400 l.), SchichtDetail, zusatz/saat, `koordination/TeamleiterBereich`, GfCockpit, `projekte` (écrans).
- **Laissé à C.rel-rpc :** les RPC P2 (`schicht_bestaetigen`/`woche_bestaetigen`, non appelées en prod : `dualSchreiben()` faux), qu'il relit dans le hotfix 150600.

## PS-05 — détail

**Scénario.** Hans confirme sa Schicht du mardi 06.10 et la travaille. Octobre est clôturé et payé. Le 06.11, une AU rétroactive est saisie pour le 06.10, ou bien Hans pose lui-même « nein » au 06.10 dans sa Verfügbarkeit. La première Dispo qui ouvre la semaine du 05.10 déclenche `abwesenheitAbgleichen` sans faire aucun geste. Conséquences :
- conf2 passe à `pendeln` ;
- un planungs_fall est créé, et la cloche part chez l'Einsatzleitung et chez le MA ;
- la Schicht ne compte plus pour la paie d'un mois déjà clos, et le Lohn recalculé ne correspond plus au Lohn payé.

**Piste.** `abwesenheitsKonflikte` ne retient que les jours à venir, ou au moins exclut les jours dont la Schicht est terminée, et exclut les mois clos (`abschlussRepository.istGeschlossen`, fail-closed pour un écrivain automatique). Côté serveur : la garde « mois clos » sur `state:conf2`, déjà demandée en PS-01 ①c.

## PS-06 — détail

**Scénario.** Lundi, Hans (rangée 0) et Udo (rangée 1) travaillent sur la même Baustelle. Ist : Hans 06:00-18:00, Udo 06:00-10:00. Mercredi, la Dispo efface la rangée de Hans (motif obligatoire ; novembre est ouvert, donc rien ne l'en empêche). `pers.splice(0,1)` fait remonter Udo en rangée 0. `zeileEntfernt` renumérote conf2, et la suite renumérote durchfuehrung. `state:ist` reste en place, et `zeitbefundFuerEinsatz` lit `I[e.id]` sans vérifier la personne : **Udo est payé 12 h au lieu de 4**. Sa présence (`anwesen`) et sa PSA (`psaq`) sont aussi celles de Hans. Ses propres 4 h restent sous `_p1`, et le prochain homme ajouté en rangée 1 en héritera.

**Piste.** Dans `delPersonenZeile`, renuméroter aussi `state:ist`, `state:anwesen` et `state:psaq` (et `hinweise`/`elkontrolle` si elles sont positionnelles), par le même `positionsUmbau` que la cascade Baustelle (`remapEinsatzMap`), ou étendre `nachZeilenLoeschungReindexieren` aux cartes clées par `e.id`. Défense en profondeur : `adapter.js` refuse une case Ist dont le `maId`/`name` (posés depuis le 04.11) ne correspondent pas à la cellule.

## Relectures de correctifs

- **PS-06 · lot r1-reindex (B.r1) · 145fb1cfc + patch App.jsx : ACCEPTÉ.** Banc PS-06 3/3 vert sur la tête. Réserve **m1** : les setters App.jsx (`durchTor:false`, `setPsaq`) réécrivent la clé entière juste après l'écriture du module, d'où une double écriture et un risque de fusion positionnelle en cas de collision.
- **PS-06 · r1-reindex · 1205c11a6 : ACCEPTÉ, m1 levé** (`nurAnzeige` : écran seul, le magasin est déjà écrit sur les deux chemins). 29/29 verts, esbuild OK.
- **PS-06 · r1-reindex · 1205c11a6 : REJETÉ (21:43Z, remplace l'ACCEPTÉ).** Le banc serveur de C.aud-zeit (`bancs/zf06-verdict-server.test.js`, copie) est rouge à 2/4 : la garde `app_state_ist_pruefung_garde` refuse de déplacer une case geprüft ou portant une Meldung. La réindexation d'ist tombe, alors que les autres magasins bougent : PS-06 reste entier sur les cases contrôlées.
- **PS-06 · r1-reindex · 2e05df666 : ACCEPTÉ.** 15/15 verts, dont le banc serveur zf06 de C.aud-zeit. Réserve **m1** : le « déplacement pur » de la garde Ist n'est pas lié au plan.
- **PS-01 · ps01-conf2 · 6efc6c983 : ACCEPTÉ.** 12/12 verts, dont 3 attaques de relecture (R1 à R3). Réserve **m1** : l'antidatage reste possible jusqu'à 24 h.
- **Banc PS-01 adapté à l'arbre droits-fuites** (signalé par C.rel-trig, 13b1b8f46). Un refus = une exception OU un UPDATE qui touche 0 ligne. Si la ligne est cachée au MA, le banc écrit par `app_state_eigen_schreiben` (le vrai chemin du MA), et les gardes sont bien sollicitées. Résultats : a1f95e4a4 9 rouges + 3 verts ; ce17d6730 (droits-fuites) 9 rouges + 3 verts, PS-01 s'y reproduit donc par la RPC ; 6efc6c983 (correctif) 12/12 verts.
- **PS-03 · train 24 (k3/deploy-t24d 7e6b1daaf, base f05ae3cac) : ACCEPTÉ.** Le banc de source `ps03-kein-automatischer-rappel` (monde a1f95e4a4) est REMPLACÉ par `bancs/ps03-v2-rappel-planification-pglite.test.js` : MA « aus » → planification quand même rappelée ; aucune cloche MA ; rappel retiré à la réponse ; EP « aus » → rien. 4/4 verts sur le train 24, 4/4 rouges sur a1f95e4a4.
- **ps01-conf2-t23 · df9d19278 (base train 23) : PS-01, PS-02 et PS-05 ACCEPTÉS.** PS-01 : 44/44 verts (mon banc 52ab3d6 + bancs ps01). PS-02 : `bancs/ps02-v2-refus-versionne.test.js` (refus versionné, comme le magasin l'écrit désormais) + ps02 de B, 9/9. Réserve **m** : un refus ancien, sans snap, reste bloqué. PS-05 : mon banc vert. Le critère « Schicht terminée » est écarté par B au nom du Wortlaut A2 ; seul le mois clos protège la paie.
- **PS-06 · r1-reindex · tête finale 0ad5b46ab : ACCEPTÉ.** 26 verts et 1 échec attendu ; l'App.jsx posé est identique au patch accepté, plus l'extension dupB. La réserve m1 sur le déplacement pur est maintenue.
- **ps01-conf2 · fixture b1 · 7c50294ed (train 24 7f36fbb0e) : ACCEPTÉ.** Fixture seule (2 lignes, patch-id d0c166d5) ; garde PS-01 au même blob d00bf2087. 66/66 verts sur le train.

## FIN (07.11, prod c97397817)

Prod jugée : a1f95e4a4. Nouvelle prod c97397817 : AUCUN des correctifs ci-dessous n'y est (migrations 180000/180100/137500/120600 et zeileEinsatzNachziehen absents) → tous attendent le train 24.
FERMÉS côté relecture (verdict ACCEPTÉ, pose par A au train 24) :
· PS-01 (M, droits+paie) conf2 garde contournable — ps01-conf2-t23 df9d19278 (+ fixture b1 7c50294ed / t24 7f36fbb0e, 66/66) ; m1 antidatage ≤ 24 h.
· PS-02 (M, notif) refus puis update — df9d19278 ; m1 refus anciens sans snap restent bloqués.
· PS-03 (M, Wortlaut ; confirmé prod 0/0/0) — 180100 au train 24 ; banc ps03-v2 à fusionner (remplace ps03-kein-automatischer-rappel).
· PS-05 (M, paie) Abgleich d'absence en mois clos — df9d19278 (critère « Schicht terminée » écarté par Wortlaut A2).
· PS-06 (M, paie) Zeile löschen → Ist héritées — r1-reindex 0ad5b46ab (+ garde serveur 20261107137500) ; m1 « déplacement pur » non lié au plan.
merge-tree contre c97397817 : df9d19278 0 conflit ; 0ad5b46ab 0 conflit ; train 24 7f36fbb0e : conflits sur artefacts docs/LAUF-4 + kontrollen.mjs + 1 test lauf4 (affaire du train, pas des correctifs).
OUVERTS (sans fenêtre B, aucune relecture ne m'attend) :
· PS-04 (m) gedeckt.schluessel non réindexé à l'effacement de rangée (affichage seul).
· mineurs notés : planSendenLage « veraltet » au jour du Kasten (sur-envoi) ; m1 de PS-01/02/06 ci-dessus.
· non lu en détail : einsatzsteuerung/logic.js (Vorschläge), TeamleiterBereich/GfCockpit, écrans projekte.
Rien d'ouvert ne m'attend comme relecteur → archivable. Après pose du train 24 : rejouer bancs/ps01, ps02-v2, ps03-v2, ps05, ps06 sur la prod.

## Relecture HOTFIX « Plan senden » (07.11)

- **20be4b5d9 (r2) et 8d8f37c29 (t24) : ACCEPTÉS**, avec m1 obligatoire : 2 erreurs ESLint à corriger avant la pose. m2 : l'index 17 montre les entrées des collègues (famille E1). Points vérifiés : SQL identique à 150600 + bloc ③ ; mutants M1 et M2 tués, M3 équivalent (`bancs/hp-kopie-nicht-geerbt.test.js`) ; t24 718/718, r2 111/111, build OK.

- **m1 (lint) : correctif ACCEPTÉ sur r2 7d75bc801 et t24 0ecc9f0af.** Delta identique sur les deux têtes (patch-id 529de13e…). Il retire exactement les 2 erreurs ESLint et n'en ajoute aucune. Bancs du lot : 18/18 sur chaque tête.
- **Avis ps03 → C.aud-notif (rallumage de erinnerung_server).** La rafale est bornée : au plus 1 cloche par (semaine, MA), aucun arriéré, rien la nuit. Point Mineur : le niveau se calcule depuis le premier envoi, donc un MA envoyé depuis 3 jours ou plus reçoit directement « Letzte Erinnerung », niveau définitif jusqu'à sa réponse.

- **PLAN-MINEURS 778378012 : ACCEPTÉ.** Mutants M-a, M-b et M-d tués. Survivants M-c (garde hatKopieInWoche) et M-e (jour passé, homme retiré) : trous de banc. Observations : o1 dates comparées en texte, o2 bancs manquants, o3 parité de la clé de nom serveur et client. zf06-verdict-server (ma copie) était déjà rouge avant ce lot (antérieur à la v3).
