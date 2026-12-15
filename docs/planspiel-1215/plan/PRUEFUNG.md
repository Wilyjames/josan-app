# Planspiel-Maquette V19 — banc complet (la ville + le moteur branché)

Généré par `scripts/planspiel-1215/plan-pruefen.cjs` le 2026-12-15 16:58 UTC. Page reconstruite par `plan-bauen.mjs`, ouverte en 1440 × 900 et en 390 × 760.

Le dessin de la ville a été validé par la propriétaire le 15.12. Ce banc prouve en plus tout ce qui est branché dessus : fiches, réglages (essai puis « Ja »), histoires, cinq questions, « Ich bin … », « Alles finden ».

## Résumé

**Tout est vert.**

### 1 · La ville et la page, dans les deux tailles

| Mesure | 1440 | 390 | Attendu | Tient |
|---|---|---|---|---|
| Erreurs console | 0 | 0 | 0 | oui |
| Débordement horizontal (page / fenêtre), aussi fiche ouverte | 1440 / 1440 | 390 / 390 | page ≤ fenêtre | oui |
| La fiche ouverte tient dans la fenêtre | oui | oui | oui | oui |
| Lieux du Zwilling dessinés (bâtiment + étiquette) | 51 / 51 | 51 / 51 | tous | oui |
| Éléments réels du relevé ayant leur maison | 1273 / 1273 | 1273 / 1273 | tous | oui |
| Lignes du catalogue ayant leur maison | 1535 / 1535 | 1535 / 1535 | toutes | oui |
| Maisons au total (= éléments + lignes, aucun décor) | 2808 | 2808 | 2808 | oui |
| Deux maisons sur la même parcelle · maisons sur la mauvaise rive · sans nom | 0 · 0 · 0 | 0 · 0 · 0 | 0 · 0 · 0 | oui |
| Toucher une maison (60 essais) : elle-même · celle de devant · un grand bâtiment · raté · sans fiche | 48 · 1 · 11 · 0 · 0 | 48 · 1 · 11 · 0 · 0 | raté = 0, sans fiche = 0 | oui |
| Clic sur un grand bâtiment : fiche à 4 onglets + ses liens tracés sur la ville | Einsatzleitung · 4 onglets · 11 liens | Einsatzleitung · 4 onglets · 11 liens | 4 onglets, ≥ 3 liens | oui |
| Les cinq questions ouvrent leur panneau | 5 / 5 | 5 / 5 | 5 | oui |
| Une histoire (Krankmeldung) : lecteur visible, pas joués, fermé à la fin | 17 pas | 17 pas | ≥ 5, fermé | oui |
| Étiquettes visibles à l'ouverture · qui se chevauchent | 48 · 0 | 48 · 0 | 0 chevauchement | oui |
| Taille des noms à l'ouverture (px à l'écran) | 11.6 | 11.6 | ≥ 10,5 | oui |
| Mots interdits : en-tête, 13 signes, étiquettes · noms des 2808 maisons | 0 · 0 | 0 · 0 | 0 · 0 | oui |
| Paie : bâtiment gris, « bleibt außen », maisons grises | gris · 114 maisons | gris · 114 maisons | gris | oui |
| `<select>` · champs date/heure (page et sources) | 0 · 0 | 0 · 0 | 0 · 0 | oui |
| Style : unités px autres que 1px · `#000` | 0 · 0 | — | 0 · 0 | oui |
| Images par seconde en déplacement (informatif, machine du banc sans carte graphique) | 34 | 58 | — | — |
| Chargement jusqu'à la page prête (ms) | 1012 | 943 | — | — |

### 2 · Tout ce qui est branché sur la ville (1440)

