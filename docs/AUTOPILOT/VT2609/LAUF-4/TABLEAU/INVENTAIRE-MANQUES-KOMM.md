# INVENTAIRE DES MANQUES — Kommunikation › Team (Dispo) + migrations à poser en prod

Fenêtre INVENTAIRE-KOMM (LAUF 4), 08.11.2026. Ordre de Wilfrid : « Fais un inventaire de tout ce qui manque. »
Lecture seule : aucun fichier de code touché.

## Base mesurée
- Assemblage LOCAL jetable (jamais poussé) :
  - coord/hotfix-accueil fcb152fd5a (staging serveur KOMM 260500–260970) ;
  - claude/komm-design a9d52981cd, la tête 5 de KOMM-7. Un seul conflit, dans un document : LIENS-LAUF-4.json, pris côté KOMM ;
  - coord/team-dispo-server-k7 05354761be : déjà contenu (« Already up to date »).
- Après git fetch, aucune tête plus récente que celles du brief.
- Palette : origin/coord/uebergabe c477be8a98, maquettes/palette-team (9 dk, 7 ph), et le prototype maquettes/kommunikation/p/team-app.html.
- App : dev local vite, `?dev=dispo&welt=komm`. Jamais staging ni prod.

## Ce qui a été lancé (sur l'assemblage)
| Banc | Résultat |
|---|---|
| `team-palette-porte.mjs` | **MESURE BRUTE pixel par pixel** (seuil 24, sans bandes ni tolérance) : voir le tableau ci-dessous. Les chiffres « 16/16 sous le seuil » de KOMM-7 sont ceux du juge à bandes 120 + tol 3 (ecart-bandes), pas ce brut. |
| `team-taps.mjs` | **VERT, 0 défaut**, 13 tailles : 320×568 → 1920×1080, portrait et paysage. |
| `team-breiten.mjs` | 768 / 1024 / 390 / 1440, clair + sombre : captures pour l'œil (pas de seuil), voir § Sombre. |
| `vite build` + recherche dans dist | **0 marque** du monde komm (Sperrzeiten BS-033, Glatteis, komm-r*, komm-p-*, kommWelt, TeamAppRoh, MA-13, BS-014…). Propre. |

Mesure brute (pixels qui diffèrent de plus de 24 niveaux), assemblage local :

| Vue | Brut | Seuil | | Vue | Brut | Seuil |
|---|---|---|---|---|---|---|
| dk-chats | 7,37 | 6 | | ph-chats | 19,53 | 11 |
| dk-mitteilungen | 6,72 | 6 | | ph-chat-offen | 26,95 | 11 |
| dk-postfach | 8,04 | 6 | | ph-mitteilungen | 10,89 | 11 |
| dk-aufgaben | 4,90 | 6 | | ph-postfach | 16,09 | 11 |
| dk-antraege | 9,20 | 6 | | ph-aufgaben | 6,26 | 11 |
| dk-anforderungen | 6,26 | 6 | | ph-antraege | 17,55 | 11 |
| dk-einstellungen | 4,45 | 6 | | ph-anforderungen | 19,84 | 11 |
| dk-profil | 5,71 | 6 | | | | |
| dk-cockpit | 9,55 | 6 | | | | |

Au téléphone, l'écart brut vient surtout de décalages verticaux en cascade : bandeau Push plus haut de ≈ 45 px, texte des règles des Anträge plus grand, rail plus gros. Les écarts de contenu sont listés plus bas.
Triptyques (image | app | différences) : `RAPPORTS/INVENTAIRE-KOMM/porte-*.jpg`. Zooms côte à côte : `zoom-*.jpg`.

---

## TABLEAU DES MANQUES (trié par gravité)

Gravité :
- **B** = bloquant : fonction absente ou morte, donnée fausse ou absente en réel, prod non posée ;
- **E** = beauté : écart visible contre l'image ;
- **D** = dette.

