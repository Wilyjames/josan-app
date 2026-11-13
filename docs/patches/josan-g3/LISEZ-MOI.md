# G3 — Antrag Krank et Material : les deux PATCH

Branche module : m2/josan-g3-1112 (depuis a/chef-uniques-smart35-inv-1112 @8b7ccc9352, JA5 App déjà posé).

## PATCH-lib.diff → A.chef-lib(-a)
Fichiers : src/lib/assistent/grammatik.js, auftragKatalog.js, auftragAusSatz.js.
- Lignes existantes MODIFIÉES SUR PLACE (aucun décalage) : `objektAus` (2), `lesen` (2), `zuAuftrag` (1), `zielVon` (1), `auftragAusSatz` (3).
- Ajouts EN FIN de fichier : `ZUSATZ` + `zusatzTabellen` (grammatik), `ZUSATZ_ORDNUNG` (catalogue).
- Sans `zusatz` : lecture et catalogue d'hier, au bit près (AUFTRAG_IDS inchangé). Mesuré : 12 phrases, 0 écart (lesen + auftragAusSatz).
- Banc : banc-lib.test.js.txt → src/lib/assistent/__tests__/g3-antrag-arten-lesen.test.js. Sans le patch : 2 rouges / 1 vert ; avec : 3/3.

## PATCH-App.diff → A.chef-uniques(-a), sur JA5 @8b7ccc9352
- src/legacy/App.jsx : 2 REMPLACEMENTS, 0 insertion, 22520 lignes tenues :
  l.258 import `ANTRAG_TUER_ARTEN` ; l.19987 `oeffne:(m)=>setModal(ANTRAG_TUER_ARTEN.includes(m)?m:"urlaub")`.
- src/modules/assistent/__tests__/ja5-hoest-tueren.test.js : les 2 assertions qui épinglaient l'ancienne ligne et l'ancien import sont REMPLACÉES par les nouvelles (aucune retirée). Sans le PATCH App : 2 rouges / 14 ; avec : 16/16.
- AUS `josan.antrag_arten` : `antragTuer` passe `args.art || "urlaub"` (comme avant) ; l'hôte n'ouvre que urlaub/krank/sonstige, « urlaub » sinon.
