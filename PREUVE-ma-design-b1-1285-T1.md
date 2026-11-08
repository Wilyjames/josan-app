# VERDICT cets1 · ma-design-b1 (B1-r8) @ 1285809246 (couvre 3fda, 2d64, ebb1, 1285 ; base fd36 ACC) — REJ (1 MJ), le reste ACC

## Chiffres
- TÊTE 1285 : maTeamB1 + maTeamB2 + chat + ma-design + rollen-inventar + lib/demo + 2 audits : 120 fichiers, 1003/1005. Les 2 rouges sont hérités et routés (voir ROUGES).
- ARBRE b407 : banc 195/195 (A) ; suite complète = A (je ne la double pas).
- Invariants 22520 / 1901 / 21440 OK (styles.js : jeton A qh7r, 21440 tenu) ; ESLint 0 ; gate-sweep exit 0 ; charte klassen 0, schrift 0 ; aucun hex neuf (les hex des lignes MaTeamHeld :37 existaient déjà) ; px : MaTeamHeld 38→36.
- merge-tree : arbre b407 OK, 1b cee9 OK ; 2b f513 CONFLIT App.jsx L20005 (2b met onProfil après lnZeile, jeton A r3637 ② ; B1 garde l'ancien ordre, avec teamAlt). B1 doit reprendre la forme 2b à la fusion ; A en est averti.

## Mutants rouges (ACC)
- ebb1 :
  - date de maquette dérivée (m2) ;
  - autorFarbe par nom de rôle (m3, rollen-inventar) ;
  - émoticône 📍 remise (m4) ;
  - 4 motifs audit-knopf (Anträge, w-ja, checkin, umschalten) : chaque fichier réapparaît dans la liste.
- Champs Team 44 : aucun banc vitest. La sonde tap-team.cjs, relancée par cets (vite local, 390×844), donne 0 rouge sur la tête. Avec le mutant (règle `.mx-comp input{height:var(--mx-ziel)}` ôtée de team-b2.css), elle donne 3 rouges : fil-eingabe, dispo-eingabe et b2-nachricht-sakra à 42-43 px. Claim prouvé, mais par la sonde seulement (MIN2).
- 1285 : Anträge `return null` ôté → 2 rouges ; FAB toujours rendu → 2 rouges.

## MJ1 — règle viewAs « absent, jamais grisé » : 4 claims sur 6 sans banc
Le commit annonce « FAB, Anträge, Ich bin da, Antworten, checklist ABSENTS + banc et mutant ». team-viewas-abwesend ne rend que AntraegeKnopf et TeamChats(FAB). Son scan regex `disabled={nurLesen` ne voit plus rien une fois l'action rendue ACTIVE. Mutants restés VERTS sur maTeamB1 + maTeamB2 (145/145) :
- mc : TeamFuerDich, `if (nurLesen) return null;` ôté de la ligne d'antwort → w-ja/w-nein rendus ACTIFS en Nur-Ansicht ;
- md : checklist « Senden » rendu en Nur-Ansicht ;
- me : TeamChats, w-checkin « Ich bin da » rendu en Nur-Ansicht ;
- mf : cases .mx-chk redevenues des boutons cliquables en Nur-Ansicht.

Aucune écriture ne fuit : fuerDichSchreiber (zu = nurLesen || !meId) et useTeamMaHeld({nurLesen}) gardent les gestes. Le défaut porte sur l'affirmation et sur le banc, pas sur la sécurité.
→ Corriger : rendre `<TeamFuerDich … nurLesen>` (une demande ouverte, une checklist) et `<TeamChats held={{…}} nurLesen>`, puis exiger que w-ja, w-nein, w-senden, w-checkin et `button.mx-chk` soient absents (et présents sans nurLesen). Les 4 mutants ci-dessus doivent alors rougir.

## Mineurs
- MIN1 : chat/MaTeamHeld.jsx:92 « Ich bin da » toujours `disabled={nurLesen || busy}` (grisé). Ce panneau n'est monté que par le repli teamAlt() (localStorage ma.team=alt, MaChatSchichten). B1 a touché la ligne en 1285 : appliquer la même règle, ou noter l'exception (repli prod).
- MIN2 : la cible 44 des champs Team ne repose que sur la sonde. Ajouter un banc vitest (règle CSS présente + mutant) comme pour mq2-woche-tage-44.
- MIN3 : les motifs « Du bist für heute schon vor Ort gemeldet. » / « Wird gerade gesendet … » ne passent pas par tt() (TeamChats, TeamFuerDich n'ont aucun tt). Même pratique que le reste de maTeamB1.

## ROUGES DE LA TÊTE (1285)
| fichier | cas | base 98f6e38b86 | propriétaire | état chez lui |
|---|---|---|---|---|
| audit-knopf-ohne-grund | Plan.jsx ×22, Stunden.jsx ×4 | absents | 2b | corrigés sur 2b f513 (0 de Plan/Stunden) ; viennent de la fusion 25e3 |
| audit-knopf-ohne-grund | ma-design/MaHeute.jsx ×4, HeuteHeld.jsx :57/:58 | HeuteHeld ROUGE | 1b | corrigés sur 1b cee9c5ef55 |
| audit-knopf-ohne-grund | chat/ChatTermin.jsx:32/:88 | ROUGE | KOMM-9 (copie B) | rouge partout (base, 1b, 2b, B1, arbre b407) : SANS CORRECTEUR à ce jour |
| audit-schirm-rendu | chat/ChatTermin « se peint sans poison » | ROUGE | KOMM-10 | corrigé par b291b7d0ea, VERT dans l'arbre b407 |
Team MA (maTeamB1/B2, MaTeamHeld) : 0 bouton sans motif ; schirm-rendu MaTeamHeld VERT sur B1.
