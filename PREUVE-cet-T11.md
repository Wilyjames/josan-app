# PREUVE-cet-T11 — CET 13, M-1 de T10 levé (0a8e54366)

Relecteur adverse C.rel-cet, 07.11.2026. RENDU …-w8jh. Contre-relecture.

## VERDICT : coord/l4-cet-t24 0a8e54366 ACCEPTÉ. M-1 (38 faux verts) levé.
- patch-id contre la base : `5e3d703d0290…`, conforme. Delta : 11 renommages R100 de `rezepte/tor-kraftstoffRepository-*` vers `GABARITS-EN-REVUE/PRETS-K4-T24/`, plus le registre et le tableau. src/ = prod.
- Les 4 kraftstoff restants au catalogue viennent de la base (lohnabzugVorschlagen, rueckzahlungAnfordern, verbrauchRegelnSpeichern, wegToleranzSpeichern).
- **Juge, base 39f14f7cc → tête : 250 → 283 familles, 5337 → 5409 jouables, 1400 → 1328 à reprendre, 0 devenu fautif, 72 guéris.** Les 72 relus avec la sonde corrigée (« < », « « », « { ») : **0 placeholder**. Tout le gain net du lot est réel.
- liens 0, refus-motif-leer 0. portes.mjs : 0 porte déclarée par deux gabarits, 0 porte dite écrite sans gabarit. Bancs ecran-rezepte, ecran-pruefen et banc-jourjeu : 22 passés, 1 sauté.
## Constats, sans blocage
- La sonde du lot trouve, sur tout le catalogue, 106 gestes jouables qui interpolent un placeholder (23 familles, dont 21 venues de la base). Les 2 familles du lot (schuldEntscheiden 3 gestes monat-zu, stellungnahmeLoeschen 1) ne figurent pas dans le gain net (mesuré : 0 placeholder parmi les 72 guéris), donc ces gestes étaient déjà verts à la base. Les laisser est admis : les retirer ôterait aussi des gestes réels. Le remède du juge revient à K9, celui des ids à K4. La liste est au registre.
