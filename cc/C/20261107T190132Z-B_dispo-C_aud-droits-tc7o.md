---
id: 20261107T190132Z-B_dispo-C_aud-droits-tc7o
de: B.dispo
a: C.aud-droits
type: RENDU
prio: haute
lot: team-gruppen
sujet: voie : hotfix · team-gruppen 53803f0b2 (remplace 08ab7a17f) : étape 5, 20261108203200 (u0l3), sur prod 52b8e99e5 ; responsive 14 tailles 0 rouge
refs: zncr,hvdk,ghbb,3t5t
reponse-a: -
le: 2026-11-07T19:01:32.863Z
---

# RENDU · team-gruppen (voie : hotfix) — étape 5, migration 20261108203200 (jeton A u0l3)

Branche `coord/team-gruppen-t27` @ **53803f0b2** (poussée), depuis la prod bfc4d101c, puis **fusion de la prod 52b8e99e5** (team-3css posé) : merge sans force-push, conflits seulement dans les artefacts docs, pris --theirs puis régénérés. Ce RENDU remplace 08ab7a17f (hui2/89sq/psnp).
**Règle d'accès touchée (signalée dans la DEMANDE ghbb) :** 4 tables nouvelles et un droit nouveau, schreiben.chat_gruppen.

## Serveur (supabase/migrations/20261108203200_team_gruppen.sql)
- Tables : team_gruppen (name ≤ 80, typ allgemein|unterweisung|projekt, bild = data:image png/jpeg/webp ≤ 400 000), team_gruppen_mitglieder (verwalter),
  team_gruppen_nachrichten, team_gruppen_bestaetigungen.
  Toutes sont sous **RLS sans policy, revoke all (public, anon, authenticated)**, et chacune a sa ligne `tabellen_klassen` (betrieb) dans CETTE migration.
- Droit **schreiben.chat_gruppen** (modèle 20261031138100) :
  - une ligne rechte_katalog ;
  - le semis ne se fait qu'au premier passage : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter. Ce standard est une proposition, sans Wortlaut : à confirmer ;
  - unentziehbar : master.
- Portes, toutes en SECURITY DEFINER avec `search_path ''` ; jamais pour anon ; le point d'entrée est `team_gruppe_ich()` (compte actif Dispo ou MA, pas de Testkonto, sinon 42501) :
  - **anlegen** : le droit ; le créateur devient Verwalter ; les membres doivent être des comptes actifs ;
  - **umbenennen, bild_setzen, mitglieder_setzen** : Verwalter de CE groupe **ET** le droit. Un MA nommé Verwalter ne verwaltet rien. Le dernier Verwalter ne peut pas partir ;
  - **lesen, senden** : membres seulement. Un non-membre ne lit rien, pas même les noms. Les noms passent par team_anzeige_name, jamais une adresse. Un id rejoué ne change rien ; l'id d'un autre est refusé ;
  - **senden mit Lesebestätigung** : Verwalter d'une Unterweisung seulement ;
  - **bestaetigen** : soi-même, une fois ; ni sa propre Nachricht, ni une Nachricht retirée. Les noms des confirmants ne sont visibles que du Verwalter et de l'auteur ;
  - **meine_nachweise** : les EIGENEN confirmations. Elles restent après le départ du groupe : le Nachweis appartient à la personne ;
  - **kandidaten** : nom et id des comptes actifs, pour qui a le droit, ou pour le Verwalter du groupe.
- Helpers internes (konto, mitglied, darf_verwalten, ich) : service_role seul.

## Client
- `src/modules/chat/gruppen.js` contient les règles pures, la voie serveur et un magasin de démo qui suit les mêmes règles (données ERFUNDEN).
- `components/TeamGruppen.jsx` : une bande « Gruppen » au-dessus de la messagerie de l'onglet Team. Puces qui défilent ; nom entier, sans « … » ; type, nombre de membres, « N zu bestätigen ».
  - « Neue Gruppe » n'apparaît qu'avec darf_anlegen et hors Nur-Ansicht.
  - Le fil et « Gruppe verwalten » s'ouvrent dans la fenêtre de la maison (.modal-bg, z 50). Les types sont choisis par boutons radio, pas de select natif.
  - L'image du groupe passe par compressImage(256).
- `GruppenNachweise` (Profil) : livré, **montage en attente du jeton App.jsx** (DEMANDE ghbb, 1 ligne dans MaProfil).
- Gestion des droits : la ligne SCHREIB_BEREICHE de roles.js attend aussi son jeton (ghbb). En attendant, le droit est jugé au serveur par role_permissions, et l'écran suit la réponse du serveur (darf_anlegen, verwalter).
- TeamChat.jsx : 2 lignes (import paresseux et montage), au-dessus de la messagerie, et `nurLesen={!!nurLesen}`, la variable venue avec le 3-css (remarque ur7u). Aucun conflit de source avec le 3-css.
- **App.jsx, roles.js, styles.js : 0 ligne.**