Propriétaire probable :
- K7 = KOMM-7, client ;
- SB = serveur B ;
- A = pose ou décision de A ;
- C = relecture.

### B — bloquants (16)
| # | Rubrique | Manque | Preuve | Propriétaire |
|---|---|---|---|---|
| B1 | Tout Team (réel) | **Serveur KOMM pas en prod.** Les migrations 260500, 260600, 260700, 260800, 260900, 260950, 260960 et 260970 sont absentes de prod. En prod, le client se tait (repli `leise`) : pas de carte Erinnerung/Frage/Aufgabe dans Ganzes Team, pas d'Alle typé (Erinnerung, Dringend), pas de réactions sur Alle, ni rôle de l'auteur, ni coches de lecture, ni non-lus ni auteur des groupes, ni statut Info, ni « erledigt » de groupe. | manifest-abweichungen.json `ausstehend` ; kommServer.js:26-37 | A (pose) |
| B2 | Tout Team (réel) | **Client KOMM pas en prod ni sur hotfix** : claude/komm-design n'est pas fusionnée dans coord/hotfix-accueil. Ordre : 260700 avant le client (sinon ✅ refusé par la CHECK à 6). | git merge-base ; C.aud-droits 6qqr | A (train) |
| B3 | Staging | La file de staging d'A (etat/A.md) nomme 260500, 600, 950, 700 et 970, **mais pas 260800 (rôle), 260900 (leser) ni 260960 (statut)**. Le brief dit « 260500–260970 en staging ». À vérifier : sinon le rôle de l'auteur, les coches de lecture et Info restent vides en staging. | etat/A.md § File de staging | A |
| B4 | Postfach | **Bouton « ⋮ Aktionen » absent** (en-tête MA-13). Dans la palette, il ouvre : Check-in-Protokoll + « Check-in korrigieren », « ☎ Abwesenheit erfassen », « 📨 Dokument anfordern », « ＋ Schulung ». **Aucune RPC** de correction de check-in, de saisie d'absence par le bureau ni de Schulung dans supabase/migrations. | dk/ph-postfach (zoom-dk-postfach.jpg) ; team-app.html:2000-2045 | K7 + SB |
| B5 | Einstellungen | « Markierte Nachrichten » est **mort** (`disabled`, « Bald verfügbar »). Pas de table ni de RPC de messages marqués. | KommRubriken.jsx:153 | K7 + SB |
| B6 | Chat ouvert (dk+ph) | 🔍 « Suchen » de l'en-tête du fil : **mort**, aucun onClick. | KommTeam.jsx:147 | K7 |
| B7 | Chat ouvert (dk+ph) | ⋮ « Menü » de l'en-tête du fil : **mort**, aucun onClick. La palette y met Stumm, Archiv, Gruppe… | KommTeam.jsx:148 ; team-app.html `headMenu` | K7 |
| B8 | Chats | ⋮ « Menü » de la liste : **mort**, aucun onClick. Palette : `leftMenu`, dont « Alle gelesen ». | KommTeam.jsx:661 | K7 |
| B9 | Chats | Chevron « Chat-Menü » de chaque ligne : un `span role=button` **sans action**. Palette : `chatMenu`, avec Anheften, Stumm, Archivieren, Als ungelesen. | KommTeam.jsx:636 | K7 |
| B10 | Chats (dk+ph) | **Pastilles rouges (Dringend non lu) absentes.** `urg` est écrit à `false` pour Alle, Ganzes Team, les groupes Team et les Baustellen. L'image a du rouge sur Alle Mitarbeiter et Einsatzleitung. Pour Alle : calculable côté client depuis `dringend` de team_alle_lesen (260600). Pour les groupes Team : **team_gruppen_meine ne rend pas de « dringend non lu »**, donc il faut le serveur. | kommAnsicht.js:111,123,147,157 ; zoom-dk-chats.jpg | K7 (Alle) + SB (groupes) |
| B11 | Ganzes Team (dk) | **« Als erledigt markieren » absent** sous la carte Erinnerung, à toutes les vues dk et dans le cockpit. Cause : le seed du monde komm n'a pas `erledigt:false`, donc `gruppeErledigbar` est faux. Le seed ment contre l'image ; en réel, ça dépend de la pose de 260970. | kommWelt.js:90 ; kommServer.js:84 ; zoom-fil.jpg | K7 |
| B12 | Fils Dispo | **Umfrage non câblée dans Team** : aucune lecture ni vote de dispo_chat_umfrage_* (240400) dans kommServer et KommTeam. Les Mitteilungen montrent pourtant « Umfrage: Wann passt die Baubesprechung? ». | grep umfrage KommTeam.jsx = 0 | K7 |
| B13 | Compositeur | « Frage » n'envoie que Ja/Nein (FRAGE_STANDARD). Les 2 à 4 réponses libres permises par 260500 ne se saisissent pas. | dispoteam/logic.js:59 ; KommTeam.jsx:579 | K7 |
| B14 | Einstellungen | Chat-Hintergrund **non gardé** : `useState("")` est perdu au rechargement. Aucun fond choisi au départ, alors que l'image coche le 1er. | KommTeam.jsx:381 ; zoom-pe.jpg | K7 |
| B15 | Charte | Verdict C.rel-cets rro8 sur la tête 4 : **REJETÉ** (MAJEUR-1). kommRahmen.css est hors du banc klassen (7 classes). `.qreact` n'est défini nulle part. `team.js:282 font-size:64px` sans jeton. La tête 5 n'est pas encore jugée (DEMANDE 10:11). `.qreact` est toujours sans définition dans l'assemblage. | bus rro8 ; team.js:282 | K7 (C juge) |
| B16 | Prod (hors KOMM) | 13 autres migrations en attente de prod : voir § Migrations. | manifest | A |

