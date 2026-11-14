# Interrupteur `read_from["lohn:sperre_failclosed"]` — P1 P27 (train 41, couloir LE-a, 14.11.2026)

Code : `src/lib/sperrLesung.js` (neuf ; `SPERRE_FAILCLOSED_SCHALTER`, `sperrSicher`, `sperrLesen`), `src/modules/abschluss/repository.js` (`istGeschlossen`, `sperrStand` en fin de fichier). La garde du Büro-Abschluss (`lohn/buero.js`) est écrite par le couloir LM (M3.app37) sous la même clé.
Banc : `src/__tests__/t41-le-a/p27-sperre-failclosed.test.js` (①–④ EIN, ⑦ AUS). Source : fix/k3-sperre-failclosed @de6bf0a54f (Audit 17-M4, 16-K5).
Aucune migration. Côté client seulement.

## Ce que c'est
`istGeschlossen(monat)` — la question que posent les gardes de la maison avant d'écrire quelque chose de daté — lisait le Monatsabschluss avec `sGet` : une lecture tombée (401, délai, 5xx) rendait le repli `{}`, et un mois clos se lisait OUVERT.

## AUS (défaut)
`istGeschlossen` d'avant, mot pour mot (`kv.fuerMonat`). Rien d'autre ne change.

## EIN
- Le mois est « zu », « offen » ou « unbekannt ». Seul « offen » ouvre : une lecture qui n'a pas atteint le serveur (ni `frischGelesen`, ou `leseFehlerFuer` — la même certitude que H3 `monatSicherGelesen`) → « unbekannt » → `istGeschlossen` = true.
- Hors ligne (navigator.onLine === false), le dernier état connu fait foi.
- Le doute se voit : `console.warn` + événement `josan:sperre-unbekannt` ; `abschlussRepository.sperrStand(monat)` le rend à qui veut l'afficher.

## Qui perd quoi
Tout profil qui écrit dans un mois : pendant une panne de lecture du verrou (en ligne), l'écriture datée est refusée comme pour un mois clos, au lieu de passer. Rien ne change quand la lecture aboutit.

## Basculer
`… value || '{"lohn:sperre_failclosed":"an"}'::jsonb …` ; retour : `value - 'lohn:sperre_failclosed'`.
