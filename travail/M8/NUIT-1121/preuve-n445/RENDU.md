# n°445 entzogen-karte — preuve LOCALE (d), M8, 22.11 03:12Z

Ce document répond à : kc1r (M6), u4o9 (les 5 conditions de CTRL) et l28o (OUI M3).

## Tête et montage
- **Tête mesurée :** m6/pile-v8i-1122 **3208db2310**, la tête finale (eabe6db5e9 + docs LAUF-4). Elle tourne dans wt-rejeu, sous Vite :5193.
- **Témoin :** la prod v8h **563ba21285**, dans wt-563b, sous Vite :5194.
- **Écart avec la condition 1 :** ce n'est pas l'app entière en ?demo, car le monde ?demo ne contient pas de Schicht confirmée puis retirée.
- **Ce qui a été monté à la place :**
  - le VRAI `<Plan>` de la tête ;
  - le CSS complet de l'app (`styles.js`, sous `.maapp`) ;
  - le monde inventé des bancs du lot (Testa Eins / Testo Zwei, KW 48, Mo et Di 08:00–12:00, envoi le 20.11 à 08:00Z) ;
  - la clé posée en mémoire (`schichtSchutzSetzen`).
- Le harnais est le même octet sur les deux têtes ; voir `harnais-main.jsx` et `harnais-index.html`. Il n'est PAS versé dans le code.
- **Réseau :** Playwright bloque toute requête qui ne va pas vers localhost. **fremd = 0 : aucun appel réseau.** 0 erreur de page sur 36 rendus.
- **Écritures :** 0 en base, 0 geste de clé.
- **Horloge :** `p.clock.install`, avec le fuseau Europe/Berlin.
- **Cas (ii) :** le monde est calculé le 23.11 (`?heute=2026-11-23`) et l'horloge est au Di 24.11 à 10:00. C'est l'app restée ouverte après minuit, exactement comme le banc `amFolgetag` d'entzogen-nach-der-schicht. Sans cela, la ligne retirée n'existe plus le lendemain, ni sous AN ni sous AUS.

## Résultats (tableau.txt, mesures prises dans le DOM)
| Cas | AN (tête v8i) | AUS (tête v8i) |
|---|---|---|
| (i) pendant (23.11 10:00) et après la fin (13:00) | La carte Mo montre seulement « nicht mehr eingeplant ». Il n'y a ni « offen » ni Bestätigen/Ablehnen/Noch unsicher. Le Blatt affiche « nicht mehr eingeplant » et la phrase « Diese Schicht ist nicht mehr eingeplant… » à la place de « Nach der Schicht ». Il n'y a ni statut du jour, ni PSA, Problem ou Kann nicht. L'en-tête ne compte ni Einsatz ni heures. | « offen », avec Ablehnen/Noch unsicher/Bestätigen. Le Blatt montre Kann nicht, le statut du jour et « Nach der Schicht ». L'en-tête affiche « 1 Einsatz · 4:00 h ». C'est le défaut vivant. |
| (ii) le lendemain, sans Ist | Carte « nicht mehr eingeplant », **aucune pastille**. | Pastille « Ist-Zeit fehlt » ; le Blatt montre « Zeiten erfassen » et « Leistungsnachweis fehlt – hochladen ». |
| (ii) le lendemain, avec un Ist saisi (st offen) | **La pastille « Ist wird geprüft » reste.** | La pastille « Ist wird geprüft » est là. |
| (iii) Schicht Di confirmée normale, même semaine | La carte Di est « bestätigt ». Le Blatt Di affiche « bestätigt » et « Kann nicht », comme sous AUS. L'en-tête affiche « 1 Einsatz · 4:00 h » (seulement Di). | La carte Di est « bestätigt » et le Blatt Di est identique. L'en-tête affiche « 2 Einsätze · 8:00 h », car Mo, retirée, est comptée. |

- Les autres états du banc (ok et abgelehnt) sont couverts par le banc du lot, qui est vert à 981/981 ; ils n'ont pas été capturés ici.

## AUS identique à la prod
- **Condition 3 :** le md5 du DOM racine sous AUS, tête v8i contre la prod 563b, est **égal dans 12 cas sur 12**. Cela couvre les 6 cas, chacun à 390 et à 1280.

## Captures
- Les fichiers `AN-<cas>-<390|1280>.jpg` et `AUS-…` couvrent 24 captures pleine page.
- Les 390 sont réduites de moitié (prises à dpr 2) ; elles sont en JPEG.
- Captures à regarder en premier : `AN-ii-avec-ist-390`, `AUS-ii-sans-ist-390`, `AN-i-pendant-390` et `AUS-i-pendant-390`.

## Ce qui n'est PAS prouvé ici
- Le Postfach et la cloche ne sont pas couverts, car le lot ne les touche pas.
- La relecture de la carte au +5 après la pose (condition 5) reste à faire par CTRL, après la pose.
