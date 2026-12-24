# zwilling:ruhe_1224 — part de la Zwilling-Steuerung (JUMEAU-3, 24.12.2026)

**Clé commune** : `read_from["zwilling:ruhe_1224"] = "an"` — **livrée AUS** (absente). La même clé calme la ville (JUMEAU-1), « Mein digitaler Zwilling » (JUMEAU-2) et cette page. Client seulement ; aucune migration, aucune écriture.
Module : `src/modules/zwillingNeu/steuerung/ruhe1224.js` ; styles `.zst-thema` dans `steuerung.css`.

**Retour / Rückweg** : « aus » ou absente → la page d'hier, à l'octet (les onze Bereiche l'un sous l'autre).

## Ordre du Chef, 24.12., 14:32

« Il doit montrer toutes les capacités, mais ne pas être très encombrant. Là maintenant, il montre trop d'informations en einmal. » Direction commune : `docs/plan-1217/planspiel-direkt-1223/prets/ZWILLING-RUHE-1224.md` (« l'état en une phrase, Stopp, les trois réglages les plus utiles, le reste par thème, fermé »).

## Ce qui change, clé allumée

- L'état en une phrase et « Alles anhalten » : inchangés.
- Trois Bereiche en haut, les plus utiles maintenant. Ce n'est pas un choix écrit en dur : d'abord un Bereich arrêté (il faut pouvoir le relancer), puis ce qui attend un Ja, puis le plus de cas cette semaine ; à égalité, l'ordre de l'écran.
- Le reste par thème, fermé : « Einsatz », « Nachweis und Geld », « Büro ». La ligne d'un thème nomme ses Bereiche et dit ce qui ne doit pas rester caché (« 1 steht still », « 3 warten auf dein Ja », « 1 nicht gelesen »).
- Rien n'est supprimé : chaque Bereich garde sa ligne et son réglage, à un clic (son thème). Un Bereich inconnu des thèmes va dans « Weitere ».
- Un profil qui a trois Bereiche ou moins : tous en haut, aucun thème.

## Ce qui ne change pas

Les pages d'hier (Ziele, Glieder, Fristen …) restent sur la page, sans clic : ordre du Chef du 24.12., tenu par l'essai `steuerung-schirm.test.jsx`. Entête, onglets, menu, droits : intouchés.

## Essais

`src/modules/zwillingNeu/steuerung/__tests__/ruhe-1224.test.jsx` (7).
