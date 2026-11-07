# PREUVE-cet-T3 — CET 4 (9e23874e2), CET 1-bis (4d3b5c904), CET-S3 vague 2 (e5458780)

Relecteur adverse C.rel-cet, 07.11.2026. RENDUs …-9qj3, …-ag8q, …-6pf2.

## VERDICTS
- **coord/l4-cet-t24 4d3b5c904 : ACCEPTÉ** (contient CET 4, 9e23874e2). M-1 et M-2 de T1 sont levés. Reste 1 Mineur (m-3 étendu).
- **coord/l4-cets3-t24 e5458780 : ACCEPTÉ.** 0 Bloquant, 0 Majeur, 3 Mineurs.

## Identité et portes
- patch-id : 9e23874e2 `7854a4179078…`, 4d3b5c904 `38a5916e8a53…`, e5458780 `60d4e5005d94…`, conformes. Dans les deux têtes, src/ est identique à la prod.
- liens 0 et refus-motif-leer 0 sur les deux têtes (S3 monté au catalogue). Invariants 22520/1901/21440.
- Bancs ecran-rezepte, ecran-pruefen, ecran-schritte, k16 : 63/63 sur chaque tête.
- merge-tree : CET contre la prod propre, S3 contre la prod propre, S3 contre CET propre (fichiers disjoints, S3 ne touche que GABARITS-EN-REVUE/S3/V2).

## M-1 levé
`tor-fuhrparkRepository-kfzKostenSpeichern.json` : 39f14f7cc..4d3b5c904 = diff vide (remis à la base, libellés). Durable : ancre de champ via ANC.
## M-2 levé
RENDU 1-bis : 19 touchés + 4 neufs, 10 guéris dont 6 faux verts retirés depuis. Conforme à mes mesures T1/T2.

## Juge (sonde regress.mjs)
- 60c25514e → 4d3b5c904 : 260 → 263 familles, 5348/1389 inchangés, 0 nouveau, 0 guéri. 18 messages changés : le compteur de familles et « exige titel » pour les gestes que les 3 gabarits koordination atteignent (titel absent de FAKTEN, cause ii). Honnête : 0 vert gagné, conforme au RENDU 4.
- 39f14f7cc → e5458780 (S3/V2 copié au catalogue) : 250 → 261, 5337 → 5375, 1400 → 1362. **38 guéris, 0 devenu fautif.** Conforme au RENDU S3 (+38).
- Les 38 guéris ont été lus geste par geste : aucune valeur interpolée en prose (« < », « « »). Ce ne sont pas des faux verts.
- Ancres S3 : toutes existent. Les 5 RevisionKnopf passent par la prop `anker` (`RevisionKnopf.jsx:43/55`, LeitstandBelege.jsx:326/343/392/506, LeitstandRueckzahlungen.jsx:282). L'ouverture et la confirmation portent la même ancre, mais les deux rendus s'excluent (`if (!offen)`) : le double clic du gabarit est correct. Lignes LohnabzuegeTab.jsx citées (81, 127, 139, 142, 165, 173, 177, 190, 193) : elles tiennent.

## Mineurs
- m-3 étendu (CET) : berichtArchivieren, berichtWiederherstellen et **zielLoeschen** visent la ligne par `:has-text("${titel}")`, qui accepte une sous-chaîne. Sur une suppression, un titre préfixe d'un autre supprime le mauvais Ziel. Sans effet aujourd'hui (titel absent, 0 jouable), mais à durcir avant que K4 pose titel (texte exact, ou data-id via ANC comme le RENDU 4 le propose).
- m-4 (S3) : bewegungStornieren et les autres RevisionKnopf remplissent `.kf-revision textarea` sans le borner à la ligne. Un seul formulaire est ouvert par geste, donc c'est sans effet, mais `.kf-revision:has([data-id="…"]) textarea` serait sûr.
- m-5 (S3) : lohnabzugBestaetigen et lohnabzugAblehnen visent leurs boutons par libellé traduit (« Abzug bestätigen », « Ablehnen », onglet « Abzüge ») : dette d'ancre déjà nommée par S3. Le RENDU parle d'un « catalogue de base 253 » : il en compte 250 (mesuré).

## Mutants (6)
S0 témoin 5375/546/1362 · S1 lohnabzugStornieren `${eingabe.id}`→`${eingabe.idx}` : 5375 (survit : le juge ne vérifie que `braucht`, pas les clefs interpolées → constat K9) · S2 ablehnen posé sur la porte lohnabzugAblehnen : 5364/1373 (tué) · S3 schirm « nirgendwo » : 5375 (survit : le schirm du gabarit n'est pas confronté à l'inventaire → constat K9). T2 : N1 tué, N3 survit (déjà noté).

## Charge
File traitée en < 40 min ; pas besoin d'un second relecteur pour l'instant.
