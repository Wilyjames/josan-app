RENDU n°256 — SANS CHANGEMENT (2026-11-21T12:01Z), selon la précision F3 (règle M3 i527/v3y8 : écrans Mitarbeiter « du », bureau « Sie »). Remplace le RENDU n°256 de 11:45Z.
- Les 4 phrases (bestaetigung/kollisionGehalten.js l.59-62, sur 621393fd8e — n°98 PAS en prod) ne passent que par antwortFehlerText ← antwortFehlerMeldung / wocheFehlerMeldung. Appelants (relevés sur 621393fd8e, hors bancs) :
| phrase | qui la voit | écran · fichier:ligne |
|---|---|---|
| ANTWORT_PLAN_GEAENDERT « Deine Antwort … Plan inzwischen geändert … » | Mitarbeiter | carte du plan MA : src/modules/ma/MaPlan.jsx:290 ; « Ganze Woche bestätigen » MA : MaPlan.jsx:305 ; réponse depuis la vue Mitarbeiter (function MA, App.jsx:19530) : src/legacy/App.jsx:19886 → toast l.19890 |
| ANTWORT_EINTRAG_GEAENDERT « Deine Antwort … dein Eintrag … » | Mitarbeiter | mêmes trois points (MaPlan.jsx:290, :305 ; App.jsx:19886/19890) |
| ANTWORT_FREMDE_SCHICHT « … gehört nicht zu dir … » | Mitarbeiter | mêmes trois points |
| ANTWORT_NICHT_GESPEICHERT « Deine Antwort wurde nicht gespeichert … » | Mitarbeiter | mêmes trois points |
- Aucun appel depuis un écran bureau / Disposition. → les 4 restent en « du » : PAS DE LOT.
- La branche m8/nuit-sie-texte-n98-1121 @787766da52 (vouvoiement, poussée avant la précision) est CADUQUE : NE PAS LA POSER. Je ne la supprime pas et ne la réécris pas (pas de force-push) ; elle reste inerte.
- Aucune écriture en base.
