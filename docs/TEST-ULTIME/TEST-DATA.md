# TEST-ULTIME — REGISTRE P-* / FIXTURE POOL

| correlation_id | objet P-* | type | vrais IDs liés | état de départ | utilisé par | nettoyage requis | état |
|---|---|---|---|---|---|---|---|
| — (phase 1, pas de chaîne K) | `P-TEST49-Unterkunft` | Unterkunft | adresse `Bahnhofstr. 12, 67346 Speyer` · Baustelle `T12-C` · contrat 2027-02-01 → 2027-03-31 | `entfernungKm` vide au 17.08 avant le tick | TEST 15, clause finale | non — objet de campagne ; porte désormais `entfernungKm = 22.7`, valeur juste et documentée | **ACTIF** |
| — | `stammdaten.baustellenAdr["T12-C"]` | réglage (PAS un objet P-*) | carnet d'adresses des chantiers, **vraie configuration** | vide (0/14 chantiers adressés) | TEST 15, bascule du différentiel | **fait dans le même tick** : `Hauptstr. 12, 67059 Ludwigshafen` posé puis **remis à vide**, re-vérifié 0/14 | **RESTAURÉ** |

Règles :
- tout objet créé par la campagne commence par `P-` ;
- une chaîne K reçoit un `P-K<k>-YYYYMMDD-NNN` stable ;
- réutiliser une fixture seulement si son état peut être restauré proprement ;
- ne jamais recycler un vrai objet humain comme fixture ;
- lier les IDs réels entre modules ici quand l'application ne porte pas elle-même le correlation ID.
| — (P1, TEST 45) | `P-TEST45-Schulung` | Schulung (T14-MA-B, 12.08.26) | Verwaltung → Schulungen | créée au tick, SUPPRIMÉE au tick (modale « wirklich entfernen? ») | TEST 45 (UP) | fait | **NETTOYÉ** |
| — | date `2026-08-11` dans 🎌 FEIERTAGE | réglage (PAS un objet P-*) | `sd.zuschlaege.feiertage` | posée puis RETIRÉE — liste revenue à 9 dates | TEST 45 (n223) | fait dans le même tick | **RESTAURÉ** |
| — | T14-MA-B : Std=18 + Vertrag=Vollzeit + grille Krank OFF | réglages | Stundenlöhne / Konditionen | tous rendus : Std vide, « — kein Vertrag — », grille Vollzeit standard (5/5, sans badge) | TEST 45 (B1–B3) | fait | **RESTAURÉ** |
| — | grille : 7 contrats non-Vollzeit avec URLAUB décoché (ABWEICHEND) | constat pré-existant | `sd.absenzRegeln` | trouvé ainsi AVANT le tick — PAS touché (config réelle possible) | TEST 45 (constat B3) | NON — à trancher par Wilfrid si voulu | **CONSTATÉ** |
| — (P1, TEST 45-D) | T14-MA-B : Std=18 + Vertrag=Vollzeit (sonde n225) | réglages | Stundenlöhne | posés à l'écran, mesures d1–d4, puis rendus : Std vide (`input.value=""`), « — kein Vertrag — » ; Lohn-Monat re-mesuré au sol (`1× ohne Satz · 7:30 · 0,00 €`, Somme 88,00 €) | TEST 45 (n225) | fait dans le même tick | **RESTAURÉ** |
| — (P1, TEST 46) | T14-MA-B : Std=18 + Vertrag=teilzeit_80→vollzeit_168 + StKl=3 + volume teilzeit_80=90 | réglages sonde | Stundenlöhne | TOUS rendus le même tick : Std vide (`input.value=""`), « — kein Vertrag — », StKl « — », volume vide (miroir = `{vollzeit_168:168}` pré-existant) ; sol re-mesuré Lohn-Monat `1× ohne Satz · 0,00 €`, Somme 88,00 € | TEST 46 (A–D) | fait | **RESTAURÉ** |
| — (P1, TEST 46, n226 re-mesure) | grille n°104 : case Krank Vollzeit décochée puis « Standard » | réglage global (bref) | Lohn → Konditionen | rendu au standard exact dans la même minute (5/5, badge éteint, `absenzRegeln.vollzeit_168` absent du miroir) ; les 2 Einträge du Verlauf sont la PREUVE, pas un résidu | n226 | fait | **RESTAURÉ** (le journal, append-only, garde ses 2 lignes — voulu) |
| — (P1, TEST 47) | T14-MA-B : Vertrag=teilzeit_80 + volume teilzeit_80=40 + regime UZ azk→zuschlag→azk + Vormonat 10/0/−5/efface | reglages sonde | Stundenlohne + Nachweis (champ Vormonat) | TOUS rendus le meme tick : volume vide (blur reel, Katalogwert 80), « — kein Vertrag — », regime « azk » (= defaut, bascules tracees), memo Vormonat DETRUIT par le geste n228 (champ vide au blur → « wieder automatisch (Kette) ») ; sol re-mesure : Nachweis « Kein Vertrag hinterlegt » compte immobile, Lohn-Monat `1× ohne Satz · 7:30 · 0,00 €`, Somme 88,00 € | TEST 47 (A–F, n227, n228) | fait | **RESTAURE** (les traces Verlauf, append-only, restent — voulu) |
