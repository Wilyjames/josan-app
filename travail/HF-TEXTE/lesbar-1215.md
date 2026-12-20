# Lot 3 — ce que montrent les chiffres (hotfix:lesbar_1215) · HF-TEXTE 15.12.2026

Base ce5534b662 (lot 2 en prod). Source : revue externe vérifiée par DOK (bus `travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md`, §2).
**Affichage seul** : aucun calcul ne change ; les nombres sont ceux des modèles d'aujourd'hui. Fiche : `docs/schalter/hotfix-lesbar-1215.md`.
Captures avant / après : `lesbar-1215/` (390 / 1440, clair / sombre, Inter).

## Avant → après (clé AN)

| | Écran | Avant | Après |
|---|---|---|---|
| (a) | Lage, héros | `0 %` · bis zum Ende der Kette · Stand gerade eben | `0 %` · bis zum Ende der Kette · **0 von 200 Std · KW 50** · Stand gerade eben |
| (a) | Lage, Kette, 1 Beauftragt | 200 Std. · `100 %` | 200 Std. · **aus Wochenplan** |
| (a) | Lage, Gewicht der Profile | LN-Management `100 %` | LN-Management `100 %` · **200 von 200 Std Lücke · KW 50** |
| (a) | Lage, Schritte | Jeder Schritt im Vergleich zum Ziel · 2. Geplant `100 %` (Ziel 100 %) | Jeder Schritt im Vergleich zum Ziel · 2. Geplant `100 %` (Ziel 100 %) **· 200 von 200 Std** |
| (a) | Lage, Tempo | KW 49: `12 %` · Prognose `100 %` · geschätzt | KW 49: `12 %` **· 24 von 200 Std fehlen** · Prognose `100 %` · geschätzt **aus KW 49 (…) und KW 50 (…)** (mesure d'hier sans semaines datées : « aus den letzten zwei gemessenen Wochen ») |
| (a) | Ziele, héros | `90,2 %` der Stunden ohne Verlust | `90,2 %` der Stunden ohne Verlust, **bis „Nachgewiesen“ · 948,8 von 1.052 Std · KW 49–50** |
| (a) | Ziele, Kette | 1 Beauftragt `100 %` ; 2 Geplant `98,1 %` Soll 100 % | 1 Beauftragt **aus Wochenplan · KW 49–50** ; 2 Geplant `98,1 %` Soll 100 % **1.032 von 1.052 Std** |
| (a) | Kette (StundenKette) | Angekommen … · `44,9 %` ; Lücke `9,8 %` der beauftragten Stunden ; 1 `100 % · Ausgangsmenge` | + **· 472 von 1.052 Std · KW 49–50** ; + **· 103,2 von 1.052 Std · KW 49–50** ; **Ausgangsmenge · aus Wochenplan · KW 49–50** |
| (a) | partout | — | base < 20 Std : **· wenig Daten** |
| (d) | Vorausblick, Kraftstoff | 0,00 € · 120 km · 10 l · 7 ohne Betrag | 0,00 € · 120 km · 10 l · **teilweise erfasst · 0 von 7 Fahrten mit Betrag** |
| (d) | Kraftstoff › Verbrauch | 12,40 € · 2 × nicht berechnet | 12,40 € · **teilweise erfasst ·** 2 × nicht berechnet |
| (e) | Selbstständigkeit | 661 Aktionen laufen von allein · 104 bleiben bei dir | 661 Aktionen **dürfen von allein laufen (eingestellt)** · 104 bleiben bei dir ; + **Eingestellt heißt: erlaubt. Ausgeführt ist nur, was eine Spur im Protokoll hat.** |
| (e) | Cockpit, Autopilot | Alles läuft von allein – … · Heute automatisch erledigt | **Eingestellt: Das Netz darf von allein handeln** – … · **Heute automatisch ausgeführt (laut Protokoll)** |

(b) et (c) hors Leitstand : AUTO-KOMM (partage DOK 15.12). « 44-bis » (Beauftragt = plan de la semaine, `zwilling:messung_alles_1213`, kette.js l. 174-177) est montré, pas changé ; sans 44-bis : « aus Vertrag, sonst Wochenplan ».

## Preuves

- Banc `src/__tests__/hf-lesbar-1215/lesbar-1215.test.jsx` : rouge sur la base (cas AN), vert ici, en UTC et en Berlin.
- Banc `src/__tests__/hf-lesbar-1215/lesbar-1215-chromium.test.js` (5 cas) : 390 / 1440 clair / sombre — bases visibles, entières, dans leur carte ; pas de défilement en largeur ; héros des Ziele monté.
- AUS = la base à l'octet : rendus Lage, Ziele, Kette, Kraftstoff ×2, Selbstständigkeit, Autopilot comparés à ce5534b662 : identiques, en UTC et en Berlin (Lage 71 550 octets).
- Delta 443 fichiers, UTC et Berlin : 9 rouges dans 6 fichiers, les mêmes en UTC et en Berlin. Hors diff, rouges sur la base : zwilling-verteilung-1204-aus et zwilling-kette-fusion-1204-aus (la date ; corrigés par FUSION dans 7773d79c84). Sous charge seulement, verts seuls dans les deux TZ : design.klassen-existieren, design.kontrast-kopfzeile, m9 audit-netz-browser (21/21). messung-alles-1213 : manifeste des clés régénéré par son script (`node scripts/messung-schalter-manifest.mjs` : 1011 → 1013, la base avait déjà un retard d'une clé), vert. fichenIndex inchangé (même convention que texte_1214). Build OK.
- Lignes complétées, aucune ajoutée (12 fichiers : 33 lignes changées, 33 retirées).

## Limites (dites)

- Tempo : la part de chaque semaine montre sa base seulement sous la mesure vraie (semaines datées) ; la mesure d'hier ne garde que la part.
- Les cartes « Heute automatisch erledigt » de Kommunikation, Ressourcen et Geld (fichiers d'AUTO-KOMM, AUTO-RES, AUTO-GELD) ne sont pas touchées : à leur propriétaire, même mot proposé (« ausgeführt (laut Protokoll) »).
