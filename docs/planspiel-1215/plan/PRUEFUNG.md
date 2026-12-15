# Planspiel-Maquette V19 — banc de la ville (étape « dessin d'abord »)

Généré par `scripts/planspiel-1215/plan-pruefen.cjs` le 2026-12-15 15:48 UTC. Page reconstruite par `plan-bauen.mjs` puis ouverte en 1440 × 900 et en 390 × 760.

Cette étape montre **le dessin seul** (la ville), pour validation. Les fiches complètes, les réglages et les histoires ne sont pas encore branchés sur cette vue : ce banc ne les prouve donc pas (voir la fin).

## Résumé

**Tout est vert pour cette étape.**

| Mesure | 1440 | 390 | Attendu | Tient |
|---|---|---|---|---|
| Erreurs console | 0 | 0 | 0 | oui |
| Débordement horizontal (page / fenêtre) | 1440 / 1440 | 390 / 390 | page ≤ fenêtre | oui |
| Lieux du Zwilling dessinés (bâtiment + étiquette) | 51 / 51 | 51 / 51 | tous | oui |
| Éléments réels du relevé ayant leur maison | 1273 / 1273 | 1273 / 1273 | tous | oui |
| Lignes du catalogue ayant leur maison | 1535 / 1535 | 1535 / 1535 | toutes | oui |
| Maisons au total (= éléments + lignes) | 2808 | 2808 | 2808 | oui |
| Maisons sans chose réelle (décor) | 0 | 0 | 0 | oui (une maison n'existe que pour un élément ou une ligne) |
| Deux maisons sur la même parcelle | 0 | 0 | 0 | oui |
| Maisons hors de la rive de leur quartier | 0 | 0 | 0 | oui |
| Maisons sans nom (mot sous le doigt) | 0 | 0 | 0 | oui |
| Toucher une maison (60 essais) : elle-même · celle de devant · un grand bâtiment · raté | 48 · 1 · 11 · 0 | 48 · 1 · 11 · 0 | raté = 0 | oui |
| Clic sur un grand bâtiment : la fiche courte s'ouvre | Der Mitarbeiter | Der Mitarbeiter | Der Mitarbeiter | oui |
| Étiquettes visibles à l'ouverture · qui se chevauchent | 48 · 0 | 48 · 0 | 0 chevauchement | oui |
| Taille des noms à l'ouverture (px à l'écran) | 11.6 | 11.6 | ≥ 10,5 | oui |
| Mots interdits dans ce qui se lit (en-tête, signes, étiquettes, 51 lieux) | 0 | 0 | 0 | oui |
| Mots interdits dans le nom des maisons (2808 noms) | 0 | 0 | 0 | oui |
| Paie : bâtiment gris, « bleibt außen », maisons grises | gris · 94 maisons | gris · 94 maisons | gris | oui |
| `<select>` · champs date/heure (page et sources) | 0 · 0 | 0 · 0 | 0 · 0 | oui |
| Style : unités px autres que 1px · `#000` | 0 · 0 | — | 0 · 0 | oui |
| Images par seconde en déplacement (informatif, machine du banc sans carte graphique) | 36 | 59 | — | — |
| Chargement jusqu'au dessin prêt (ms) | 1249 | 934 | — | — |

## Ce que la ville contient

- 51 lieux, chacun un grand bâtiment : 8 organes du Zwilling (dont les tours), 15 profils, le Mitarbeiter, le Sakra, la Kommunikation, 7 gares, 8 Bedingungen (ponts à barrière), 3 Baustellen (erfunden), les Störungen, 5 halles du Fundament, le fleuve des Bedingungen.
- 2808 maisons : 1273 éléments réels du relevé + 1535 lignes du catalogue. 78 sont en pointillé (prévu, pas encore construit), 94 sont grises (paie). 590 parcelles restent libres (sol sombre, rien n'y est dessiné).
- 36 lignes : l'anneau de service et ses antennes (les dossiers), l'axe Stimme → Kommunikation → Mitarbeiter → Baustelle, l'anneau du Zwilling (le Regelkreis), qui tient quelle gare. 30 lumières dorées sur la voie de l'heure. 8 dossiers d'exemple posés devant leur bâtiment.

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

## Ce que ce banc ne prouve pas encore

- Les fiches complètes (4 onglets), les réglages sur place avec essai avant/après, les histoires (Abläufe, Störungen, Regelkreis, 5 niveaux) : écrits (`plan/p4-blatt.js`, `plan/p5-spiel.js`), chargés dans la page, mais **pas branchés** sur la ville à cette étape. Ils le seront après la validation du dessin, et le banc sera étendu (914 éléments, 706 interactions, 21 scénarios, 1270 réglages).
- Le banc de la V18 (`stadt/PRUEFUNG.md`) reste au dépôt : il décrit l'ancienne vue, qui n'est plus publiée.
