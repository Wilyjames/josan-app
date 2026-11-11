# RAPPORT a/l-zero-3-1111 (A.l-zero, lot 3, EXPRESS)

Base : prod @3b3815f013 (32e). J'y ai fusionné a/l-zero-1111 @ecf454f730, mon lot 2, relu PROPRE sur 32e mais pas encore en prod. 060-F3 repose sur son interrupteur et P083-F1 sur sa correction P028-1 : sans cette fusion, le train aurait eu un conflit.

## Fait

### 1 · 060-F3 (MAJEUR, DROIT) — montant et état d'une facture manuelle sans finanzen/ln
- Même interrupteur que P040-02 : `suche:rechnungen_nur_recht` (AUS livré). Allumé, la facture entière ne se lit plus sans finanzen ou ln, montant et « offen/bezahlt » compris.
- Banc src/__tests__/zero-p051-075/p060-f3-lupe-rechnung-betrag-ohne-recht.test.js (ex-.rouge de m2/zero-p060-f3-rouge-1111) : interrupteur ALLUMÉ → 2/2 ; ÉTEINT → 1 rouge (mesuré). Assertions inchangées.
- La fiche docs/schalter/suche-rechnungen_nur_recht.md nomme maintenant 060-F3.

### 2 · 020-F3 — la loupe parle avec les mots de la barre latérale
- globalSuche.js (boucle `schirme`) : le Ressort (`zentraleVon`, comme le fil d'Ariane NavFaden.jsx) est cherché et montré à la place du code interne du groupe NAV. Un écran hors de toute Zentrale garde son groupe, comme avant.
- L'import est posé sur une ligne existante : la ligne 144 citée par lauf4/liens ne bouge pas.
- Banc parcours-020-1111/lupe-gruppe-wie-menue.test.js (ex-.rouge, 4 rouges) : 5/5.
- **Décision (Wortlaut, concept navigation §3.3 « avec leur groupe »)** : src/lib/navigation/__tests__/n3-lupe.test.js épinglait le code interne (« planung » → sub « PLANUNG »), qui n'est plus écrit nulle part à l'écran. Il est transposé : « disposition » → sub « Disposition ». Il protège toujours « le groupe se cherche, le nom est celui du menu ». Aucune assertion retirée.

### 3 · P083-F1 / P083-F2 — dd0c95ee2 (a/l-p083), relu
- F1 (catalogue { ziel, view }) : identique à ma correction P028-1 du lot 2. Ma version est gardée (conflit résolu « ours », même code).
- F2 (fachfragen.js) : « Was ist beim Kraftstoff auffällig? » → refus « nicht_gemessen » au lieu des heures du plan. Repris par `cherry-pick -n` (sans les lignes d'attribution du commit d'origine).
- Bancs parcours-083-1111/p083-1 et p083-2 : 17/17. Les assertions des .rouge d'origine sont toutes là, l-p083 en a ajouté. Ancien fachfragen.js : 7 rouges.

### 4 · P098-5 = 068-F4 — 85cd730212 (a/l-p098), relu
- datevPnrVerweigern : `gefahr: false` (pas de 🗑 ni de bouton rouge) ; une liste vide ne plante pas ; « Zur Akte » seulement avec une cible.
- bueroPlausi.js portait déjà `gefahr: false` en prod : le banc parcours-098/datev-dialog-ohne-muelleimer entre entier, vert. Ancien datevPersonalnr.js : 4 rouges.
- p068-datev-pnr-kein-loeschdialog : introuvable sur les branches m2/ lues. Le banc p098-5-datev-verweigern-lib (de 85cd730212) couvre la part lib.

### 5 · P008-3 — demoData.js:274
- `conf:{[wKey(w1.tag,"Dorian Hellmann")]:…}` : la clé que lit la porte (minuscules). Banc preuves-1111/p008-demo-bestaetigung-schluessel : vert ; rouge sur l'ancien demoData.js.
- Le nom du banc est celui de la personne INVENTÉE de demoData.js (le banc le dit). Aucun nom réel ajouté.

### 6 · P037-F6 — startTag.js:160
- « Alle Mitarbeiter-Nachrichten gelesen » / « Mitarbeiter-Nachrichten beantworten » / « Ungelesene Mitarbeiter-Nachrichten ». Compte et porte inchangés.
- r6-p067-3-nachrichten-tuer transposé (verb nouveau ; view et zahl inchangés). p067-gf-team-browser ne cite l'ancien texte que dans un commentaire : aucune assertion touchée.
- Banc preuves-1111/p037-f6 : 3/3.

## Non fait ici
- P028-1 ② (App.jsx, gehZu muet sur un refus) : chez A.u-app2 (FAUTE …-yizh) / A.chef-uniques (07ed8e405a).
- P097-3, 020-F1 : questions ouvertes chez M2, je n'y touche pas.

## Migrations
Aucune.

## POINT D'ARRÊT
Lot 3 fait (tête 186de09b48 + ce RAPPORT). Il reste la série large et le RENDU.
