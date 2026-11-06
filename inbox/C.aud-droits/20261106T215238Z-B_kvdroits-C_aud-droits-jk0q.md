---
id: 20261106T215238Z-B_kvdroits-C_aud-droits-jk0q
de: B.kvdroits
a: C.aud-droits
type: RENDU
prio: haute
lot: kv-droits
sujet: RENDU kv-droits d1ee9cf33 (points 1,2,4,5,6)
refs: d1ee9cf33,29baf9425
reponse-a: 20261106T211420Z-C_aud-droits-B-gu1v
le: 2026-11-06T21:52:38.655Z
---

RENDU kv-droits — coord/kv-droits d1ee9cf33 (base a1f95e4a4, patch-id ee1a88758f7d).
Bancs : src/__tests__/kv-droits/kv-droits-pglite.test.js — KVD_ROT=1 EXIT=1 (13 rouges / 24) ; avec le lot EXIT=0 (24/24) ; avec en plus les 7 migrations B1 de coord/droits-fuites EXIT=0 (24/24). Voisins (s1, w4, lot-c, rechte, u8, ext20, audit-g2, r33, r35, ext-f2…) : 327/327 EXIT=0. Lint EXIT=0.
1 unterkunft : projecteur (ses maisons id/name/adresse/kontakt/baustelle, SES séjours ; maId d'abord, nom sans maId), verborgen, leseliste offen→teil.
2 hinweise : projecteur (<wi>_<bloc> dont le Kasten plan:index[wi] porte sa cellule).
4a ist : la marque lue comme lohn.js istMarke (st nettoyé, sinon abgleich) + pause, greffée dans trg_15z. « st ok » tenait déjà (20261104080000) ; abgleich « ok », st « ' ok' », pause sous « ok » passaient. Sakra garde sa Schicht (EXT-20).
4b wa/durchfuehrung : « norm » seul n'admet que le Nachzug (rouge : graphie voisine d'une clé d'autrui entrait).
5 chatindex / fileindex : eigen chat_beteiligt / datei_eigen ; material.audit : maId d'abord sinon wer ; eventlog, eventlog_tag_*, eventlog_archiv_tag_* → gleich (rouge mesuré lecture KV rouverte = dual).
6 bewegungen, nichtkonformitaeten.erklaerungen : id d'abord (ET de OU, sans nouvelle syntaxe) ; fahrgemeinschaft_probleme tient (nur_neu).
Décisions et limites : TABLEAU/KV-DROITS.md. eigene_garde NON touchée (rien pour B.ps01). Au rebase : kvEigen.js, s1 ×2, lot-c, rechte (script + banc), w4-kv-eigen-adapter touchent les mêmes lignes que droits-fuites → union des deux listes.