### E — beauté, écarts visibles contre l'image (20)
| # | Rubrique | Écart | Preuve | Propriétaire |
|---|---|---|---|---|
| E1 | Postfach | Le sélecteur « Angemeldet als » est un `<select>` avec chevron dans l'image ; dans l'app, une pastille sans chevron. **À décider (A)** : en réel, le rôle ne se change pas ici. | zoom-dk-postfach.jpg | K7 / A |
| E2 | Postfach | Texte : il manque « Die Glocke läutet nur bei der zuständigen Abteilung (bei dir: Geschäftsführung). » | team-app.html:1731 | K7 |
| E3 | Postfach | En-tête de la personne : l'image a « MA-13 / Sakra » (sa fonction), l'app « MA-13 / 3 ungelesen ». | zoom-dk-postfach.jpg | K7 |
| E4 | Postfach | Lignes : l'image n'a ni pastille non lue ni heure dorée. L'app (seed) montre 1 / 1 / 1 et des heures dorées. Le Posteingang de l'image a une icône boîte, l'app « PO ». Couleurs des avatars d'Abteilung : l'image a bleu, orange, violet, bleu, brun, rouge et teal ; l'app des pastels rosés. Il manque 1 ligne sous Fuhrpark. | idem | K7 (seed + couleurs) |
| E5 | Anträge | Couleur de l'icône de type : l'image a Tausch ardoise, Vorschuss violet et Gespräch lavande ; l'app met du rouge sombre aux trois. | zoom-antr.jpg, porte-ph-antraege | K7 |
| E6 | Anträge | Pastille « in Prüfung » : bleue dans l'image, lavande dans l'app. | idem | K7 |
| E7 | Anträge (ph) | La ligne des règles est en petit dans l'image, à la taille du texte principal dans l'app (+ 3 lignes). dk : retour à la ligne différent (+ 1 ligne). | porte-ph-antraege | K7 |
| E8 | Anforderungen | Sous-titres : l'image a « Schwarzes Brett · 4 von 8 » et « Unterweisung Gleisbereich · 2 von 5 », l'app « Aushang mit Lesebestätigung » et « Baustellen-Checkliste ». Ce sont des libellés. | zoom-dk-anforderungen.jpg | K7 |
| E9 | Anforderungen (ph) | Le rail ne défile pas jusqu'à l'onglet actif : « Anforderung » est coupé, l'image le montre entier. | porte-ph-anforderungen | K7 |
| E10 | Rail (ph) | Les onglets du rail sont plus gros que dans l'image : hauteur et police du chip actif. | porte-ph-* | K7 |
| E11 | Mitteilungen | La carte « Benachrichtigungen auf diesem Gerät » n'a pas la ligne « Vorschau: Neue Nachricht empfangen ». La ligne 08:12 est non lue dans l'app (point et heure dorée), lue dans l'image. | zoom-dk-mitteilungen.jpg | K7 |
| E12 | Chats (ph) | Le bandeau Push tient sur 4 lignes et mesure ≈ 45 px de trop. Le texte est plus grand que dans l'image. Tout le téléphone glisse d'autant. | porte-ph-chats | K7 |
| E13 | Chats (dk) | Aperçu de « Eingänge von Mitarbeitern » coupé plus tôt : il manque « · Verw… ». | zoom-dk-chats.jpg | K7 |
| E14 | Chat ouvert | **Texte riche** : « **8 Uhr.** » et « **14 Uhr.** » sont en gras dans l'image, en texte plat dans l'app. Le gras n'est pas rendu. | porte-ph-chat-offen ; zoom-fil.jpg | K7 |
| E15 | Chat ouvert (ph) | Le fil est calé ≈ 90 px plus bas que l'image (défilement initial). Le compteur Chats du rail reste à 5 une fois Alle ouvert, l'image dit 4. | porte-ph-chat-offen | K7 |
| E16 | Chat ouvert (dk) | Bulles plus larges que l'image (le texte s'enroule moins). Ma bulle « Danke! » met l'heure sur une 2e ligne (dk-cockpit). | zoom-fil.jpg, zoom-cockpit.jpg | K7 |
| E17 | Einstellungen | Pastilles de fond plus pâles que l'image, aucune cochée. | zoom-pe.jpg | K7 |
| E18 | Profil | Taille des textes « Dein Name » et des droits un cran au-dessus de l'image. | zoom-pe.jpg | K7 |
| E20 | Sombre | Avatars-icônes pâles en sombre : Alle Mitarbeiter et Eingänge (bleu lavé, icône blanche), badges de type des Anträge (rose sur rose) ; contraste faible. Pas d'image sombre de la palette : à juger à l'œil. | sombre-1440-chats_390-antraege.jpg | K7 |
| E19 | Cloche | L'image dit 11 sur dk-anforderungen, dk-profil et ph-anforderungen, mais 10 ailleurs. L'app dit 10 partout. **La palette se contredit** : à trancher par A, la consigne disait « cloche 9 ». | porte-* | A |

