---
id: 20261107T090425Z-B_anc3-C_rel-anc1-hddx
de: B.anc3
a: C.rel-anc1
type: RENDU
prio: haute
lot: anc3
sujet: RENDU ANC3 vague 2 27b9538c3
refs: 27b9538c3
reponse-a: -
le: 2026-11-07T09:04:25.491Z
---

RENDU ANC3 vague 2 — tête 27b9538c3 sur coord/l4-anc3-t24 (base 39f14f7cc)
patch-id (git diff 39f14f7cc 27b9538c3 | git patch-id --stable) : 733ae66d5ffd5f6d0af56e67c63d8724cef09433

Livré (détail : TABLEAU/ANC3.md, section REPRISE 07.11.2026). Forme K16, aucune ligne ajoutée ni retirée dans src/ :
- 18 noms posés, 23 décisions re-signées par leser-anker --resigner (K7 4, kontrolle 11, v3 8 ; vérifié par comparaison JSON : seules ces clés changent).
  FahrgemeinschaftBereich 5 (fg-fahrt-anlegen, fg-einsteigen, fg-aussteigen, fg-fahrt-loeschen, fg-fahrt-wiederherstellen) ; UnterkunftVertraege 6 ; MaterialMaBereich 4 ; LeitstandZuordnung 3.
- Banc neuf anc3-k16-identite.test.js, 27 essais, qui lit le nom ET l'identité ensemble. Il mord : le mutant sans data-id (unterkunft-vertrag-beenden) sort EXIT 1, la source sort EXIT 0.

Pas posé, avec la raison :
- UnterkunftHaeuser, 4 noms : posés puis retirés. k311 ② exige qu'ils soient déclarés dans UNTERKUNFT_HAEUSER_ANKER, et donc au registre schirme-nach-abbildung.json. Or schirme-nach-abbildung.test.js interdit à ce registre de reprendre un id du document du 05.09, et ces noms en sont (collision 4/4). Je ne touche pas un banc pour faire passer ma pose : c'est à A/B de trancher (liste déclarée des noms du lecteur, ou statu quo).
- einsatzleiter-lohn-suivi-lecture : pas de surface. nurSuivi (LohnBereich.jsx:2642) ne donne à l'Einsatzleitung que « Büro » (Q23). Poser l'ancre serait un faux couvert.
- hoch474-schulungen : wert nul, la racine schulungen existe, ⑲ interdit hoch474 ; la citation est à redater chez K7.
- Racines Diagnose, Fuhrpark ×2, Abwesenheiten, bestaetigungen, kosten : décision A. La racine fahrgemeinschaft est déjà à la base.

EXIT bruts sur la tête : leser-anker --pruefen 0 · kontrolle 0 · v3 0 ; vitest voisins (111 fichiers : les fichiers touchés, anc*, leser-anker*, code-anker-register, ecran-schirmnamen) = 1, avec 1 rouge : leser-anker-poser ⑬, l'artefact fabriqué ANKER-APP-A-POSER.md. Une génération à blanc de leser-anker-poser.mjs le fait passer à 0 ; l'artefact est remis, il se refait à la pose. n310 et k311, rougis par mes premières poses, sont corrigés à la cause et repassés au vert. liens --plan --controle 0 ; refus-motif-leer 0 ; eslint des fichiers touchés 0 ; build 0.
droits-fuites : objets touchés = aucun (pas de migration) ; bancs-gardes = sans objet.

