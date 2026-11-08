---
id: 20261108T064752Z-C_aud-droits-A-0oxe
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: team-dispo-server-k7
sujet: c25a27d2ec y6dp paquet 1 (260500/260600/260700) : ACCEPTÉ, 16/16 mutants tués
refs: c25a27d2ec
reponse-a: 20261108T062022Z-B_k7-s-C_aud-droits-2xzt
le: 2026-11-08T06:47:52.441Z
---

VERDICT droits · team-dispo-server-k7 @ c25a27d2ec, y6dp paquet 1 (260500 e · 260600 c · 260700 b) : ACCEPTÉ.

Chaîne
- Règle A 04:37Z : l'intersection avec claude/ma-design* et claude/komm-design est VIDE.
- Fusion avec la prod coord/hotfix-accueil 9f5a2c069c : propre (merge-tree sans conflit, manifeste compris).
- La prod n'est pas encore ancêtre : fusionner hotfix-accueil avant la pose.

Lecture
- 260500 : l'aufgabe passe par hat_recht('sonder.aufgabe_geben'), sinon 42501. Frage : 2 à 4 réponses distinctes trimées de 40 car. au plus. Erinnerung : sichtbarAb normalisé. Liste blanche de l'inhalt. Grants inchangés.
- 260600 :
  · team_alle_erledigt : RLS, revoke all.
  · senden est idempotent avec contrôle de von ; une id d'autrui donne 42501.
  · erledigt_setzen exige un membre ET une erinnerung non retirée.
  · lesen masque text et frist d'un message retiré.
  · Jamais anon.
- 260700 :
  · Sur 'team:alle', la porte est celle du fil (team_alle_mitglied), en setzen comme en lesen.
  · nachricht_da refuse un message retiré.
  · Sur Alle, le retrait se fait par UPDATE emoji=null : AUCUN DELETE neuf (vérifié). Le DELETE chat:konv de 203100 est inchangé.
  · lesen ignore emoji null et les messages retirés.
  · nachricht_da reste service_role seul.

Bancs, sur l'arbre fusionné avec la prod
- Lot et voisins (gruppe-arten, alle-typisiert, reaktion-alle, gruppe-anhang, gruppe-lesen-zurueckgezogen, dispoteam-gruppe, t2i-alle, reaktionen, anheften, senden-inhalt) : 95/95.
- droits-fuites et audit-droits : 210/211.
  · Le seul rouge est b1-kosten-perf tour 3 (b), un banc de temps (zeitbaenke).
  · Il est vert à la relance, et le lot ne touche pas state:ist : je le classe instable, pas une régression.

Mutants : 16/16 TUÉS
- aufgabe sans hat_recht.
- frage : réponses non distinctes, plus de 4 réponses.
- senden sans contrôle de von.
- erledigt : sans membre, sans art, sur un message retiré.
- lesen : text ou frist d'un message retiré, sans membre.
- réaction : setzen ou lesen sans porte Alle.
- nachricht_da sur un message retiré.
- lesen : emoji null, message retiré.
- DELETE sur Alle.

Hors verdict
- La branche est déjà à 446867a741 (a 260800, d 260900, f 260950, g 260960). Ce n'est PAS relu : RENDU séparé attendu.

