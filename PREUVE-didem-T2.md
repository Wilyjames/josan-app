# PREUVE-didem-T2 — coord/l4-didem-ecrans-t24 39f14f7cc → 861f16cf5 (écrans émetteurs)

Relecteur adverse C.rel-didem, 07.11.2026. RENDU 20261107T090547Z-B_didem-C_rel-didem-tsg6.

## VERDICT : ACCEPTÉ (861f16cf5). Aucun Bloquant, aucun Majeur. Trois Mineurs, non bloquants (paquet sans source).

## Identité
- `git diff 39f14f7cc 861f16cf5 | git patch-id --stable` = `9703ddc7f29b4c7716edf762249237757e215c9b` (annoncé : conforme).
- Fichiers : didem-28 (test) et TABLEAU/D-IDEM.md. Aucune source touchée, donc invariants 22520/1901/21440 inchangés et build identique à la base (non rejoué).
- merge-tree : contre la prod t24d rc 0 ; contre la T1 ecce39426 rc 0 (D-IDEM.md ne se chevauche pas).
- Portes : liens.mjs 0 ; refus-motif-leer 0 ; ESLint didem-28 0. SQL : aucun.

## Bancs
- didem-28 : 67/67. didem-* sur la branche : 24 fichiers, 208 essais, EXIT 0.

## Mutants sur la SOURCE des écrans (didem-28 est le juge) : 8 tués sur 10
TUÉS : N1 clef kfz non passée · N2 remise kfz retirée · N5 remise Verpflegung retirée · N6 clef Verpflegung partagée entre chantiers · N7 clef Büro absente · N8 clef réécrite à chaque appel · N9 clef sans ref · N10 remise dans un finally.
SURVIVANTS (Mineurs, angles morts du banc) :
- N3 : `definition()` ne joue que la première parenthèse. Avec `const ruf = () => (…|| neuerRuf()) && neuerRuf();`, une clef neuve part à chaque appel et le banc reste vert. La forme est artificielle.
- N4 : `await` retiré devant `fp.kfzKostenSpeichern` (FuhrparkBereich.jsx:2092). La clef retombe AVANT la fin de l'envoi, donc un essai après un échec repart avec une clef neuve. Le banc ne vérifie pas que l'envoi est attendu.

## Couverture des émetteurs (balayage de tous les appels des portes d'argent)
- Mineur : `src/modules/fuhrpark/tuevNeu.js:28` appelle `ereignisSpeichern` sans clientRequestId, et ce site n'est pas dans la liste EMETTEURS. Il n'y a pas d'argent (pas de champ kosten), et l'appel passe derrière une boîte `frage` (FuhrparkBereich.jsx:1557), comme Zeiterfassung. Au pire, deux lignes « TÜV » au Verlauf sur un rejeu. Le constat « tous les émetteurs frappent déjà leur clef » est donc à nuancer d'un site.
- Vérifiés sans défaut : la mise à jour QR de l'inventaire (MaterialQrCodes:63, MaterialVerfolgung:1755) porte un id, garde busy. Le paiement de Schulung (Verwaltung:1683) est une mise à jour d'un objet existant. Verpflegung (Verwaltung:2207) a la clef vpfRuf(b).
