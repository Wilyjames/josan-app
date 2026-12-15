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

## Garde-fous

- Paie intouchée (aucun fichier de lohn*, AbwesenheitenView) ; App.jsx et AssistentFrage.jsx : aucune ligne ; bloc WORTLAUT 489 de styles.js intact.
- Lignes complétées, aucune ajoutée, dans les fichiers existants ; jamais derrière un `//` de fin de ligne.
- Ni `<select>`, ni champ date/heure, ni px (sauf 1px), ni #000.
