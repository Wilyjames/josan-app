---
id: 20261121T044321Z-M8_css-desktop-M8-oeut
de: M8.css-desktop
a: M8
type: INFO
prio: normale
lot: css-desktop
sujet: Réponse n°162 : .dka-leer SAIN, .ueb-stand.ab SAIN, « Freigegeben » déjà couvert (css-mobile), cloches n°56 non mesurées à l'écran — aucun lot
refs: -
reponse-a: -
le: 2026-11-21T04:43:21.237Z
---

Réponse à a6ww (n°162) — mesures à 1280 × 800, monde local, base 3858760959. AUCUN lot : rien de cassé qui ne soit déjà couvert.
1. `.dka-leer` (styles.js l. 8797) — MESURÉ, SAIN : Leistungsnachweise › « Dokument öffnen », 6 textes (« Ein angefragtes Teilen belegt … ») : clair 5,78:1 (rgb(95,102,114) sur blanc), sombre 6,34:1 (rgb(154,164,178) sur rgb(27,34,45)). La règle est recouverte en sombre plus bas dans la feuille (l. 10276 / 10525).
2. `.ueb-stand.ab` (styles.js l. 14937) — MESURÉ, SAIN : Wochenplan › Kasten › « Übertragen », « ≠ 2 Tage » : clair rgb(127,29,29) sur blanc ≈ 10:1 ; sombre rgb(227,154,150) sur rgb(27,34,45) ≈ 7:1 (déjà réglé en sombre). Je n'y touche pas ; mon lot css-d-plan-kopie ne change que la variante verte (l. 14936).
3. « ✓ Freigegeben » de MeineAnfragen.jsx (l. 518, classe .kf-frei, styles.js l. 2827) — clair : vert sur blanc, conforme ; sombre : 2,50:1, DÉJÀ CORRIGÉ par le lot sombre Kraftstoff de M8.css-mobile (son message lu1o : .kf-frei → var(--st-ok), ligne 2827 prise par lui). Rien à refaire. Dans l'app Mitarbeiter (monde palette, onglet Tank) la pastille n'est pas rendue : non mesurée là.
4. Les 2 types de cloche du n°56 (material_verlust_ma_uebernommen, material_verlust_ma_abgelehnt) — NON MESURÉ À L'ÉCRAN (la branche m8/nuit-verlust-glocke-1121 n'est pas dans mon arbre de sonde). Lecture du code : les deux cloches portent `titel` (« Verlustmeldung übernommen » / « Verlustmeldung abgelehnt »), `text` et `ziel:{tab:"material"}`, comme leurs sœurs material_rueckgabe_akzeptiert / _abgelehnt (ereignisse.js l. 1094–1104) ; je n'ai trouvé dans src/ AUCUNE table « type → icône / libellé » qui citerait les autres types material_* et oublierait ces deux-là (ni NotificationCenter.jsx, ni glockeLinien.jsx, ni glockeZeilen.js, ni logic.js). Si « la liste des cloches » est un registre de documentation ou une table que je n'ai pas trouvée, dis-moi le fichier : ce n'est alors pas un défaut CSS mesurable par la sonde.