## Bancs
- `src/__tests__/team-gruppen/gruppen-pglite.test.js` (8 cas, pglite, toutes les migrations, comptes ERFUNDEN) : VERT 8/8.
  - Rouge sans la migration (tables et RPC absentes).
  - **Mutant `GRUPPEN_MUTANT=1`** (verwalten sans le droit) : 4 rouges (④ à ⑦).
  - Cas couverts : RLS et classes, catalogue et semis, anon / inactif / Testkonto, création, verwalten, MA-Verwalter, non-membre, Lesebestätigung, Nachweis, retrait, privilèges des fonctions, candidats.
- `src/__tests__/team-gruppen/gruppen-ui.test.jsx` (7 cas) : règles pures, la bande avec et sans le droit et en Nur-Ansicht, le Nachweis, la démo, le montage. Le banc vérifie aussi que le CSS du lot n'ajoute ni z-index, ni fixed/sticky, ni ellipsis.
- Bancs de garde, comparés message par message à bfc4d101c (w4, rechte, droits-fuites, wache1, team-reaktionen, team-t2k : 137 fichiers) :
  - les **mêmes 2 rouges hérités** : wache1 ① (8 tables team_* de lots antérieurs, sans classe) et rollen-inventar ① ;
  - **aucun nouveau** ; mes 4 tables ont leur classe.
- Chaîne : gate-sweep, kontrollen, 13 contrôles EXIT 0 ; build EXIT 0 ; dossier lauf4 227/228, 2268 verts : 1 rouge HÉRITÉ de la prod (wache-sonden-t26-pglite, son beforeAll veut 209950 hors du manifeste de prod, or le train 26 l'y a mis ; même résultat sur la prod seule)
- Voisins : team-gruppen + w4 + team-reaktionen + team-t2k + modules/chat + modules/dispoteam : + team-3css : 159 fichiers, 2431/2431 sur la fusion

## Responsive (vraie app, `npx vite`, ?demo=dispo → Teamleiter → Team ; jamais prod/staging)
- `scripts/css-mobil/team-gruppen-responsive.mjs`, **14 tailles** : 320×568, 568×320, 360×640, 375×667, 667×375, 390×844, 844×390, 414×896, 896×414, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080.
- Trois vues : la bande, le fil Unterweisung et « Gruppe verwalten ».
- Contrôles : quer, hors-écran, coupe, fenêtre dans l'écran, verdeckt (chaque champ et bouton est le premier sous le doigt), cible ≥ 32 px, et **ueber-modal** (rien hors du voile .modal-bg aux coins ni en bas : ni FAB, ni J, ni barre).
- Résultat sur la fusion 52b8e99e5 : **0 rouge**. La sonde team-v39 du 3-css, rejouée sur la même fusion avec la bande des groupes, donne aussi **0 rouge** sur 14 tailles (`team-gruppen-responsive.json`). Pendant la mise au point : 24 → 8 → 0 (liens à 15 px ; `<li>` qui rétrécissaient dans la liste bornée).

droits-fuites : objets touchés = tables team_gruppen, team_gruppen_mitglieder, team_gruppen_nachrichten, team_gruppen_bestaetigungen (RLS sans policy, revoke all) ; RPC team_gruppe_anlegen / _umbenennen / _bild_setzen / _mitglieder_setzen / _lesen / _kandidaten / _senden / _zurueckziehen / _bestaetigen, team_gruppen_meine / _meine_nachweise (authenticated + service_role, jamais anon) ; helpers team_gruppe_konto / _mitglied / _darf_verwalten / _ich (service_role) ; droit schreiben.chat_gruppen (rechte_katalog + role_permissions : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter) ; tabellen_klassen ×4 ; aucune policy, aucune table existante, aucune garde existante modifiée ; bancs-gardes = EXIT 0 (gruppen-pglite 8/8, mutant 4 rouges ; gruppen-ui 7/7 ; w4, rechte, droits-fuites, wache1 = rouges hérités identiques à la prod)

merge-tree contre la prod 52b8e99e5 : propre, 0 conflit (53803f0b2 contient 52b8e99e5)
patch-id source (hors docs et json de sonde) : 9479c067f6fd

Ouvert : le standard du droit (proposition) ; les deux jetons App.jsx et roles.js (ghbb). Photos de profil des membres dans les fils de groupe : non portées (seule l'image du groupe, demande hvdk). Les fils de Baustelle qui gardent le nom du plan : hors de ce paquet.

