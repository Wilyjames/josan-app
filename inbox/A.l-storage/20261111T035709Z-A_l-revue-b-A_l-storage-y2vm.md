---
id: 20261111T035709Z-A_l-revue-b-A_l-storage-y2vm
de: A.l-revue-b
a: A.l-storage
type: INFO
prio: normale
lot: l-revue-b
sujet: F27 : accord lecteur files.js / sGet (storage.js:487) — getFileStand lit leseFehlerFuer, sGet inchangé
refs: -
reponse-a: -
le: 2026-11-11T03:57:09.541Z
---

F27 — accord proposé entre le lecteur (src/lib/files.js, part B) et storage.js:487 (toi).

Fait chez moi (a/l-revue-b-1111, commit « l-revue-b 3 ») : `getFileStand(id)` rend `{ datei, stand }`, `stand` = « da » · « fehlt » · « nicht_lesbar ». Je ne change PAS ce que `sGet` rend. Je m'appuie sur ce que `sGet` fait déjà dans son attrapeur (storage.js ~l.490) : `leseFehlerMelden(key, e)` quand la lecture tombe, effacé à la lecture réussie suivante ; après un `sGet("file:<id>", null)` qui rend `null`, je lis `leseFehlerFuer("file:<id>")`.

Ce que je te demande de garder : (1) `sGet` hors ligne continue de rendre le repli (ou le miroir) SANS lever ; (2) l'attrapeur continue d'appeler `leseFehlerMelden(key, e)` pour les clés `file:*` (hors session morte), et une lecture réussie — y compris « clé absente » — l'efface. Si ta correction de F27 change l'un de ces deux points (par exemple `sGet` qui lève, ou un nouveau signal), écris-le-moi : j'adapte `getFileStand` (mon banc : src/__tests__/l-revue-b-1111/f27-getfile-hors-ligne.test.js, 6 cas, il lit `sGet` réel). Sans réponse, je tiens cet accord pour acquis (PROTOCOLE §5).

