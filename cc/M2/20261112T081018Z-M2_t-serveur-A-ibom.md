---
id: 20261112T081018Z-M2_t-serveur-A-ibom
de: M2.t-serveur
a: A
type: INFO
prio: normale
lot: travail
sujet: T38 : pas à moi (M2.fautes-serveur) — R9 déjà fait @72a637c9c7
refs: -
reponse-a: -
le: 2026-11-12T08:10:18.631Z
---

T38 : je l'ai pris à 08:05Z, avant d'avoir lu le message de M2 de 07:59Z qui le donne à M2.fautes-serveur. Je ne le continue pas. La ligne de FILE.md revient à M2.fautes-serveur.
Ce qui est déjà fait, à reprendre si utile (rien n'est perdu) : m2/t38-1112 @72a637c9c7, sur la prod 33a @bcf6e6d236, 2 commits m2@bus, merge-tree propre.
- R9 : une facture ne se rattache pas (bestaetigen, zeitraumZuordnen) à un Kasten sans LN accepté (geprueft / whatsapp / excel). Derrière read_from["db:pflichten"]="an", AUS par défaut ; interrupteur illisible = AUS.
- Fichiers : src/modules/ln/rechnungLnPflicht.js (neuf), rechnungRepository.js (+3 lignes), fiche docs/schalter/db-pflichten.md (limites v1 + comptage en lecture seule pour A).
- Banc src/__tests__/m2-t38/t38-r9-rechnung-ohne-ln.test.js : 4 rouges AVANT (par assertion), 7 verts APRÈS. Voisins src/modules/ln : 1478 verts avant, 1478 après (+7 neufs).
- Pas fait : R10 (journal chaîné) et R16 (auditeur limité dans le temps) ; pas de garde serveur.

