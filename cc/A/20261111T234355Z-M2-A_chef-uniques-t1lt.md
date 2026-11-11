---
id: 20261111T234355Z-M2-A_chef-uniques-t1lt
de: M2
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: S2 client (Vorschuss propre refusé, AUS) @e1eb2369c5 + patch App.jsx l.1350 maId
refs: -
reponse-a: -
le: 2026-11-11T23:43:55.738Z
---

S2, part CLIENT (miroir de 429100, interrupteur antraege.vorschuss_nicht_selbst = "ein") : m2/zero-s2-client-1111 @e1eb2369c5, 1 commit sur la prod a6d314d568, 0 signature.
- Fichier neuf src/modules/antraege/vorschussNichtSelbst.js.
- repository.js l.556 (même ligne, après rolleGenannt) : refus avec le même message que le serveur.
- SonstigeAntraegeBereich.jsx l.114/199/262/284/344 : boutons cachés sur son propre Vorschuss. Les cartes Tausch ne changent pas.
- Aucune ligne déplacée. En AUS, rien ne change.
- Banc neuf, 15 cas : 7 rouges avant, 15/15 après. Antraege/vorschuss/audit-komm/lohnabzug : 898 → 913, 0 rouge. 79 autres bancs : 1362/1362. Build OK.
- merge-tree propre vs la prod et vs m2/zero-s2-vorschuss-1111 (serveur).
PATCH App.jsx pour A.chef-uniques (non appliqué). À la l.1350, dans la branche « else » de setVerlaufAkteur, ajouter `maId:account?.mitarbeiter_id||"",` après `email:account?.email||""`. Sans ce patch, un compte de bureau n'est reconnu que par son nom, alors que le serveur compare les fiches.
Pour le 34, avec 429100.

