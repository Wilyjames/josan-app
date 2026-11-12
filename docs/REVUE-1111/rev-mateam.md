# REVUE 30 — domaine « mateam » (src/modules/maTeamB1 + src/modules/maTeamB2) — 11.11.2026

Branche `a/rev-mateam-1111`, base `claude/coord-trains-27-28-pamhni`. Audit fusionné : `a/mod-mateam-1111` @ 1c82a91eab (dernier fetch : aucun commit plus récent).

## (a) Corrections de la revue
| id | gravité | fichier:ligne | entrée → obtenu → attendu | commit |
|---|---|---|---|---|
| P007-5 | mineur | maTeamB1/chatsZeilen.js:111 | fil d'Abteilung, dernier message du MA → « <son nom>: … » → « Du: … » | b724493602 |
| P007-4 | mineur | maTeamB1/DispoFaden.jsx:52, dispoFaden.js (constante) | hors ligne, envoi à la Dispo → « … sieht es sofort » → « Gespeichert ({thema}) — wird gesendet, sobald wieder Netz da ist » (TRANCHÉ, délégation du 10.11) | bb74c56dc2 |
| P007-2 | MAJEUR | maTeamB2/team-b2.css (fin) | mot de 200 car. → bulle 1660 px, début hors écran → coupé dans la bulle (fil, Dispo, Sakra, groupes, Alle) | 4ce1c4d2aa |
| P007-3 | MAJEUR | maTeamB2/team-b2.css (fin) | fil ouvert, « Kein Netz » → « Senden » à 883 px sous la barre (784) → au-dessus ; sans dépendre de `--off-leiste-h` | 4ce1c4d2aa |
| P007-1 | MAJEUR | maTeamB1/teamZurueckGeste.js (neuf), TeamMaB1.jsx:50,97 | fil ouvert, Retour → /ma/plan, fil perdu → liste Chats, /ma/chat ; ‹ puis Retour → onglet d'avant ; changement d'onglet → aucun back() parasite | efa5f89144 |
| L1 | lint | maTeamB1/chatsZeilen.js:16,109 | 3 erreurs eslint (variables mortes) → 0 | a5c7162c37 |
| P005-03 | MAJEUR | maTeamB1/useTeamMaGesendet.js, useTeamFuerDich.js, TeamMaB1.jsx:90-91 | Vorschuss / Tauschanfrage envoyés → absents de Gesendet → présents (même lecture que Für dich, rien en Nur-Ansicht) | d39890a8ad |
| F24 | MAJEUR | maTeamB1/TeamFuerDich.jsx, useTeamFuerDich.js | Anforderung « erinnerung » → aucun geste, finit « überfällig » → « Gesehen » (team_anforderung_antworten(id, {}), 260100), une seule réponse au double tap (TRANCHÉ) | 1aa6bfea26 |
| R1 | vitesse | maTeamB1/useTeamMaChats.js:63-76, TeamMaB1.jsx:87 | ouverture de Team → team_fuer_dich_lesen ×2 → ×1 | 85b004aa47 |
| R2 | mineur | maTeamB1/heldImmer.js (heldFuss, heldMitFuerDich), TeamChats.jsx:93 | chargement / hors ligne → carte verte « Keine offenen Punkte » → « Offene Punkte werden geladen … » / « nicht geladen » | 85b004aa47 |
| X3 | MAJEUR | maTeamB1/useTeamMaChats.js:69,85, heldImmer.js (laufendeSchicht, schichtZeit) | Schicht 22:00-06:00, arrivée à 00:05 → « Check-in nur am Tag der Schicht » / carte sans la Schicht → la Schicht de nuit est sur la carte, « Ich bin da » passe (TRANCHÉ ; fusion de a/corr-antraege-1111 @189766bac2 = 68d4bda93e) | c171c74333 |
| N1 | info (reste de l'audit) | maTeamB1/TeamMaB1.jsx:59-64 → teamBreit.js | chaque rendu → nouveau matchMedia et réabonnement → un par montage | f17eecf078 |
| R3 | mineur (introduit par mod-mateam 5) | maTeamB2/useMaGruppe.js | serveur rend `null` (plus membre, archivé) → « Gruppe wird geladen … » pour toujours → « Die Gruppe konnte nicht geladen werden. » + Zurück | e329befeda |

## (b) Verdict sur les commits de l'audit
- 824336251f mod-mateam 1 (gras « *5*3 », marque coupée à la ligne) : BON.
- c3ba6af42a mod-mateam 2 (Für dich : chargement / échec dits) : BON.
- 0dcf7a210e mod-mateam 3 (« Gestern » au changement d'heure ; verdict OK/Löschen hors updater) : BON.
- c434fa0a59 mod-mateam 4 (carte verte = chiffre de Für dich) : BON sur le fond ; COMPLÉTÉ 85b004aa47 (la lecture propre de la carte devenait une 2e requête ; quand Für dich n'est pas lu, la carte dit qu'elle ne sait pas — le cas « garde sa propre lecture » du banc held-zahl-wie-fuer-dich réécrit aussi strict).
- 1c82a91eab mod-mateam 5 (groupe qui charge, mot en lecture seule, Gesendet vide) : CORRIGÉ e329befeda (une lecture `null` restait « wird geladen » sans fin).
Aucun banc assoupli, aucun droit touché, aucun fichier à invariant touché par l'audit.

## (c) Hors périmètre (décrit, non corrigé)
1. `scripts/v10/ma-groessen.mjs:55` : `document.querySelector(".maapp .tabbar")` ne trouve plus la barre (`.mx-tabbar`) → `tabbarSichtbar:false` sur les 105 mesures, code 1 quel que soit l'écran. Correction : `".maapp .tabbar, .maapp .mx-tabbar"` à la l.55 et `.closest(".tabbar, .mx-tabbar")` à la l.56. Les vraies mesures de Team sont propres (ueber 0, raus 0, verdeckt 0) ; seul « Stunden » a `fixiertRaus:1` (domaine Stunden).
2. `scripts/v10/komm-team-groessen.mjs` (côté Dispo) : « showroom/msgs ✗ 0 cartes · onglets 0 » à 320 et 360 — l'écran Dispo n'est pas touché par cette branche (mes règles visent `.maapp`) ; à vérifier par dispoteam (sonde probablement périmée, comme 1).
3. `src/styles/ma-app.js:1615` est FABRIQUÉ (`scripts/maquette/palette-zu-modul.cjs`) : la règle `overflow-wrap:break-word` reste ; la surcharge vit dans `maTeamB2/team-b2.css` (team-b1.css est à sa borne de 79 règles). Si la palette est régénérée : y porter `overflow-wrap:anywhere` et la liste `.mx-team-gruppe,.mx-team-alle`.
4. P007-4 jumeau : `src/legacy/App.jsx:21419` (ancien MaChat) dit encore « … sieht es sofort » hors ligne (lot C). La constante est dans `maTeamB1/dispoFaden.js` (`GESPEICHERT_OFFLINE`) pour ne pas écrire dans `schale/` ; si navigation la veut dans `schale/mitteilung-themen.js` avec ses six langues, la déplacer.
5. P007-3 : la proposition `--off-leiste-h` (OfflineLeiste.jsx) n'est plus nécessaire pour Team ; si la revue components/pwa la publie quand même, aucun conflit.
6. Reste N2 de l'audit : chatsZeilen corrigé (a5c7162c37) ; `TeamVollbild.jsx:41` (react-refresh) NON déplacé — le banc team-vollbild ④ épingle le hook dans ce fichier, et la règle ne concerne que le rechargement à chaud en développement (aucun effet utilisateur). Décision : laisser, ou sortir le hook ET réécrire ④.
7. F16 (lot M) : `TeamMaB1.jsx:159` dépendance morte `[onMitteilungen]` → `[]`, prop inutilisée retirée de la signature (seul `__vorschau__/VTeamMaB1.jsx` la passait encore, ignorée) — CORRIGÉE, eslint 0 problème sur TeamMaB1.jsx.
8. Lint déjà rouge dans le périmètre, fichiers non touchés : `__dirname` dans 9 bancs maTeamB1 (config eslint sans globals node pour les bancs ; ils passent sous vitest) et `TeamVollbild.jsx:41` (react-refresh/only-export-components). Aucun effet sur l'app.

## (d) Bancs
Après X3 et N1 : périmètre + lecteurs → 89 fichiers, 385 cas, code 0.
`npx vitest run src/modules/maTeamB1 src/modules/maTeamB2 src/__tests__/mod-mateam-1111 src/__tests__/rev-mateam-1111` + les 8 bancs hors dossier qui lisent maTeamB1/B2 → 87 fichiers, 380 cas, code 0. Transverses (nur-deutsch, sim5-x16, design.klassen-profil-mx, hygiene-base, w2/m02) → 9 fichiers, 59 cas, code 0. Navigateur : parcours 007 repris (8 cas) vert ; parcours 005 P005-03 repris vert. `npm run build` → 0, 133 assets. eslint sur les fichiers touchés : 0 erreur.

## Décisions tranchées par le coordinateur (ordre de le propriétaire, 11.11 00:25Z)
- **D1** (simple membre d'un groupe Projekt/Allgemein peut-il écrire ?) : **INCHANGÉ**. Aujourd'hui l'app ne le laisse pas écrire (`maGruppeAnsicht.js:17`, Verwalter seul) ; l'autoriser ÉLARGIRAIT un droit, ce que la règle interdit sans mission. Rien ne change en prod, donc pas d'interrupteur.
- **D2** (message d'il y a exactement 7 jours) : **TRANCHÉ** selon ma recommandation — la date (« 02.11. ») dès 7 jours, le nom du jour de 2 à 6 jours, comme les fils B2 (`tagPille`). Bancs `team-chats-zeilen` et `team-mitteilungen-archiv` réécrits aussi stricts (ils épinglaient « Montag », B1-r5 / team.png).
- **N2 `TeamVollbild.jsx:41`** : **REFUSÉE** — règle de rechargement à chaud en développement, sans effet utilisateur ; le banc team-vollbild ④ exige le hook dans ce fichier.
- **Textes allemands nouveaux** : gardés.
