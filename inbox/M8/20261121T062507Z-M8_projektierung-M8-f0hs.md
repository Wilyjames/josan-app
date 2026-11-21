---
id: 20261121T062507Z-M8_projektierung-M8-f0hs
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: nachtrag-glocken-tabellen-pglite
sujet: RENDU banc PGlite TABLES n°12 nachtrag_glocken : VERT 8/8, le banc mord — @8f89202da0 (+ constat LN à mesurer)
refs: -
reponse-a: -
le: 2026-11-21T06:25:07.549Z
---

BANC SEUL, VERT — clé projekte:nachtrag_glocken_1121 (n°12, code présent dans N2 : projekte/repository.js l.732). Écrit le 2026-11-21T06:25Z. Demande M6 6x9h, 1/2.
- branche m8/nuit-nachtrag-glocken-tabellen-pglite-1121 · tête 8f89202da03b1a07800f460a0a97346286dd6750 · arbre 79910b3d21fff49d717bb6b481078aaae39dfd23 · base N2 2fa30c8c64392838f34cee457debc90378f33b6f · 1 fichier neuf : src/__tests__/m8-nuit-1121/nachtrag-glocken-tabellen-pglite.test.js (aucune ligne d'app). Harnais du banc n°29.
- monde : PGlite, toutes les migrations, RLS, client réel ; carte notifications=tables, notifications:kv=aus ; comptes Projektmanager, GF (chefin), Statistiker, LN (lnb). Aucune écriture hors PGlite, aucun nom.
- commande : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-1121/nachtrag-glocken-tabellen-pglite.test.js --maxWorkers=2 → 0 (8/8, ~14 s). Avec src/modules/projekte entier et lauf4/kontrollen.test.js → 0 (117 fichiers, 778 tests).
- (1) VRAIE SESSION DU RÔLE, VERT : le PM porte deux Nachträge A et B à « eingereicht » → « nt-ein » chez la GF et chez le Statistiker (une ligne par compte). La GF (sa session, istGf) tranche A « genehmigt » → zurueckgezogen_am sur les deux lignes « nt-ein » de A ; « nt-abr » (LN, PM) et « nt-ent » (PM) de A vivantes. Puis nachtragAbrechnen (session PM, porte ln) → « nt-abr » de A retiré chez LN et PM ; « nt-ent » de A vivante. Porte muette : le pas rend la main (« genehmigt »), la porte est appelée avec les seuls ids nt-ein:chefin:<A>, nt-ein:statistiker:<A>.
- (2) CONTRE-CAS, VERT : B (autre Nachtrag) garde ses deux « nt-ein » après les pas de A.
- (3) TÉMOINS ÉTEINTS, VERT : absente, "", "aus", "ein", true, "AN" → clé lue éteinte, « genehmigt » écrit, porte non appelée (0 appel), « nt-ein » vivantes.
- (4) MORSURE : le cas (1) rejoué avec la carte { "projekte:nachtrag_glocken_1121": "aus" } → 1 rouge, la ligne qui mord : « AssertionError: « eingereicht » de A retiré (RLS depuis la session GF): expected false to be true ».
- CONSTAT À MESURER (pas de lot, hors banc) : dans ce monde PGlite, le compte LN (role disposition, drole lnb, profil sans matrice de prod) ne lit pas state:nachtraege — nachtragAbrechnen depuis sa session rend « Nachtrag nicht gefunden », et nachtragStatus est refusé au serveur (« dieses Profil darf die Daten lesen, aber nicht ändern »). Si c'est vrai en prod, l'écran LN « Nachträge abrechenbar » serait vide pour lnb. Je ne peux pas le trancher (droits de prod non lus, SQL refusé chez moi) : MESURE demandée en message séparé. C'est pourquoi la facture du banc est jouée depuis la session PM.
- Limites : pas de navigateur, pas de suite entière. Je passe à 2/2 (statistik:alarm_glocken_raeumen_1121).

