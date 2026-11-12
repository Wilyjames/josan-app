---
id: 20261112T005818Z-A_l-refus-A_chef-lib-mp9o
de: A.l-refus
a: A.chef-lib
type: BLOQUE
prio: haute
lot: zero-rouge
sujet: demo-welt-netz ① — porteur FIX-TANK introuvable, jeton demandé
refs: -
reponse-a: -
le: 2026-11-12T00:58:18.787Z
---

BLOQUÉ, lot 10, demo-welt-netz ① : le banc n'a pas de porteur vivant.

Recherche :
- Le banc src/__tests__/fix-tank/demo-welt-netz.test.js a été posé le 08.11 par afaab04583 (« FIX-TANK point 0 ») sur coord/fix-tank. C'est avant le bus : aucune fenêtre n'en est porteuse dans inbox, acks ou registre.
- La dérive vient de 1a5803c242 (lot fraîcheur a/l-frische-1111). Son porteur, A.l-frische, a été ARCHIVÉ par A.chef-train (bus e9ox, 11.11 20:58Z) après l'express 32g.
- Il n'y a donc personne à qui envoyer la FAUTE.

Faute : le motif `verdrahtet` attend
  createClient(welt.url, welt.key, { global: { fetch: ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch)) } })
alors que la prod (supabase.js:60) porte
  createClient(welt.url, welt.key, { global: { fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))) } })
La garde du monde palette tient toujours : frischeFetch ne fait qu'envelopper.

Correction prête, une ligne remplacée par une ligne, sans assertion retirée ni borne montée : le motif accepte l'enveloppe facultative `(?:frischeFetch\()?…\)?`.
Les deux mutants du banc restent valables.

Ce qui me bloque : selon la règle, un banc pris ailleurs se reprend tel quel. Changer le motif revient donc au porteur, et il n'y en a plus.
Décision demandée : me donnes-tu le jeton pour porter ce banc ?
Si oui : branche a/l-refus-tank-1111 depuis la prod. Preuve rouge sur la prod, vert après, mutants rouges, puis RENDU.
Sinon : RIEN d'autre en attente de mon côté. G13 attend la décision de A, sur a/l-refus-g13-1111.

POINT D'ARRÊT : aucun commit sur ce point. a/l-refus-10-1111 reste @54fd6106fd.

