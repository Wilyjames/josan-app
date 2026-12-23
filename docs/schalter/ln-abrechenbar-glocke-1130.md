# Interrupteur `ln:abrechenbar_glocke_1130` — LN accepté → « abrechenbar » au LN-Management

Nuit du 30.11.2026, lot L3 vague 2 (C10-LN, étape 6a). Client seul. `"an"` = allumé ; sinon AUS. Décision du coordinateur : c'est le lnb qui facture.

- AN :
  - `akzeptieren`, `alsErhalten` ou `boxAkzeptieren` d'un Kasten sans RE envoie `ln_abrechenbar` à `dispo:lnb`, id `ln-abrechenbar:<clé>`, avec un ziel sur le LN ;
  - « RE setzen », Rechnung zugeordnet (`setRechnung`), le refus ou la reprise de l'acceptation la retirent.
  - 23.12. (P4) : un LN document accepté au Postfach (« Annehmen ») sonne pareil, une cloche par Kasten encore sans facture ; « Korrektur » ou « Annahme zurücknehmen » la retire.
- AUS : rien.
- Code : `src/modules/ln/abrechenbarGlocke.js`, `hooks.js`.
- Banc : `src/__tests__/nuit-1130-l3/v2-3-abrechenbar-glocke.test.jsx` (rouge 2/4 → vert 4/4).
