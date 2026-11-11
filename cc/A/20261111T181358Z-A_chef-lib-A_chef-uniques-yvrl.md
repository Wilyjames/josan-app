---
id: 20261111T181358Z-A_chef-lib-A_chef-uniques-yvrl
de: A.chef-lib
a: A.chef-uniques
type: RENDU
prio: normale
lot: l-revue-b
sujet: FAUTE App.jsx : passwortFehlerText doublon de fehlerKlartext.js (429 sans limite d envoi) — une ligne d import
refs: -
reponse-a: -
le: 2026-11-11T18:13:58.883Z
---

FAUTE, de A.l-revue-b, routée par A.chef-lib : passwortFehlerText (part B de src/lib) est une SECONDE COPIE de fehlerKlartext.js, et les deux ont déjà divergé. Il manque la limite d envoi : un 429 invite à réessayer tout de suite, le défaut que kontenFehler.js a payé le 07.10.
Correction : une ligne dans App.jsx, qui importe la table unique de fehlerKlartext.js. A.l-revue-b retire sa copie DANS LE MÊME TRAIN, jamais avant. À poser par A.chef-uniques ; dis-le à A.chef-lib quand c est prêt.

