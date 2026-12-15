# hotfix:lesbar_1215 — ce que montrent les chiffres (hotfix de la propriétaire via DOK, 15.12)

Clé client seule (pas dans ETAT-CIBLE, pas de migration). Lue par `src/lib/hotfixLesbar1215.js` (`lesbarAn()`, même carte
que `schalterAn`). Source : revue externe vérifiée par DOK (bus `travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md`, section 2).
**AFFICHAGE SEUL** : aucun calcul ne change — les nombres viennent des modèles d'aujourd'hui. Livrée **AUS** : rien n'est
appelé, le HTML d'aujourd'hui à l'octet (vérifié au banc `src/__tests__/hf-lesbar-1215/`).

## Partage de la clé

(b) « Alles erledigt » et (c) la complétude des Berichte, **hors Leitstand** : AUTO-KOMM (`src/lib/lesbarErledigt1215.js`, fiche `hotfix-lesbar-1215-erledigt.md`). Ici : (a) Leitstand, Lage, Kette, Ziele ; (d) Kraftstoff ; (e) autonomie.

## Ce qui change sous la clé (`"an"`)

| Lot | Écran | Aujourd'hui | Sous la clé |
|---|---|---|---|
| (a) | Leitstand › Lage, héros | « 0 % · bis zum Ende der Kette · Stand gerade eben » | « … · 0 von 200 Std · KW 50 · Stand gerade eben » |
| (a) | Leitstand › Lage, Kette der Stunde, maillon 1 | « 100 % » | « aus Wochenplan » (44-bis, `zwilling:messung_alles_1213`, kette.js l. 174-177 : montrée, pas changée) |
| (a) | Leitstand › Lage, Gewicht der Profile | « 100 % » | + « 200 von 200 Std Lücke · KW 50 » |
| (a) | Leitstand › Lage, « Jeder Schritt im Vergleich zum Ziel » | « 2. Geplant 100 % (Ziel 100 %) » | + « · 200 von 200 Std » (la KW : celle du héros, même page) |
| (a) | Leitstand › Lage, Tempo | « KW 49: 12 % », « Prognose: 100 % · geschätzt » | + « · 24 von 200 Std fehlen » ; « geschätzt aus KW 49 (…) und KW 50 (…) » |
| (a) | Zwilling › Ziele, héros et Kette | « 80,8 % der Stunden ohne Verlust », « 100 % » | « der Stunden ohne Verlust, bis „Durchgeführt“ · 784 von 970 Std · KW 49–50 » ; maillon 1 « aus Wochenplan · KW 49–50 » ; chaque maillon « x von y Std » |
| (a) | Zwilling › Kette (StundenKette premium) | « Angekommen … · 12 % », « Lücke … 88 % » | + « · x von y Std · KW » ; maillon 1 « Ausgangsmenge · aus Wochenplan · KW » |
| (a) | partout | — | une base de moins de 20 Std : « · wenig Daten » |
| (d) | Zwilling › Vorausblick, Kraftstoff-Prognose | « 0,00 € · 7 ohne Betrag » | « 0,00 € · teilweise erfasst · 0 von 7 Fahrten mit Betrag » |
| (d) | Kraftstoff › Verbrauch je Woche | « 3 × nicht berechnet » | « teilweise erfasst · 3 × nicht berechnet » |
| (e) | Zwilling › Selbstständigkeit, aperçu | « 661 Aktionen laufen von allein » | « 661 Aktionen dürfen von allein laufen (eingestellt) » + « Eingestellt heißt: erlaubt. Ausgeführt ist nur, was eine Spur im Protokoll hat. » |
| (e) | Cockpit, carte Autopilot | « Alles läuft von allein … » · « Heute automatisch erledigt » | « Eingestellt: Das Netz darf von allein handeln … » · « Heute automatisch ausgeführt (laut Protokoll) » (le compteur `netz_automatik_heute` compte les actions `ausgefuehrt` et les propositions `automatisch` : une trace existe) |
| 8 (R52) | Leitstand › Lage, héros | « 0 % · … · 0 von 32 Std · KW 51 · Stand … » | + « Zeitraum 14.12.2026 · Basis 32 Std. beauftragt · gemessen bis „Nachgewiesen“ (Schritt 5 von 7) » (la fenêtre du curseur : jours clos de la semaine) |
| 8 (R52) | Zwilling › Ziele, héros (et Mein Zwilling › Regler › Ziele, même composant) | « 92,9 % · der Stunden ohne Verlust, bis „Bestätigt“ · 208 von 224 Std · KW 50–51 » | + « Zeitraum 07.12.–15.12.2026 · Basis 224 Std. beauftragt · gemessen bis „Bestätigt“ (Schritt 3 von 7) » (lundi de la semaine passée → aujourd'hui) |
| 8 (R52) | Zwilling › Kette (KettePremium), « Angekommen » | « bis „Bestätigt“ · 92,9 % · 208 von 224 Std · KW 50–51 » | + la même ligne « Zeitraum … · Basis … · gemessen bis … (Schritt n von 7) » |
| 8 (R52) | Leitstand › « Kette der Stunde im Detail » | « Zeitraum: KW 50–51 · 07.12.–15.12.2026 · Stand … » | + « · Basis 224 Std. beauftragt · gemessen bis „Bestätigt“ (Schritt 3 von 7) » |
| 9 (R54) | Zwilling › Vorausblick, Kraftstoff-Prognose (une Fahrt au moins sans montant) | « 0,00 € » · « … · teilweise erfasst · 0 von 7 Fahrten mit Betrag » | « unbekannt » · « teilweise erfasst · 2 von 9 Fahrten mit Betrag · Teilsumme 21,50 € (1 Fahrt mit 0,00 €) · 7 Fahrten ohne Beträge · 170 km · 15 l » ; rien ne manque : la tuile d'hier |
| 12 (R56) | Zwilling › Selbstständigkeit, aperçu | « 661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir » | + « 765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll) » — 765 : `aktionen` de l'aperçu du serveur (lignes « aktion » du catalogue) ; 0 : `automatisch_heute` de `netz_automatik_heute()` ; trace refusée ou illisible : « heute: nicht gelesen », jamais 0 |
| 12 (R56, signalé par K10/14) | Leitstand › Lage, options d'une exception (« Jetzt lösen » …) | le clic écrit `zwilling_autonomie_melden(…, "ausgefuehrt" \| "korrigiert")` | le clic ouvre l'écran et n'écrit rien : un clic n'est pas une exécution (« Ausgeführt » seulement avec une trace ; le serveur n'a pas d'état « vorgeschlagen ») |
| 12 (R56, REPRISE, les trois clics qui restaient) | Leitstand classique (`leitstand/Leitstand.jsx`), Leitstand premium partout (`premium/LeitstandPremium.jsx`), Mein Regelkreis › « Jetzt zuerst » (`leitstand/ProfilZieleVoll.jsx`, classique et premium) | le clic écrit `zwilling_autonomie_melden(…, "ausgefuehrt" \| "korrigiert")` | le clic ouvre l'écran et n'écrit rien ; banc Chromium `src/__tests__/hf-lesbar-1215/klick-rest-1215-chromium.test.js` (rouge avant, vert après ; AUS : la même écriture qu'hier) |
| 8 (R52, registre Z · E8, REPRISE K8c) | Leitstand › Lage › Kette der Stunde, « Jeder Schritt im Vergleich zum Ziel » | « 4. Durchgeführt 81 % (Ziel 100 %) · 456 von 563,2 Std » · « 5. Nachgewiesen 81 % (Ziel 0 %) · 456 von 563,2 Std » · « 7. Bilanz 81 % (Ziel 0 %) · 456 von 563,2 Std » — les heures encore offen comptées sans le dire, alors que la Kette, sur la même page, dit 280 / 72 / 0 | « 4. Durchgeführt 49,7 % (Ziel 100 %) · 280 von 563,2 Std · KW 50 · 176 Std. noch nicht erfasst » · « 5. Nachgewiesen 12,8 % (Ziel 0 % · aus bekannten Fristen) · 72 von 563,2 Std · KW 50 · 384 Std. noch nicht erfasst » · « 7. Bilanz 0 % (Ziel 0 % · Startwert des Konzepts) · 0 von 563,2 Std · KW 50 · 456 Std. noch nicht erfasst » ; part, feu et base suivent le prouvé (g.ist), comme la Kette ; outil pur `schrittWieKette` / `offenText` ; banc `src/__tests__/hf-lesbar-1215/e8-1215.test.js` (or calculé à la main, rouge avant, vert après, UTC et Berlin) |

## Compléments REPRISE K8/9/12 (15.12, couloir k8912)

Mêmes règles : affichage seul, outil pur `src/lib/lesbarZahlen1215.js` (`rahmenText`, `lageRahmen`, `fensterText`,
`letztesGlied`, `kraftstoffUnbekannt`, `nullFahrten`, `katalogSatz`). Une lecture de plus, **sous la clé seulement** :
`netz_automatik_heute()` (RPC existante, lecture seule, réservée à la Leitung — refus 42501 : « heute: nicht gelesen »),
par `selbstPorten().heute` et `SelbstWahl` ; `vorschauSatz(v, heute)` ajoute la même phrase quand la trace est donnée (registre Z, Z-REG-02). AUS : la porte n'existe pas, rien n'est lu, HTML identique à la base (3 formes,
UTC et Berlin). Banc : `src/__tests__/hf-lesbar-1215/zahlen-1215.test.jsx` (monde factice fixe `zahlen-1215.welt.js`,
valeurs d'or calculées à la main) et `zahlen-1215-chromium.test.js` (390 / 1440, clair / sombre ; captures
`docs/captures/lesbar-zahlen-1215/`).

Retour arrière : clé à « aus » (ou absente) — l'app d'aujourd'hui, à l'octet ; aucune donnée écrite, aucune migration.

## Garde-fous

- Paie intouchée (aucun fichier de lohn*, AbwesenheitenView) ; App.jsx et AssistentFrage.jsx : aucune ligne ; bloc WORTLAUT 489 de styles.js intact.
- Lignes complétées, aucune ajoutée, dans les fichiers existants ; jamais derrière un `//` de fin de ligne.
- Ni `<select>`, ni champ date/heure, ni px (sauf 1px), ni #000.
