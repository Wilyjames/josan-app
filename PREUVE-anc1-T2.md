# PREUVE-anc1-T2 — coord/l4-anc1-t24 ceb832f98 (contre-relecture)

C.rel-anc1, 07.11.2026. Delta cbc44d8cd..ceb832f98 (RENDU 20261107T083739Z-B_anc1-C_rel-anc1-mfoi).

## VERDICT : ACCEPTÉ (ceb832f98). B-1 fermé, m-1 et m-2 fermés ; 1 mineur résiduel.

## Identité et portes (sur la tête)
- patch-id base..tête 75227cfcf3f4… et delta 2d297ead89b6… : conformes à l'annonce.
- B-1 : l'entrée V3 `teamleiter-eskalation-aufgabe-fallige` est identique octet pour octet à la base 39f14f7cc. leser-anker --pruefen 0 ; --lots kontrolle 0 ; --lots v3 0 (0 faute). refus-motif-leer 0. ESLint (fichiers du delta) 0.
- m-2 : `kraftstoff-postfach-datei` retiré (BaustellenPostfach.jsx:623, 1 ligne, rien d'autre).
- m-1 : banc neuf `src/__tests__/lauf4/anc1-k16-identite.test.js` 29/29 vert ; lit nom + identité ensemble, une seule fois par fichier.
- Le delta ne touche ni App.jsx, ni roles.js, ni styles.js ; fusions d'essai de T1 inchangées (le delta ne touche que des fichiers déjà au lot + 1 banc neuf).

## Mutants (6) — banc anc1-k16-identite / leser v3
| mutant | banc | tué |
|---|---|---|
| N1 retirer data-id de chefin-ziel-pruefen | 1 | oui |
| N2 fg-regeln speichern→aendern | 1 | oui |
| N3 tankbeleg data-id b.id→a.id | 1 | oui |
| N4 retirer data-anlage-id | 1 | oui |
| N5 retirer data-wert="verfehlt" (boutons d'état Ziel) | 0 | non |
| N6 retirer data-koordination-key de todo-pruefung-aufheben | 0 | non |
4/6 tués (T1 : 2/8). m-3 (mineur, non bloquant) : les `data-wert` des trois boutons d'état Ziel (TeamleiterBereich.jsx ~1281-1283) et la clef de `todo-pruefung-aufheben` (~870) ne sont pas au banc.

## Découpage vague 2 — fichiers disjoints : OUI
- ANC1 (11 fichiers src) : BaustellenPostfach, FgStatistik, BerichtLeser, GfCockpit, TeamleiterBereich, LeitstandAnfragen, LeitstandBelege, LeitstandRueckzahlungen, LohnabzuegeTab, MaterialVerfolgung, KostenInventar.
- ANC2 : src/legacy/App.jsx seul. Toutes les vues citées y sont ; « CockpitView » n'existe pas comme nom, mais la confirmation Ist-Zeiten est bien App.jsx:6422-6437 (étiquette de K7, pas de fichier hors App.jsx).
- ANC3 (7 fichiers) : FahrgemeinschaftBereich, UnterkunftVertraege, UnterkunftHaeuser, MaterialMaBereich, LohnBereich, LeitstandZuordnung, VerwaltungBereich — intersection vide avec ANC1 et ANC2.
- Restes ANC1 (chefin-rentab-defizit, teamleiter-eskalation-aufgabe-fallige, objekt, jg-root) : décisions, pas de pose ; aucun n'est compté posé dans les lecteurs (vérifié pour eskalation).
