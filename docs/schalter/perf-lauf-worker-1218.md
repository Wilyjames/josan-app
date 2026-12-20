# perf:lauf_worker_1218 (client) — « Plan prüfen » ne bloque plus l'écran : le gros calcul de la semaine V2 dans un Worker
Ordre COORD (18.12, lot PERF-LAUF, suite du constat R7 (A)). Constat mesuré (scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs, à sec, CPU ×1) : le premier pas du calcul V2 (`lauf` → Lage) tenait le fil principal d'UN seul bloc — klein 0,34 s, voll 0,89 s, gross 3,1 s — puis le Vergleich P1 un second bloc (0,29 / 0,78 / 1,86 s). Les deux blocs sont `gesamtPruefen(welt)` (moteurs personal/motor + ziel/loeser) : données seules en entrée et en sortie (≈ 400 Ko, aucune fonction).
AN :
- `lauf` (anschluss/echt.js) en trois temps, SANS changer ce qu'il rend : `laufVorbereiten` (lecture, monde des domaines ; les outils injectés — V1 Machbarkeit, véhicules, stock… — sont appelés ICI, dans la page), `gesamtPruefen(welt)`, `laufAbschliessen` (assemblage, même cache, même clé) ;
- `rechnen.js` : le pas 1 et le pas 3 (Vergleich P1) envoient `gesamtPruefen` au Worker (`laufWorker.js`, via `laufHintergrund.js`) et attendent sans tenir l'écran ; la carte des clés de la page part avec (les moteurs lisent les mêmes clés) ;
- `Fortschritt.jsx` : le rendu ne calcule plus (`laufBereit` : le cache ou rien) ; la bande « Die Woche wird gerechnet … » s'affiche tout de suite ;
- `QuellenBand.jsx` : le bandeau des sources n'a pas besoin du gros calcul ; il se lit en deux tranches hors du rendu (`echtLesenVorabSchritte`), « Die Woche wird gelesen … » le temps d'un tour ; la V1 calculée là n'est pas refaite à l'assemblage ;
- pas de Worker (vieux navigateur) ou Worker en panne : le même calcul dans la page, comme AUS — jamais de trou, jamais de 0.
AUS (clé absente ou autre chose que « an ») : `lauf` enchaîne les trois temps dans la page, dans le même ordre qu'avant ; Fortschritt, QuellenBand et rechnen gardent leur appel d'avant (branche de repli) ; personne n'appelle le Worker. Banc : l'empreinte complète de `lauf` (Set/Map compris) = celle de l'ancienne formule, trois tailles.
Mesures (à sec, vite local, Chromium, CPU ×1 ; 12/36, 30/90, 60/180 Kästen/Personen) — AUS → AN :
| Größe | längste Aufgabe | Band sichtbar | erstes Ergebnis (Lage) | gesamt | Text am Ende (Empreinte) |
|---|---|---|---|---|---|
| klein | 342 → 0 ms (keine > 50 ms) | 344 → 12 ms | 344 → 395 ms | 791 → 726 ms | 8e079265 = 8e079265 |
| voll | 893 → 0 ms (keine > 50 ms) | 895 → 12 ms | 895 → 868 ms | 1920 → 1698 ms | 9f78dc56 = 9f78dc56 |
| gross | 3109 → 157 ms | 3112 → 11 ms | 3112 → 2668 ms | 5470 → 4734 ms | bf652af5 = bf652af5 |
CPU ×4 (ralenti CDP, qui ne freine QUE le fil de la page, pas le Worker — chiffres AN donc flatteurs pour le moteur) : plus longue tâche AUS 1590 / 4029 / 13188 ms → AN 80 / 209 / 601 ms ; Lage AUS 1696 / 4193 / 13403 → AN 659 / 1471 / 4007 ms ; écho clavier p95 AN ≤ 44 ms (AUS jusqu'à 8 s).
Reste : gross, premier vrai résultat à 2,7 s (CPU ×1) — c'est le temps du moteur lui-même dans le Worker (≈ 2,3 s), l'écran reste libre pendant ce temps (écho clavier p95 16 ms). Le descendre sous 2 s demande d'accélérer le moteur (personal/motor `konflikt`/`score`/`passt`, ziel/loeser) : hors de ce lot.
Ce qui calcule encore au rendu, hors de l'écran Krise mesuré : les lecteurs directs de `lauf` (Lage, Meine Signale, Josan) — inchangés (ils relisent le cache une fois rempli).
Allumage : `value || jsonb_build_object('perf:lauf_worker_1218','an')`. Retour : `'aus'`. Aucune migration. Paie : graphe de lauf (54 modules), de rechnen.js (61) et du Worker vérifiés sans aucun fichier de la liste paie.
Banc : `src/modules/v2/anschluss/__tests__/perf-lauf-worker-1218.test.js` (AUS = octet, AN = même résultat via aller-retour cloné, repli, gardes) ; navigateur : `node scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs --trocken --cpu 1 --worker an`.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Entscheidung COORD 01:07: als allerletzte Clé (14.16), nach den Edge-Logs.
- **Profil** : jedes Profil mit « Plan prüfen » (V2-Woche): die Seite blockiert nicht mehr beim Rechnen.
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
