# R9 LOCAL — maheute:homonym_maid_1121 — 2026-11-21T01:28:57Z — PASS (un reste nommé)

Monde : build de banc de la tête du lot (source = 59776a94bc, adresse factice), PGlite boot-bank (toutes les migrations), Chromium ; réseau hors 127.0.0.1 coupé (0 appel étranger). Carte read_from = monde de banc + les 885 interrupteurs « an »/« ein » de la carte de prod du bus (1121T0003Z, mae:client = an), sans la clé (AUS) puis clé = "an" (AN). Script : r9.mjs (ce dossier). Données du monde de démonstration (inventées) : la 2e fiche reçoit le NOM de la 1re ; aujourd'hui, Kasten « Erfunden Nord » 07:00-15:00 = 1re fiche (le compte connecté) + un collègue, Kasten « Erfunden Sued » 14:00-22:00 = 2e fiche. Écriture : dans le PGlite local seulement (app_state de la semaine ; la RPC plan_woche_schreiben a répondu struktur_geaendert, l'écran lit la copie KV du monde).

## Mesures (profil Mitarbeiter, écran « Heute »)
| état | largeurs × thèmes | héros | « Erfunden Sued » à l'écran | bande Sa 21 | « Diese Woche » | « Vor deiner Schicht » | requêtes | erreurs de page |
|---|---|---|---|---|---|---|---|---|
| AUS | 390, 1280 × clair, sombre | 1 (Nord) | 1 : carte « Weitere Schichten in deiner Mappe » | « Erfunden Nord+ » (2) | 4 Schichten | 4 offen, « PSA & Kleidung bestätigen » ×2 | 47 | 0 |
| AN | 390, 1280 × clair, sombre | 1 (Nord) | 0 : la carte tombe | « Erfunden Nord » (1) | 3 Schichten | 3 offen, PSA ×1 | 47 | 0 |

- Même nombre de requêtes AUS et AN (47), aucune écriture, scrollWidth = largeur (390 / 1280) partout.
- L'onglet « Plan » du travailleur (ma/MaPlan.jsx) ne montrait déjà que SA Schicht, AUS comme AN (règle mae:client) : c'est l'écart Plan / Heute que la clé ferme.
- TROUVÉ PAR CE R9 et corrigé dans le lot (3e et 4e commits) : sous AN, la carte « Weitere Schichten in deiner Mappe » gardait la Schicht de l'homonyme (la Mappe, lib/sakra-mappe.js, lit par le nom). Heute retire maintenant ces Schichten de la liste, sous la même clé.

## Reste (non corrigé, nommé)
1. AN : la ligne « Deine Lage — Heute: 2 Schichten » (carte de la Lage, module smart) compte encore par le nom.
2. La Mappe elle-même (lib/sakra-mappe.js → nextShifts(data, name), lib/woche.js) reste lue par le nom : Mappe Sakra, documents et Leistungsnachweis à signer de l'autre fiche. Bibliothèque partagée (LNW, calendrier .ics) : hors de ce lot.
3. « Schichten bestätigen 2 offen » : identique AUS et AN (non suivi ici).

## Captures (échelle 1, page entière)
AUS-heute-{390,1280}-{hell,dunkel}.png · AN-heute-{390,1280}-{hell,dunkel}.png · befund.json
