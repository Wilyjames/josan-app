# stammdaten:adress_vorschlag_1223 — Baustellen ohne Adresse: was schon in der App steht, wird vorgeschlagen

**Clé** : `read_from["stammdaten:adress_vorschlag_1223"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration.
Lue par `src/modules/stammdaten/adressVorschlaege.js`. Écran : `AdressVorschlaege.jsx`, en tête de `BaustellenAdressenPanel.jsx`.

**Profil** : wer Baustellen-Adressen bearbeiten darf, an den drei Orten des Panels: Stammdaten, Unterkunft, Kraftstoff › Einstellungen. Wer nur liest, sieht nichts Neues.

**Rückweg** : clé absente, illisible ou ≠ « an » → le panneau d'hier, rien n'est lu en plus. Les adresses déjà acceptées restent : ce sont des adresses normales du carnet, un humain les a validées.

**Empfehlung: an** — l'Adressbuch est vide en production, et sans adresse l'app ne connaît ni distance, ni Fahrgeld, ni besoin de lit.

## Ce que fait la clé AN
1. « N Baustellen haben keine Adresse. » avec un bouton « Bekannte Adressen suchen ». Rien n'est lu avant ce clic.
2. Pour chaque Baustelle, jusqu'à trois adresses, chacune avec sa source : « aus 4 Tankanfragen, zuletzt 12.12.2026 », « aus dem Wochenplan », « aus einem Treffpunkt ». La même adresse sur plusieurs Baustellen (dépôt, hôtel) est signalée et passe en dernier.
3. Un lien de carte dans le Treffpunkt se lit sur demande (`kurzLinkPunkt`, puis l'adresse du point).
4. « Übernehmen » écrit UNE adresse, par la porte existante (`mitBaustellenAdresse`, droit vérifié par le serveur). Jamais « tout accepter ».
5. Puis les distances des personnes déjà planifiées sur cette Baustelle : une par seconde, gardées dans `state:distanzmatrix` avec leur source (route ou Luftlinie). Il faut le droit d'écrire le plan ; sinon la ligne dit qui le fait.

## Ce qu'elle ne fait pas
- Un nom de Baustelle n'est jamais pris pour une adresse. Sans PLZ et Ort : pas de proposition.
- Une Tankanfrage avec plusieurs Baustellen ne compte que pour la principale.
- Rien ne tourne en fond ; quitter l'écran arrête les mesures, ce qui est mesuré est gardé.

## Standardwerte
Aucune valeur à régler.

## Bancs
`src/modules/stammdaten/__tests__/adress-vorschlag-1223.test.jsx`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (cette clé n'y touche pas).
