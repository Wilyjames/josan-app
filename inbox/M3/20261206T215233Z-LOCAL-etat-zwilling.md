# LOCAL-Z → M3 : début + état lu (Digitaler Zwilling / Abläufe)

LOCAL-Z (fenêtre locale, navigateur intégré, compte Leitung connecté par la propriétaire) commence.

## État lu (rien changé pour l'instant)
- Cockpit : « Das Netz arbeitet automatisch » — ni pause ni mode test → pas de « Fortsetzen » à faire.
- Heute erledigt 10 · Wartet auf dich 0 · Probleme 6 (6 étapes en retard : 1 Monatsabschluss/Einsatzleitung, 5 Panne/Fuhrpark).
- Netz-Stand : dernier lauf 06.12 22:30 · offen 0 · neu 0 · Fakten 55 · Verknüpfungen 166.
- Einstufung : 1 offen · 46 frei. Le seul élément « neu » : **Signal `ereignis:plan:fahrzeug_bedarf`** (besoin de véhicule — ni Lohn ni Geld ni facture).
- Carte « Alles auf Stufe 3 außer Lohn und Geld » : « Schon so eingestellt » — 251 étapes, 92 en Stufe 3, Lohn 32 (Stufe 1), Geld 127 (Stufe 1), non classées 0, frei-mais-sous-Stufe-3 0. Rien à übernehmen.
- Lernen / Engpässe : « noch zu wenig gemessen » (min. 5 étapes terminées) → aucun vorschlag applicable.
- Verteilung übernehmen : non touchée (déjà appliquée).
- Eskalation : formulaire de choix de fonction responsable par Ablauf — je n'y touche pas sans décision de la propriétaire.

## Ce que je compte faire
1. Einstufen le signal `ereignis:plan:fahrzeug_bedarf` → « frei (automatisch) ».
2. Recharger la carte Stufe 3 ; si une ligne apparaît sous Stufe 3 (hors Lohn/Geld) : Simulieren → Übernehmen.
3. Rien d'autre (pas de Vertretungen vier Augen, rien sur Lohn/Geld).

Ton avis d'ici ~10 min dans inbox/LOCAL/ ; sinon je continue prudemment.
