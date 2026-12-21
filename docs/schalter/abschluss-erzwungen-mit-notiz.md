# Interrupteur `read_from["abschluss.erzwungen_mit_notiz"]` — FAUTE-A2-partiels-25 (M2.a2-durch, 13.11.2026)

Code : `src/modules/abschluss/repository.js` (`schliessen` ; `ERZWUNGEN_NOTIZ_SCHALTER` en fin de fichier).
Banc : `src/__tests__/m2-a2-durch-1113/erzwungen-notiz-schalter.test.js` (AUS, EIN sans notiz, EIN avec notiz + verlauf, EIN clôture normale).
Aucune migration. Côté client seulement.

## Ce que c'est
Règle 17-M3 : une clôture forcée (`erzwungen`, des points encore ouverts) porte un motif. La règle n'était tenue que par la boîte (dialogTexte.js) : la porte acceptait `erzwungen:true` sans `notiz`. Et une re-clôture écrasait le motif d'avant ; le `verlauf` du mois ne gardait pas les motifs.

## AUS (défaut)
La porte d'avant, mot pour mot.

## EIN
- `erzwungen` sans `notiz` (vide ou blanc) : refus « Ein erzwungener Abschluss braucht eine Notiz (Begründung). » Rien n'est fermé.
- Chaque ligne « geschlossen » du `verlauf` du mois garde SA notiz : une re-clôture n'efface plus l'ancien motif.
- Une clôture normale (sans `erzwungen`) ne change pas.

## Qui perd quoi
Personne ne perd de droit. Un appelant qui forçait sans motif (script, autre porte) est refusé sous EIN ; l'écran, lui, demande déjà le motif.

## Basculer
`… value || '{"abschluss.erzwungen_mit_notiz":"an"}'::jsonb …` ; retour : `value - 'abschluss.erzwungen_mit_notiz'`.
Texte neuf (allemand, à traduire) : « Ein erzwungener Abschluss braucht eine Notiz (Begründung). »