| Mesure | Résultat | Attendu | Tient |
|---|---|---|---|
| Les 51 lieux × 4 onglets s'ouvrent, avec du contenu | 204 / 204 | 204 | oui |
| Chaque élément réel ouvre sa fiche | 1273 / 1273 | tous | oui |
| Chaque ligne du catalogue ouvre sa fiche | 1535 / 1535 | toutes | oui |
| Chaque réglage a un lieu existant sur la ville | 1270 / 1270 | tous | oui |
| Chaque réglage s'affiche à son lieu ; essai → bloc « Probe » avec « Ja » ou refus | 743 essayés · 295 gestes · 217 fermés (cadenas) · 13 à la paie (jamais réglables) | aucun manquant | oui |
| Après tous les essais : rien n'est gardé | 0 valeur gardée | 0 | oui |
| Droits : un autre profil se voit refuser le Ziel ; la Geschäftsführung peut | « Nur die Geschäftsführung oder der Administrator kann das fes » · 784 réglages fermés à l'Einsatzleitung | refus / accepté | oui |
| Choix nommant la paie ou la Machbarkeit : gris, non cliquables | 95 choix fermés · 0 cliquables | 0 cliquable | oui |
| Un Ziel réglé (Bahnhof 3 : 97 → 90 %) : le vrai moteur recalcule | Ziel 0.97 → 0.9 · 272.1 → 252.5 Std. · sous le Ziel 60.6 → 41 Std. | recalculé par l'app | oui |
| … puis « zurück » : tout revient | revenu | revenu | oui |
| Les 5 crans, demandés au vrai moteur (domaine « Abläufe ») | 1 → vorschlag · 2 → vorschlag · 3 → ja · 4 → allein · cran 5 : «  » · paie : cran 1 | 1–2 vorschlag · 3 ja · 4 allein · paie 1 | oui |
| Toutes les histoires se jouent jusqu'au bout | 864 histoires · 3584 pas · 231 décisions | aucune cassée | oui |
| Paie jamais jouée (aucun pas gris avec décision) · aucune histoire « Machbarkeit » | 0 · 0 | 0 · 0 | oui |
| Éléments de la paie : fiche sans geste · lignes de la paie : fermées | 28 éléments · 86 lignes · 0 ouverts | 0 ouvert | oui |
| « Zusehen » (la ville travaille seule) : démarre, s'arrête | démarre · s'arrête | oui | oui |
| « Ich bin … » : 16 profils au choix, la paie n'en est pas un ; le choix ouvre « Mein Platz » | paie : 1 carte grise, 0 bouton · après choix : fuhrpark / platz · 8 liens | 0 bouton paie | oui |
| « Alles finden » (« krank ») : 20 résultats en 3 groupes ; un clic ouvre ; la paie reste grise | ouvre · 16 entrées paie grises · réglage trouvé → prof.chefin / stellen | ouvre | oui |
| Échap ferme dans l'ordre : dialogue, histoire, fiche, question | oui · oui · oui · oui | 4 × oui | oui |
| Mots interdits · noms techniques · texte cassé — fiches des lieux | 0 · 0 · 0 | 0 · 0 · 0 | oui |
| … fiches des éléments | 0 · 0 · 0 | 0 · 0 · 0 | oui |
| … fiches des lignes du catalogue | 0 · 0 · 0 | 0 · 0 · 0 | oui |
| … réglages et essais | 0 · 0 · 0 | 0 · 0 · 0 | oui |
| … histoires (mots · noms techniques) | 0 · 0 | 0 · 0 | oui |
| … cinq panneaux, « Alles finden » | 0 · 0 · 0 | 0 · 0 · 0 | oui |
| Moteur de faisabilité : aucune référence dans les sources du dessin | 0 | 0 | oui |

## Ce que la ville contient

