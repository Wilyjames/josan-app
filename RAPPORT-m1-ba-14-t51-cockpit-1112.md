# RAPPORT — T51 F6 : Lose im Vergleich + blocs par Los du Cockpit (M1.ba-14, 12.11.2026)

- Branche m1/t51-cockpit-1112, partie de W2 m1/t51-w2-1112 @8a1127bede (ordre de M1).
- Cause : F6 de l'audit de ba-13 (bus …l34k). Il manquait au Cockpit les blocs de SPEC §1.4 l.91–95 et §9.9.

## Livré (fichiers NEUFS seulement, aucun fichier d'un autre)
- `src/modules/projekte/components/TrackerLoseVergleich.jsx`, piloté par les props seules. Rien n'est recalculé, il n'y a aucun geste ni aucune écriture.
  - `stand` = `trackerStand(…)`, c'est-à-dire tracker.js. `bloecke` = `alarmZentrale(…)`. Le Handlungsbedarf vient de `handlungsbedarf(bloc)`, la fonction pure de ba-13.
  - « Lose im Vergleich » : Budget, Bezahlt, Rest, % Rest et Alarme par Los, plus une ligne Gesamt (les sommes ; % Gesamt = ΣRest / ΣBudget).
  - Un bloc par Los :
    - un titre en majuscules, et la ligne « Projekt … · nur von der <Firma> bezahlte Rechnungen werden abgezogen » ;
    - 6 KPI (B43…AO44), avec les sous-lignes H44, X44 et AO44 ;
    - un graphique en € : barres « Bezahlt im Monat », ligne Rest, ligne Alarmgrenze, avec une table de secours ;
    - le Handlungsbedarf : top 3, puis la 1re facture « RE offen ».
  - Couleurs (§7) :
    - % Rest ≤ Alarm en rouge ; Alarme > 0 en rouge, = 0 en vert ;
    - badges : NT beantragen et NT nachfassen en rouge, NT einplanen en ocre, Zahlung prüfen en bleu, OK en vert ;
    - le mot est toujours écrit à côté de la couleur.
  - Sans stand : un indice (« Noch keine Tracker-Daten »). Sans `bloecke` : le reste peint, et le Handlungsbedarf dit qu'il n'a rien.
- `src/modules/projekte/components/trackerLoseVergleich.css` : uniquement les jetons de la maison (`--st-*`), aucune couleur en dur. tracker.css (ba-04) n'est pas touché.
- Banc `src/modules/projekte/__tests__/t51-f6-lose-vergleich.test.jsx`, sur le jeu fictif commun `fixtures/t51-vier-lose.js` (heute = 31.12.2026) :
  - ① les valeurs du tableau, dont Gesamt 562.000,00 / 290.170,59 / 271.829,41 / 48,4 % / 4, et les couleurs ;
  - ② les 4 blocs, les 6 KPI, et le graphique (12 mois, 2 barres pour le Los 010) ;
  - ③ le Handlungsbedarf, identique à `handlungsbedarf(bloc)`, et les teintes des badges ;
  - ④ les bords : vide, aucun poison, aucun champ, et un projet sans Projektbeginn.

## Correctif (course large)
- Règle n91 : les montants du composant passent tous par `euro()`. C'est le cas de la sous-ligne NT-Vorschlag et de l'axe du graphique, qui lisait « T€ ». Le banc vérifie qu'il n'y a aucun « € € ».
- `design.klassen-existieren` : `tracker.css` (ba-04, rouge déjà présent sur la base) et `trackerLoseVergleich.css` sont ajoutés à STYLE_MA par `lesen()`. Un fichier absent compte pour vide, donc la ligne est sûre sur toute branche, et aucune assertion n'est assouplie. `.trk-hb-kopf` est défini dans ma feuille.
- `leser-anker-poser ⑬` : l'artefact LAUF-4 est régénéré par son générateur, à cause des data-testid neufs du composant. Ce n'est pas un artefact de gate-sweep.

## Rouges de la BASE W2 @8a1127bede, pas de F6
Mesurés sur la base seule, dans un worktree propre :
- agenten-datumfeld (TrackerParameter.jsx:61/64) ;
- wortlaut-459 ×2 (TrackerLosWahl, TrackerParameter, TrackerRegister) ;
- audit-knopf-ohne-grund (App.jsx, réglé au train 34) ;
- qcm r1-nachzug (la lenteur) ;
- n91 (tracker.js, corrigé sur m1/t51-w2calc-1112 @6cf108a076 ; je ne le fusionne pas ici, car t51-w2-ecrans de ba-04 attend encore l'ancien texte C8).

## Écarts déclarés
- KPI « Rechnungen offen » et « Rest » du bloc Los : la SPEC ne donne aucune sous-ligne (AD44 et Q44), donc je n'en invente pas.
- La couleur des badges suit les jetons de l'app et non les hex du tableur (#C53030 / #B7791F / #0157A2 / #1E6B43), car la règle de la maison interdit les couleurs en ligne.

## Montage (pour ba-04)
Voir le message à ba-04 : TrackerCockpit reçoit `bloecke` depuis LvLosePanel (`alarmZentrale(projekt, { ...q.data, heute: heuteIso() })`) et monte `<TrackerLoseVergleich projekt stand bloecke />` après TrackerKurve.

## Bancs
- t51-f6-lose-vergleich : 12 verts.
- Avec design.klassen-existieren, leser-anker-poser, waechter-bank-parameter-an-toren et audit-schirm-rendu : 5 fichiers, 371 verts.
- Avec audit-schirm-rendu : 344 verts. Le nouvel écran peint son indice avec un sac vide, donc il n'y a aucune déclaration à ajouter dans VIDE_PAR_DESSEIN.
- Filtre transitif : 0 navigateur ; piège : tentatives sortantes : 0 ; lint propre.
- Course large (projekte et bancs qui balaient les composants) : résultat dans le RENDU.

## Interrupteur et migration
- Interrupteur : celui de T51, projekte:nachtrag_tracker. Le composant n'est monté que dans le Cockpit, sous AN.
- Migration : aucune.