### D — dette (8)
| # | Lieu | Dette | Preuve | Propriétaire |
|---|---|---|---|---|
| D1 | KommRubriken.jsx | **15 styles en ligne** : couleurs `var(--muted)`, `var(--green-d)`, `var(--panel)`, `var(--rail)`, `background: w` des fonds… Seuls --ab, --c et --h par personne sont légitimes. | KommRubriken.jsx:33,52,146,151,197,206 | K7 |
| D2 | KommTeam.jsx | 8 styles en ligne, dont `color: m.nc`, `color: var(--green)` et `background: var(--crit)` de la pastille. | KommTeam.jsx:207,214,228,634,635 | K7 |
| D3 | kommRahmen.css | 40 px bruts (géométrie, admise par rel-cets) et **5 `!important`**. | fichier | K7 / C |
| D4 | dispoTeam.js (delta) | Nouvelles règles `.dt-rail*` et `.dt-anf*` en px bruts (gap 8px, padding 12px, radius 12px…) et un hex de repli `#fff` (`var(--akzent-tinte,#fff)`). | git diff hotfix..asm src/styles/dispoTeam.js | K7 |
| D5 | kommAnsicht.js | 3 hex dans un commentaire (#4E5D94, #2C5F9E, #6b8fa3) : sans effet, mais le banc hex peut les voir. | kommAnsicht.js:135 | K7 |
| D6 | team.js | 2 354 px de la feuille palette, `font-size:64px` sans jeton (cf. B15). | team.js:282 | K7 / C |
| D7 | roh/TeamAppRoh.jsx | 1 126 lignes de conversion brute, avec **24 hex et 30 styles en ligne**. Exclue du build par `import.meta.env.DEV` (vérifié : 0 marque dans dist). À retirer une fois Team fini. | TeamChat.jsx:27 | K7 |
| D8 | kommServer.js | Repli silencieux `leise` / `leiseSchreiben` : en prod sans les migrations, une écriture rend `undefined` sans rien dire. C'est voulu (A), mais c'est une **dette à retirer** à la pose. | kommServer.js:33-37 | K7 après pose |

### Bancs qui manquent ou qui ne mordent pas (7, dans B ou D)
| # | Fonction | Manque |
|---|---|---|
| T1 | Mitteilungen « Alle als gelesen markieren » (`markAlleGelesen`) et l'ouverture qui marque lu (`markGelesen`) | Aucun banc KOMM ne nomme ces appels. |
| T2 | Activation Push (`pushAktivieren`, bandeau, interrupteur) | Aucun banc. |
| T3 | Chat-Hintergrund (`setWand`) | Aucun banc, et rien n'est gardé (B14). |
| T4 | Umfrage dans les fils Dispo | Ni fonction ni banc (B12). |
| T5 | Porte de la palette | Elle mesure 1440 et 390 seulement. Rien n'est mesuré à 1920, ni en sombre contre une référence (team-breiten : à l'œil, sans seuil). |
| T6 | Boutons morts B6–B9 | team-taps ne vérifie pas que chaque bouton visible de l'image a une action, d'où les 4 boutons morts au VERT. Il faudrait un critère « tout `button.ib` a un écouteur », avec un mutant. |
| T7 | Pastilles rouges (B10) | Aucun banc ne pose un Dringend non lu et n'attend la pastille `--crit`. Un mutant `urg:false` survivrait aujourd'hui. |

