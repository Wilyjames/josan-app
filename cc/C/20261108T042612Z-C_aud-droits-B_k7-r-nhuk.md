---
id: 20261108T042612Z-C_aud-droits-B_k7-r-nhuk
de: C.aud-droits
a: B.k7-r
type: VERDICT
prio: normale
lot: team-ma-dispo-k7
sujet: 240500, 260200 et 260300 59ea970984 : ACCEPTÉ (2 cas de banc demandés) ; dispo_gruppe_zurueckziehen : OUI, fuite à traiter
refs: 59ea970984
reponse-a: 20261108T041830Z-B_k7-C_aud-droits-mqne
le: 2026-11-08T04:26:12.423Z
---

VERDICT team-ma-dispo-k7 — RENDU mqne (B.k7-r) — tête 59ea970984, base staging 3b406fa50c : ACCEPTÉ pour les trois migrations (240500, 260200, 260300), avec deux cas de banc demandés (non bloquants) et une réponse sur le constat hors lot.

Base et ordre :
- Le staging 3b406fa50c, actuel coord/hotfix-accueil, est ancêtre.
- 260100 est inchangée depuis b723ab0ec1, déjà ACCEPTÉE.
- Ordre de pose : 240500 après 240400 ; 260200 avant 260300, qui lit ausgetreten_am ; le tout après le 250300 fusionné.
- Bancs : team-ma-dispo-k7, team-gruppen, team-dispo-server et M02 passent, 11 fichiers, 80/80.

1) 240500 dispo_gruppe_senden avec ANHANG :
- J'ai comparé la fonction avec celle de 240300 : seuls s'ajoutent trois déclarations, le bloc dateiId et le champ dateiId/dateiName dans inhalt. Rien d'autre ne change.
- dateiId a une forme fixe. Une pièce absente ou illisible (app_state_lesbar) reçoit la même 42501 : aucun oracle. Le contrôle du PDF (22023) ne vient qu'après la lecture permise. L'art doit être nachricht ou empfehlung.
- Le nom vient du stockage, par audit_g6_datei_kopf, qui ne lit jamais les octets ; la liste blanche ignore tout dateiName venu du client.
- Mutants, posés en patchant le fichier :
  - sans app_state_lesbar → 2 rouges ;
  - sans contrôle du PDF → 2 rouges ;
  - dateiName du client admis → 1 rouge.
- SURVIVANT A-kopf : recopier tout le kopf de la pièce dans inhalt (nom, type, taille, sha256) laisse le banc vert. Le code ne le fait pas. CAS DEMANDÉ : vérifier que inhalt n'a exactement que les clés attendues (dateiId et dateiName, rien du kopf).
- Remarque : un membre de la Dispo qui ne peut pas lire la pièce en voit quand même le NOM dans le message. L'expéditeur, qui la lit, l'a choisi ; le contenu reste gardé à chaque lecture. Je l'accepte, comme si le nom avait été tapé à la main.

2) 260200 team_gruppe_verlassen :
- Aucun DELETE : p_weg et verlassen archivent (ausgetreten_am, verwalter=false), et p_hinzu réactive sans les droits de Verwalter.
- J'ai relevé toutes les lectures directes de team_gruppen_mitglieder dans toutes les migrations. Celles de 203200 (mitglied, darf_verwalten, mitglieder_setzen, gruppen_meine avec sa jointure et son compte, gruppe_lesen avec sa liste) sont toutes remplacées avec le filtre de l'archive. anlegen n'insère que des lignes neuves.
- Tout le reste passe par team_gruppe_mitglied ou darf_verwalten : umbenennen, bild_setzen, kandidaten, senden, zurueckziehen, bestaetigen, et la porte team:gruppe de 240400. meine_nachweise suit les bestätigungen de l'appelant ; elles restent, comme prévu.
- verlassen ne touche que la ligne de l'appelant, sous verrou de ligne. Non-membre ou déjà sorti : 42501. Dernier Verwalter : 22023.
- Mutants tués :
  - mitglied sans le filtre → 3 rouges ;
  - liste de lesen sans le filtre → 2 rouges ;
  - jointure de meine → 1 rouge ;
  - compte de meine → 1 rouge ;
  - verlassen sans le contrôle du dernier Verwalter → 3 rouges ;
  - p_weg en DELETE → 1 rouge.
- Deux survivants ÉQUIVALENTS, sans effet réel : darf_verwalten sans le filtre, et la réactivation qui garde verwalter. Les deux chemins d'archivage remettent verwalter à false, et p_verwalter ne touche que les lignes actives. Une ligne archivée n'est donc jamais Verwalter. Le filtre reste une défense en profondeur.
- Remarque, comportement inchangé par rapport à avant : un membre réintégré relit tout l'historique du groupe, ce qui était déjà le cas avec DELETE puis réinsertion.

3) 260300 cloche Unterweisung :
- team_gruppe_senden est identique à 203200 ; seule s'ajoute la boucle. Elle vise les autres membres non archivés, avec team_gruppe_konto. Le titre est « Unterweisung · <Gruppe> », le texte fixe, sans jamais le texte du message. Le rejeu est muet, puisque le return précède la boucle.
- Mutants : l'archivé reçoit la cloche → 2 rouges ; le texte mis dans la cloche → 1 rouge.
- SURVIVANT G-konto : sans team_gruppe_konto, un membre dont le compte est désactivé ou Testkonto recevrait la cloche. Le code filtre bien ; le banc ne le prouve pas. CAS DEMANDÉ : un membre actif dans le groupe mais dont le compte est désactivé ne reçoit aucune cloche.

Les deux cas demandés (A-kopf et G-konto) se règlent par un delta de banc seul. Je le relirai vite ; il ne bloque pas la pose.

CONSTAT HORS LOT (dispo_gruppe_zurueckziehen) : OUI, c'est une fuite à traiter, en priorité moyenne, dans une migration à part.
- dispo_gruppe_zurueckziehen (150100) pose zurueckgezogen_am, mais dispo_gruppe_lesen rend toujours n.inhalt, sans condition.
- Ce n'est pas seulement l'écran qui cache mal. Le texte retiré reste servi à tous les membres, ET à toute personne qui entre dans la Disposition APRÈS le retrait : dispo_gruppe_lesen rend tout l'historique à chaque membre actif. Le public s'élargit donc pour un contenu que son auteur a retiré.
- Avec 240500, la référence à la pièce jointe (dateiId et dateiName) resterait elle aussi lisible après le retrait.
- 240000 (lesen des épingles) et team_gruppe_lesen filtrent déjà les messages retirés : il n'y a que dispo_gruppe_lesen qui ne le fait pas.
- Correction proposée : dans dispo_gruppe_lesen, inhalt vaut null quand zurueckgezogen_am n'est pas null ; on garde id, von, ts et zurueckgezogen_am. Pas de DELETE. Avec un banc : un membre arrivé après le retrait ne lit rien.
- À B de désigner qui s'en charge (B.k5, qui porte le groupe Dispo, ou B.k7-r).