- 51 lieux, chacun un grand bâtiment : 8 organes du Zwilling (dont les tours), 15 profils, le Mitarbeiter, le Sakra, la Kommunikation, 7 gares, 8 Bedingungen (ponts à barrière), 3 Baustellen (erfunden), les Störungen, 5 halles du Fundament, le fleuve des Bedingungen.
- 2808 maisons : 1273 éléments réels du relevé + 1535 lignes du catalogue. 78 en pointillé (prévu, pas encore construit), 114 grises (paie). 590 parcelles restent libres.
- 1270 réglages et gestes, chacun à son lieu : 420 zahl · 299 geste · 207 sperre · 126 wahl · 77 stufe · 141 schalter. 217 sont fermés par un cadenas (valeur fixe ou garde), 32 en pointillé (pas encore programmés), 13 se trouvent à la paie et ne s'y règlent jamais.
- 864 histoires jouables : abl 53 · kette 10 · ev 8 · sig 46 · dr 182 · sz 16 · profil 17 · ausfall 14 · kreis 1 · stunde 1 · tour 1 · warum 188 · verlauf 188 · undwenn 139.
- Refus rencontrés pendant les essais (178) : « Dieses Profil darf diesen Schritt nicht frei… » × 45 · « Noch nicht programmiert: im Konzept vorgeseh… » × 32 · « Das stellt nur ein: Administrator (Schlüssel… » × 24 · « Das stellt nur ein: nach den Rechten der App… » × 19 · « Das stellt nur ein: jedes Büro-Profil.… » × 9 · « Das stellt nur ein: Einsatzleitung.… » × 5.

Les gares, telles qu'elles s'affichent à la vue d'ensemble :

1. 1 · Beauftragt · 280,5 Std.
2. 2 · Geplant · 280,5 Std.
3. 3 · Bestätigt · 211,5 Std. · hier hakt es · fehlt noch: 69 Std. zu prüfen
4. 4 · Durchgeführt · nicht gemessen
5. 5 · Nachgewiesen · nicht gemessen
6. 6 · Freigegeben · nicht gemessen
7. 7 · Bilanz · nicht gemessen

Maisons par quartier :

| Quartier | Maisons |
|---|---|
| Geschäftsführung | 293 |
| Einsatzleitung | 228 |
| Der Mitarbeiter | 201 |
| Fenster der App | 162 |
| Administrator | 148 |
| Hände | 130 |
| Sinne | 127 |
| Netz der Abläufe | 122 |
| Verwaltung | 112 |
| Regler | 108 |
| Vorschläge | 107 |
| LN-Management | 99 |
| Kraftstoff | 85 |
| Fuhrpark | 76 |
| Materialwirtschaft | 76 |
| Lohnbuchhaltung | 73 |
| Projektmanager | 70 |
| Unterkunft | 60 |
| Umsetzung und Schalter | 60 |
| Zeit | 57 |
| Teamleiter | 53 |
| Stimme | 51 |
| QM | 49 |
| Störungen | 36 |
| Probe | 28 |
| Katalog | 26 |
| Statistiker | 25 |
| Gedächtnis | 25 |
| Fahrgemeinschaft | 24 |
| Sakra vor Ort | 23 |
| Vorausschau | 16 |
| Nachgewiesen | 15 |
| Bilanz | 10 |
| Geplant | 7 |
| Bestätigt | 7 |
| Beauftragt | 5 |
| Durchgeführt | 5 |
| Die nächsten 28 Tage | 2 |
| Kommunikation | 2 |
| Freigegeben | 2 |
| Baustelle A | 1 |
| Person in Regel | 1 |
| Unterkunft | 1 |

## Ce que ce banc ne prouve pas

- La justesse métier des chiffres : ils viennent du monde d'exercice (inventé) et sont calculés par les fonctions de l'app empaquetées (`stadt/motor-echt.gen.js`, banc à part : `scripts/planspiel-1215/motor-pruefen.mjs`).
- L'écriture dans l'app : la maquette n'écrit rien en production. Un réglage gardé reste dans le « Motor der Übung » de ce navigateur. Le branchement sur les gestes réels de l'app (même fonction serveur, mêmes droits, même Verlauf) est prévu après la validation de la maquette.
- Le confort réel sur un téléphone lent : les images par seconde ci-dessus viennent d'une machine sans carte graphique.

Durées du banc (ms) : orte 1184 · elemente 7070 · zeilen 4781 · stellen 12087 · speichern 220 · geschichten 55388 · seite 1589.