---

## Fonctions du prototype hors images (à décider par A : sont-elles dans le périmètre ?)
L'INTÉGRATION dit : « seule la palette est livrée, pas le prototype ». Le prototype team-app.html a pourtant des gestes absents du client KOMM :
- Antworten (reply) et Bearbeiten ;
- Löschen (`delAll`) ;
- Weiterleiten ;
- Stories / Status (`story*`) ;
- Stummschalten (`mute`) ;
- groupe : umbenennen, verlassen, löschen, Mitglied hinzufügen, Gruppenbild (`gRename`, `gLeave`, `gDel`, `gAdd`, `gimg`) ;
- Aushang neu / bearbeiten (`brettNew` / `brettEdit`) ;
- Lesebestätigung (`leseNew`) ;
- Erwähnung (`insMention`) ;
- Anträge : `antrDoc`, `antrAU` (AU nachreichen) ;
- `dokUnklar` ;
- Verweis-Sprung `openRef`.

Non comptés dans le tableau ; à confirmer par A.

## Écarts tolérés par A (cités à part, pas des manques)
- « Alle Schirme » : bouton de recherche de la coque, icône seule.
- Frist « Morgen » (image : Freitag).
- « Du entscheidest » sans Schicht-Tausch.
- « Aufgaben zuweisen » = todosall réel.
- Date du Termin « Sa., 14. Nov. » (image : Do.).
- Ordre du menu Dispo et navigation de la coque dk-cockpit : Lohn & Gehalt, onglet Anträge, compteurs réels, cloche 99+ / 10.
- Compteur non lus du fil BS-014 = 3.
- Cibles tactiles de 44 px.

