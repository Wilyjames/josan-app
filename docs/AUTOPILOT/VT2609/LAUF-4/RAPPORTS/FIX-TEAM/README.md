# FIX-TEAM · Team Mitarbeiter sur données réelles (nuit du 08 au 09.11.2026)

Référence : `maquettes/kommunikation/p/team-app.html#ma` (coord/uebergabe). Monde réel local : `?dev=ma&mid=dorian-hellmann` (KV, comme la prod : `read_from.chat = kv`).
Captures : à gauche la maquette, à droite l'app (`*-maquette-app.png`) ; `app-*` = l'app seule.

| Commit | Correction | Banc (mutant rouge) |
|---|---|---|
| 47e0a5b779 | Fil Baustelle ouvert = le fil de la ligne (il s'ouvrait sur « bau:… », vide ; l'envoi partait dans un fil que personne ne lit) | team-schicht-oeffnen |
| 9a2e451a76 | P0 : envoyer un message, prouvé de bout en bout (Baustelle, Abteilung, Posteingang de la Dispo) | team-senden-p0 |
| d212faadca | Saisie ancrée au-dessus de la barre (360 → 844×390), bande Josan muette dans un fil | team-fil-verankert + sonde werkzeug/fil-verankert.cjs |
| 6284a6ae32, 31027bde93 | Feuille « Anträge & Belege » : en-tête collé, tuiles et lignes aux couleurs de leur type, titre encre | c2-blatt-maquette |
| 453a9344b3 | Lignes Abteilung vides tues ; FAB « Neue Nachricht » = feuille des destinataires | team-neu-nachricht |
| c566da7039 | Pilule « Mitteilungen » retirée ; ses lignes dans Für dich › Hinweise | team-mitteilungen-archiv (M27) |
| b2385f8db0 | Fil vide = état vide de la palette, qui dit où écrire | team-fil-leer |
| d420ad643b | Une émoticône par Abteilung — table partagée `src/lib/abteilungIkonen.js` (aussi pour la Dispo) | src/lib/__tests__/abteilung-ikonen |
| 9f24eda99a | Ordre de Wilfrid : chantier d'abord, conversations par dernier message, puis annuaire « Abteilungen » | team-liste-ordnung |
| e3a56e25db | « Gesendet » lit la même source que la bande (antraege de l'hôte) | team-gesendet-host |
| 7b19ddc142 | LN, Schicht-Tausch, Vorschuss ouverts depuis Team restent dans Team (retour → Team), même service | team-ln-im-team |
| e68e191a5c | Câblage : chaque formulaire de Team = le même appel que l'ancien écran — **table type → fonction dans l'en-tête du banc** | team-verdrahtung-spion |
| 506f9113cd | « + » Neue Nachricht prouvé : feuille → fil neuf → envoi → Posteingang Dispo | team-neu-nachricht + sonde werkzeug/neu-nachricht-senden.cjs |
| b3cf085d84 | Carte verte toujours là (sans planning : « Heute kein Einsatz », prochain Einsatz, Chat Disposition), pied « offene Punkte » toujours | team-held-immer |
| dd94ac567f | En-tête Team = coque MA (date, cloche, avatar) ; au téléphone « Anträge & Belege » en rond ＋ 44, mot gardé au lecteur | ma-heute-palette ⑧ (réécrit, commenté) + team-kopf-coque |
| 9c115570e7 | Bureau : fil du chantier du jour ouvert d'office ; volet droit jusqu'en haut (grille + sous-grilles) ; liste clamp(421px,34vw,500px) ; accueil soigné sans Einsatz | team-bureau ①–④ + team-abteilung-jetons ② (réécrit, commenté) |
| b909dc97bd | Densité de team-app.html#ma : ligne 72 (maquette 74), avatar 44, titre 15 encre 600, heure 11,5, aperçu 13 clair | team-dichte |
| 0b99a6ae5c | Plus de couleur : chaque Hinweis de Für dich prend la couleur et le pictogramme de sa Stelle (table partagée) | team-hinweise-farbe |

## Captures finales (maquette à gauche | app à droite)

- `final-412-reel-dorian-maquette-app.png`, `final-1440-reel-dorian-maquette-app.png` — monde réel (dorian, chantier aujourd'hui ; au bureau le fil du chantier est ouvert d'office).
- `final-412-vide-milan-sans-planning-maquette-app.png`, `final-1440-vide-milan-sans-planning-maquette-app.png` — MA sans planning
  (la démo n'a pas de MA totalement vide ; milan et timon n'ont aucun Einsatz) : carte « Heute kein Einsatz », accueil du volet droit au bureau.

## Porte pixel (scripts/portes.mjs --nur ma --sans-build, tête 0b99a6ae5c)

| écran | 390 | bureau | sombre 390 |
|---|---|---|---|
| Team | 35,65 % · ROUGE | brut 9,99 % · masqué T-LOGO 9,79 % · ROUGE | stable 90,34 % |
| Heute, Plan, Stunden, Tank, Material | inchangés, VERT | inchangés, VERT | VERT |

**Team ROUGE consigné « écart voulu, ordre de Wilfrid 09.11 00:1xZ » (décision de A 00:23Z)** : la porte compare à `palette/ecrans/team.png`
(initiales, ordre de la maquette, pilule Mitteilungen, en-tête titre seul, lignes de 78). Les ordres de Wilfrid déplacent chaque rangée
(chantier d'abord puis par dernier message, bande sous la carte, densité 72) ; au bureau le volet droit montre le fil du jour au lieu de
« Wähle einen Chat » et la liste est plus large. Aucune borne montée, rien de masqué. Avant ces ordres : Team 390 4,79 %, bureau 2,97 % masqué.
**Sombre Team : pas d'image sombre de palette, la mesure n'est pas comparable — ignorée.**

## Coordination

« Ein Antrag wartet » : la pilule n'est plus sur Team ; le pied de la carte verte dit « Antrag wartet auf Antwort » quand il n'y a pas de
point ouvert (heldFuss), c'est le pied voulu, pas la pilule du lot 2c.

Pas de monde vide dans la démo (5 MA, tous avec des données) : les états vides sont montrés par `app-412-fil-vide-einsatzleitung.png`,
« Alles erledigt » (Für dich) et `app-412-timon-peu-de-donnees.png`.

