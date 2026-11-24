# T10 · Relecture indépendante de la Stufe A du Tagesbericht

Bases lues : `20d67e1975` (worktree `/home/user/tb-wt`), puis rejouée sur `c3dcefb808` (worktree détaché `/home/user/tb-wt-c3`, tête « TB INTÉGRATION »). Lecture seule, aucune pose, aucune base jointe ; je n'ai pas lu d'avis de M8.ctrl.
Gravités : **bloquant** (empêche l'usage ou casse une règle), **à corriger** (avant la mise en service), **nit** (détail).
Lignes : fichiers du worktree (la migration `20261124210000` et le client hors `TagEditor`/`StammEditor` sont identiques sur les deux têtes).

## 0. Bancs

- `20d67e1975` : `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht` → **10 fichiers, 259 tests verts, EXIT=0** (log : `scratchpad/t10/vitest.log`).
- `c3dcefb808` : voir §4.

## 1. Constats bloquants

**B1 — Archiver une fonction bloque TOUTE saisie de la personne qui la tient.**
- `supabase/migrations/20261124210000_tagesbericht_basis.sql:352-355` (`v_funk` : affectations non archivées, **sans** filtre sur `tagesbericht_funktionen.archiviert_am`), `:361-362` et `:373` (la fonction et ses tâches partent dans `funktionen`/`themen`, sans indicateur d'archivage) ; mais `tagesbericht_themen_am` (`:283`) **exclut** les fonctions archivées.
- Client : `components/TagEditor.jsx:63-72` (`pTagAus`) envoie **toutes** les tâches affichées, même vides ; le serveur juge chaque entrée (`:489-491`) **avant** d'écrire quoi que ce soit, et une seule 42501 annule tout l'appel.
- `components/StammEditor.jsx:178` : le bouton « Archivieren » d'une fonction n'envoie que `funktionOp({ archiviert: true })`. Les affectations et les tâches de la fonction restent ouvertes.
- Scénario : la GF archive « Abrechnung ». Person A en est titulaire (affectation ouverte). Le jour suivant, la tâche « Rechnungen » s'affiche encore. Person A tape une ligne dans **une autre** fonction, puis l'enregistrement automatique part et renvoie **42501** « Diese Aufgabe gehört an diesem Tag nicht zu deinen Funktionen ». Tous les jours sans entrée sur ces tâches deviennent impossibles à enregistrer, jusqu'à ce que la GF ferme les affectations à la main.
- À trancher : soit `lesen` filtre `f.archiviert_am is null` comme `themen_am`, soit l'archivage d'une fonction clôt ses affectations et ses tâches dans le même bloc d'ops (`stammOps.js`), soit le client n'envoie que les entrées touchées. Les deux premiers ensemble sont le plus sûr.

**B2 — Après un 40001, l'écran peut rester bloqué sans issue, ou effacer en silence le texte tapé.**
Fichiers : `hooks.js:285` (20d67) / `:73` (c3), `components/TagEditor.jsx:190-206` (effet de relecture) et `:233-237` (`neuLaden`).
- **Cas a, perte silencieuse.** Un 40001 lance tout de suite `tagesberichtNeuLaden()` (`hooks.js`). La relecture amène une version neuve. L'effet de `TagEditor.jsx:199` ne s'arrête pas, puisque `z.konflikt` est vrai, et `:200-202` remplace le brouillon par la version du serveur. Le texte que la personne venait de taper sur ce jour disparaît sans copie, quelques dizaines de ms après le message « Ein anderes Gerät war schneller ». L'en-tête du fichier promet pourtant l'inverse : « plus aucun envoi… tant que le jour n'est pas relu », sans effacement.
- **Cas b, blocage.** Pendant que la personne tape (`z.dirty`), une relecture amène la version d'un autre appareil. `:199` sort sans toucher `z.version` mais pose `z.serverVersion` (`:198`). L'envoi suivant reçoit 40001, la relecture rend la **même** version, et l'effet (`[datum, serverVersion]`) ne rejoue pas. L'écran reste en « konflikt ». « Neu laden » relit la même version et ne débloque rien. Le bouton Speichern reste désactivé (`:350`). Seul un changement de jour en sort. (La démo `?tb_fehler=40001` rend 40001 à chaque écriture sans changer la version : elle reproduit ce figement par construction, mais elle ne prouve pas le cas réel, qui est déduit du code.)
- Gravité : bloquant pour la promesse « jamais écrasé, jamais perdu » à deux appareils. Correction attendue : garder le brouillon local, ou le proposer, et faire « Neu laden » adopter la version lue même quand elle n'a pas bougé.

## 2. À corriger

1. **En-tête au gabarit de la maison : rien sans le patch A10.** Sur `20d67e1975` : `gemeinsam/enteteModell.js:25` (`ENTETE_ALLE_VIEWS`) et `:17` (`ENTETE_MODELL_VIEWS`) ignorent `tagesbericht`/`tagesberichte_team`, donc `enteteVueAn` est toujours faux. Résultat : repli permanent, avec `tb-kopf` + h2, la rangée d'onglets propre et 209 à 269 px avant le contenu (mesuré, VERDICT 20d67e1975). Sur `c3dcefb808`, la ligne vit dans `docs/tagesbericht/A10-APP-PATCH.md` (enteteModell.js:17), **non posée** : sans le jeton App.jsx, le module n'a ni menu ni vue (`grep tagesbericht src/legacy/App.jsx` = 0). Une fois posée dans la copie jetable, la bande porte les onglets (VERDICT stufe-a). Dépendance : la clé `ui:entete_modell_1123` doit être AN.
2. **Lesen (GF) empile deux navigations de période et deux en-têtes.** `components/TagesberichteTeam.jsx:161-174` garde la barre Jahr/Monat/KW + ‹ › de l'équipe sur l'onglet Lesen. `PersonLeser.jsx:45-52` monte `MeinTagesbericht` avec `bandMelden={false}`, qui rend **son** `tb-kopf` (nom en h2, « Nur lesen » une deuxième fois), ses onglets et sa `PeriodenNavi` (`MeinTagesbericht.jsx:199-219`). La barre de l'équipe n'a aucun effet sur le rapport lu. Scénario : la GF clique « › » en haut et rien ne change. Mesuré : 2 h2, 2 rangées de flèches.
3. **Le serveur permet de réécrire l'histoire par upsert.** `…basis.sql:718-720` (thema), `:735-737` (zuordnung), `:704-706` (funktion) : `on conflict do update` remplace `titel`, `funktion_id`, `profil_id` et `gueltig_ab` d'une ligne existante. Les jours passés changent alors de titre ou de titulaire. Le client clôt puis ouvre (`stammOps.js:8-16, 149-160`), mais rien ne l'impose au serveur (un appel direct de la GF suffit). Défense en profondeur : refuser au serveur un changement de `funktion_id`/`profil_id` sur une ligne qui a déjà servi.
4. **Plusieurs « haupt » simultanés possibles.** `…basis.sql:721-737` ne contrôle aucun chevauchement. Le concept dit « une fonction a un titulaire ». Seul le client refuse (`stammOps.js:193`, et seulement dans `funktionUebergeben`). Scénario : deux affectations haupt ouvertes la même semaine, et `vertretung_aktiv` (`:381-390`) compte alors l'absence de l'un ou de l'autre.
5. **Styles en ligne (4).** `components/MonatsMatrix.jsx:69`, `components/TeamCockpit.jsx:189`, `components/StatusSpiegel.jsx:64` : `style={{ overflowX: "auto", maxWidth: "100%" }}`, à reprendre dans `tb-matrix`/`tb-spiegel`. A9 dit pourtant faire « défiler dans leur cadre ». `StatusSpiegel.jsx:39` : `width:%` calculée (tolérable comme donnée, sinon `--anteil` en variable CSS). Inchangé sur c3. Pas de hex dans le module.
6. **Bancs serveur muets sur des bornes annoncées.** `tagesbericht-basis-pglite.test.js` ne teste ni `search_path ''` (pg_proc.proconfig), ni 0/501 ops (`:688`), ni la course de deux jours neufs (`:521-524`). Lu au code : les 9 fonctions SECURITY DEFINER **et** les 2 autres ont toutes `set search_path = ''` (11/11), et les bornes sont bien là. Il manque seulement les épingles.
7. **Import (c3, `20261124220000_tagesbericht_import.sql`).** Les textes ne sont pas contrôlés en type (`:88-92` : un nombre JSON passe pour un texte, contrairement à `tag_schreiben:474`). Une course entre le test d'existence (`:152-157`) et l'insertion (`:171`) remonte un 23505 brut, ni 40001 ni allemand. Le reste est conforme : `search_path ''`, `tagesbericht_konto()='leitung'`, 1–400 jours, jamais d'UPDATE ni de DELETE, l'inverse retire la fonction et garde la colonne `quelle`.

## 3. Nits

- `…basis.sql:349` / `:595` : `p_bis - p_von > 400` laisse passer 401 jours inclusifs (le banc `:181` teste -401). Le libellé dit « höchstens 400 Tage ».
- `…basis.sql:227-228` : `tagesbericht_an()` est exécutable par tout `authenticated` (Mitarbeiter compris). Il révèle seulement l'état de la clé.
- `…basis.sql:260` : `coalesce(p.aktiv, true)`, un profil à `aktiv` NULL compte comme actif. C'est le même choix que `rollen_von`.
- `…basis.sql:533-534` : le premier statut posé sur un jour déjà créé ajoute une correction `vorher: null`. Ça fait du bruit dans `korrekturen`, et `korrekturen` n'est relu par aucune RPC : la GF ne voit pas l'historique annoncé.
- `…basis.sql:709-710, 723-724` : `'infinity'` est accepté comme date de validité (cast `::date`). Le client ferait alors NaN.
- `…basis.sql:243` / `rollen_von` (C14 AUS) : `sonder.vollzugriff` se juge sur l'UNION des profils du compte, pas sur le profil actif. C'est le comportement de la maison, mais un compte bureau avec un second profil GF lit tout depuis n'importe quel profil.
- `schalter.js:41` : un compte sans `role` (null) passe `istHauptprofil`. Une leitung `role ≠ disposition` (le cas `ada` du banc) n'a pas « Mein Tagesbericht », alors que le serveur la laisserait écrire.
- `MeinTagesbericht.jsx:159` : les fonctions de l'en-tête suivent `heute`, pas le jour affiché. Sur un jour passé d'avant une passation, l'en-tête dit la fonction d'aujourd'hui.
- `TagesberichteTeam.jsx:140` : la bande d'équipe annonce `zentrale.id: "tagesbericht"`, le même id que la vue personnelle.
- `TagEditor.jsx` (c3) : `JosanWahl` remplace le `<select>`, mais la classe `tb-feld-text` a été retirée du statut (diff c3, ligne 278 d'avant). C'est voulu (jw-*), sans effet mesuré.

## 4. Vérifié conforme

- **SECURITY DEFINER + `search_path ''`** : 9/9 SD (`tagesbericht_an, konto, themen_am, tag_json, lesen, tag_schreiben, team, stamm_lesen, stamm_schreiben`). `heute` et `zeit` (non SD) ont aussi `''`.
- **Refus 42501** : clé absente, `konto:255-257` ; pas d'uid, `:258` ; profil absent ou inactif, `:259-262` ; Mitarbeiter, car `rollen_von` rend `['mitarbeiter']` (c14 `:107`), donc ni vollzugriff ni `disposition` (`:264-266`). Ordre : `sonder.vollzugriff` **avant** `role` (`:263` puis `:264`).
- **RLS** : activée sur les 8 tables, 0 policy, `revoke all … from public, anon, authenticated` (`:192-199`). Fonctions internes révoquées pour `authenticated` (`:237, 270, 290, 308, 329`).
- **Aucun DELETE** dans la migration (archivage). **Aucun droit neuf ni retiré** (`role_permissions` jamais écrit ; banc ⑪). **Aucune paie** : aucune table Lohn/Urlaub/Abwesenheit/Zeitbefund lue ; client : aucun import `lohn/abwesenheit/zeitbefund` (relevé des imports du module).
- **Saisie** : casts protégés (`:464-468` ; bloc d'exceptions `:783-787` → 22023 « Änderung Nr. n ») ; TEXT_MAX 4000 (`:477-479`, table `:155-157`) ; 60 tâches ; 1–500 ops (`:688`) ; date ≤ aujourd'hui de Berlin (`:432`) ; aucune concaténation SQL dynamique hors `format('%I')` sur une liste fixe (`:195-197`). Pas d'injection.
- **40001** : version dépassée (`:526-528`), jour neuf avec version (`:513-515`), deux jours neufs simultanés (`:521-524`). **Rejeu identique** rendu tel quel (`:500-510`), avant le contrôle de version. **nachgetragen** : pose unique, > 7 jours, seulement quand le jour devient saisi (`:566-575`).
- **Inverse** `supabase/rollback/20261124210000_tagesbericht_basis_inverse.sql` : 11 `drop function`, les tables restent ; banc ⑫ aller → retour → re-aller.
- **Client** : clé AUS, `tagesberichtMenue`/`tagesberichtNav` rendent le MÊME objet (`schalter.js:52, 69`). Vérifié aussi en page par le banc visuel (« AUS → mêmes objets : OK »). « Mein Tagesbericht » seulement au profil principal (`schalter.js:38-45`). Vue équipe seulement pour `istLeitung`, qui vaut `istAdmin(drole)` dans le patch A10. Le serveur refuse de toute façon (`team`/`stamm_*` → 42501 hors leitung). Le remplaçant ne voit jamais « krank » : `vertretung_aktiv` ne porte que `{funktion_id, datum}` (`:381`, démo `demo.js:245`) et lire le rapport du titulaire → 42501 (`:346-348`). Pas de hex. Les 5 RPC appelées (`repository.js`) existent dans la migration. L'RPC `tagesbericht_import` (c3) n'est appelée que par le script hors app `scripts/tagesbericht/classeur-ops.mjs`.

## 5. Ce qui a changé entre `20d67e1975` et `c3dcefb808`

`git diff --stat` : 18 fichiers, +2361/−15.
- **Pas touchés** : la migration de base, son inverse, `repository.js`, `hooks.js`, `logic.js`, `schalter.js`, `MeinTagesbericht.jsx`, `TagesberichteTeam.jsx`, `PersonLeser.jsx`. **B1, B2 et les points 2 à 6 restent ouverts sur c3.**
- **A9** `src/styles/tagesbericht.js` (+338), concaténé par `src/styles/qualitaet.js:178` (une ligne remplacée). Le banc visuel passe de « aucun style » à un rendu de la maison : voir `css/stufe-a/VERDICT.md`.
- **A10** : `index.js` (réexports), `docs/tagesbericht/A10-APP-PATCH.md` (4 lignes d'App.jsx + 1 d'enteteModell.js, **non posées** faute de jeton), banc `app-kopplung.test.js`, fiche `docs/schalter/tagesbericht-modul.md`, `ETAT-CIBLE.json`. Le patch a été appliqué tel quel dans la copie jetable `/home/user/tb-wt-c3-jetable` (5 « avant » vérifiés mot pour mot, jamais commitée). Le forçage `?tagesbericht=an` ne vit que sous `import.meta.env.DEV`.
- **Lot 4 import** : `20261124220000_tagesbericht_import.sql` + inverse + `classeur-ops.mjs` + 2 bancs (voir §2.7).
- `TagEditor.jsx` / `StammEditor.jsx` : `<select>` → `JosanWahl` (Wortlaut 459).
- Bancs c3 du module : `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht` sur `/home/user/tb-wt-c3` → **14 fichiers, 324 tests verts, EXIT=0** (`scratchpad/t10/vitest-c3.log`). Les 501 annoncés par M8.ctrl couvrent plus large ; je n'ai rejoué que le module.

## 6. Nouveaux constats sur `c3dcefb808` (banc visuel, copie jetable + patch A10, `css/stufe-a/VERDICT.md`)

**B3 (bloquant visuel) — Monat : la feuille A9 et le balisage A5 ne parlent pas de la même structure.**
- `src/styles/tagesbericht.js:143-144` fait de `.tb-monat:not(table)` une grille de 7 ou 8 colonnes dont les enfants directs seraient `tb-monat-kopf`/`tb-kw-seite`/`tb-monat-tag` (commentaire `:24-25`). Or `components/MonatKalender.jsx:210-235` rend `div.tb-monat > table + ul.tb-legende`. La table entière tombe dans **une** colonne de la grille, et la légende dans la suivante.
- Mesures : cases du mois **15,7 à 27 px de large** à 360 et à 390 px, 19 à 30 px à 1500 px, pour une cible A9 d'environ 38 × 44. Hauteur 56 px. Contraste mesuré 1:1 sur un numéro de jour. 44 cibles sur 55 sous 44 px. Captures `mein-monat_360_*`, `_390_*`, `_1500_*` : la colonne KW (`tb-kw-seite` + bouton `KwFortschritt`) chevauche le dimanche, la légende (« erfasst », « Urlaub », « Krank ») s'écrit **dans** la grille, des jours sans cadre.
- La seule correction utile : un même schéma de structure. Soit A9 vise `table.tb-monat` / `.tb-monat > table`, soit A5 rend la grille de `div` que la feuille attend.

**B4 (bloquant visuel) — Jahr : même divergence.** A9 (`tagesbericht.js:134-140`) lit `tb-jahr-monat` comme la carte d'UN mois, avec ses jours en `tb-jahr-zelle` sur 7 colonnes. A5 (`components/JahrAnsicht.jsx:49-60`) l'emploie pour la `<ul>` des 12 mois, et `tb-jahr-zelle` pour le bouton d'un mois. Résultat (captures `mein-jahr_*`) : une liste à puces, une colonne de cartes de largeurs inégales, « 0 % » coupé par le bas de la case (`aspect-ratio:1`). Contraste mesuré 1,08:1 sur un nom de mois en sombre.

**À corriger (visuel)**
- Point 2 confirmé à l'image (`mein-nurlesen_390_hell.png`) : sur Lesen, la barre de période d'équipe (Jahr/Monat/KW, ‹ ›, Heute) se pose au-dessus du lecteur, qui a la sienne. Le nom apparaît deux fois, « Nur lesen » deux fois, et une deuxième rangée d'onglets Jahr/Monat/KW/Tag s'affiche.
- `TagesberichteTeam.jsx:162-173` à 390 px : les boutons de période prennent toute la largeur (Jahr | Monat, puis KW seul, ‹ renvoyé à la ligne). 160 px avant le contenu (`team-*_390`).
- KW : `tb-kw-tag` (components/KwLeiste.jsx) fait 39 à 41 px de large à 390 et à 1500 (8 cibles sur 14 sous 44).
- La bande du Ressort (coque, pas le module) : pastilles hautes de 34 px à 1500, et pastilles « KW »/« Tag » de 42 à 43 px de large à 390. Le libellé « Tagesberichte · Team » est rogné à gauche à 390 px : la bande défile, mais le titre du Ressort est coupé dans la capture.
- Contraste à revérifier sur les PNG : `tb-matrix-zelle` « 13 » à 1,08:1 en sombre (`team-cockpit_*_dunkel`). À l'œil, le chiffre est lisible sur la case de chaleur, donc c'est probablement un fond en `color-mix`/dégradé que le calcul ne voit pas.
- Rien à signaler : débord à 360 et 390 px (OK partout), en-tête porté par la bande quand `ui:entete_modell_1123` est AN (OK sur les 62 captures, mainbar 57 à 61 px), libellés allemands non coupés dans le module, console sans erreur (hors bruit websocket du banc).