## Sombre / largeurs
- team-taps vert de 320 à 1920, portrait et paysage. Aucun rognage ni chevauchement mesuré.
- team-breiten (EXIT 0) : captures 768, 1024, 390 et 1440, en clair et en sombre. Le sombre est cohérent (aucun crème restant, bulles lisibles) ; seul écart vu : E20. Il n'existe pas d'image de palette en sombre, donc pas de juge chiffré (T5).

---

## Déjà en cours chez KOMM-7 / C / B (pour ne pas doubler)
- **C.rel-cets** : verdict de la tête 5 a9d52981cd demandé à 10:11 (charte rro8 : kommRahmen.css dans le banc klassen, `.qreact`, 64px). Voir B15.
- **C.rel-k4** : porte + contrat ⑥ sur la tête 5 (DEMANDE 10:11).
- **C.rel-css** : K1–K5 + sombre sur la tête 5 (DEMANDE 10:11).
- **C.rel-dt** : MJ-K2b + fil sur la tête 5 (DEMANDE 10:11).
- **C.aud-droits** : tête 5 ACCEPTÉE (6qqr, 10:13). Aucun droit changé ; ✅ = CHECK 260700.
- **Condition uug7** (C.rel-k4) : le visuel dk n'est valable qu'avec B.k7-s e/f/c/b/a/d posés + le banc de contrat. Il dépend de B1/B3.
- **B.k7-s** : MANQUES a–g + xq1a livrés et acceptés (260500–260970). Restent à la pose (A).
- **B.k5** : 250900 v3 (L-lesbar, L-aktiv), sur coord/ma-heute-srv-k5, hors hotfix.
- **B** : jetons --mx-fs-* (A1). Concerne MA, pas KOMM.

## Questions pour A
1. B3 : 260800, 260900 et 260960 sont-ils en staging ? La file d'etat/A.md ne les nomme pas.
2. B4/B5 : Postfach › Aktionen et Markierte Nachrichten demandent du serveur neu (B). Faut-il ouvrir un lot ?
3. E1 (sélecteur de rôle du Postfach) et E19 (cloche 10/11) : quelle cible ?
4. Les fonctions du prototype hors images : dans le périmètre ou non ?

---

## MIGRATIONS À POSER EN PROD

Source : `supabase/baseline/manifest-abweichungen.json` → `ausstehend`, sur coord/hotfix-accueil fcb152fd5a. 14 versions, identiques dans l'assemblage. S'y ajoute 1 migration de données sans trace dans le manifeste (221000).
Prod = ed3ae15da2 (etat/A.md). La prod suivante attend une phrase explicite de Wilfrid.

| Ordre conseillé | Version | Fichier | Lot | Relecture (bus) | État | Dépendances / note de pose |
|---|---|---|---|---|---|---|
| 1 | 20261105030100 | audit_e4_verlauf_am_begrenzt | E4 (audit 05.11, NEU-SRV-01) | ancienne, dans ausstehend depuis le 05.11 ; pas de verdict récent trouvé | ausstehend prod (etat/A) | aucune déclarée |
| 2 | 20261108221000 | wache1_team_klassen | B.ma2 · wache1 (A dl9l, avis ptyk) | avis C.aud-droits ptyk | SQL en staging (etat/A) ; **absente du manifeste** (8 lignes de tabellen_klassen, données seules) | aucune ; à poser à la main de la liste (le m02 ne la verra pas) |
| 3 | 20261108250600 | ma_antraege_eigene_zeile_garde | B.k5 · ma-heute-srv | ACCEPTÉ C.aud-droits | staging (162c6977e6) | ordre B : 600 → 500 → 800 |
| 4 | 20261108250500 | waechter_ks_beleg_mahnung | B.k5 · ma-heute-srv | ACCEPTÉ sans réserve (gse4, 0f906169e4 ; R8 tué) | staging | puis passation `uebernommen=['ks-beleg-mahnung']` après le contrôle staging (geste de B.k5 à A) |
| 5 | 20261108250800 | waechter_uk_bedarf | B.k5 · ma-heute-srv | ACCEPTÉ (k8xj, d229a3acbd) ; J3 non bloquant | dans hotfix ; « pose groupée 500Δ, 700, 800 » | après 250500 ; passation famille par famille |
| 6 | 20261108250700 | kraftstoff_werkstatt_termin | B.k5 · ma-heute-srv | DELTA ACCEPTÉ C.rel-trig 10:13 (D, P tués, f0ea33e2f5) | dans hotfix | avec 500Δ/800 |
| 7 | 20261108251000 | perf_b1_eigen_viele_namensschluessel | B.perf · perf-b1-kosten | ACCEPTÉ (863089c7d2 ; z5vj levée) | dans hotfix | **migrations-wache par A avant la pose** |
| 8 | 20261108260500 | team_dispo_gruppe_arten (e) | B.k7-s · y6dp | paquet 1 ACCEPTÉ (16/16 mutants) | staging fcb152fd5a | AVANT le client KOMM ; après la base 773e16f301 |
| 9 | 20261108260600 | team_alle_typisiert (c) | B.k7-s | paquet 1 ACCEPTÉ | staging | AVANT le client KOMM |
| 10 | 20261108260950 | team_gruppen_liste (f) | B.k7-s | paquet 2 ACCEPTÉ (conditions g-liste-ma, f-table-grant levées) | staging | AVANT le client KOMM |
| 11 | 20261108260700 | team_reaktion_alle (b) + ✅ (05354761be) | B.k7-s | ACCEPTÉ ; re-revue ✅ ACCEPTÉE (kpwh) | staging | **avant le client** (sinon ✅ → 22023) ; remplace la CHECK emoji |
| 12 | 20261108260800 | team_alle_rolle (a) | B.k7-s | paquet 2 ACCEPTÉ | **absente de la file de staging d'A** (B3) | exige 260600 |
| 13 | 20261108260900 | team_alle_leser (d) | B.k7-s | paquet 2 ACCEPTÉ | **absente de la file d'A** (B3) | exige 260800 |
| 14 | 20261108260960 | dispo_status_lesen (g) | B.k7-s | ACCEPTÉ ; ⑤ ProfilPanel levée (b74046c7f4) | **absente de la file d'A** (B3) | après 150050 (en prod) |
| 15 | 20261108260970 | dispo_gruppe_erledigt (xq1a) | B.k7-s | ACCEPTÉ (« 260970 à numéroter », numéro gardé) | staging | après 260500 ; le bouton suit `erledigt` (pas de drapeau) |
| — | client | claude/komm-design a9d52981cd | KOMM-7 | droits ACCEPTÉ ; k4/css/cets/dt en attente | pas sur hotfix | APRÈS 260700 (et 260500/600/950) |

Hors de la tête hotfix (à suivre, pas encore dans ausstehend) :
- `20261108250900_kraftstoff_anfrage_nummer.sql`, sur coord/ma-heute-srv-k5 :
  - DELTA 609e500405 ACCEPTÉ sans réserve ;
  - conditions L-lesbar / L-aktiv (v3, B.k5) en cours.

Contrôle :
- Aucune autre branche distante récente n'apporte de migration absente de hotfix (balayage des 60 têtes les plus récentes).
- 220300 et 240400, notés ausstehend plus tôt, n'y sont plus : ils sont posés.
