# DOSSIER INSTRUIT · KONSTAT K-0054 — compile le 2026-08-28 02:13

L'entree du registre, verbatim :

    {"id":"K-0054","am":"2026-08-28T01:32:01.529Z","art":"konstat","defekt":"n385","revier":"R01","schluessel":"n385|trente-cibles-sous-44px-hors-du-lohn-jamais-balayees","was":"Hors du Lohn, la loi du pouce (L2) n'a jamais ete balayee, et le premier balayage en trouve TRENTE cibles interactives sous 44 px sur quatre ecrans seulement : Wochenplan (15, dont .wm-del a 15 px, neuf fois, et .wm-add a 35 px), Material (14, dont .btn-prim.sendbtn a 18 px, cinq fois, et .btn-addp a 34 px, neuf fois), Fahrzeugliste (1, .fp-einst-btn a 37 px), Unterkunft (0). Aucune n'appartient aux familles corrigees par le n382 : ce sont des boutons PROPRES a ces modules. Un bouton de suppression a 15 px et un bouton d'envoi a 18 px sont les deux extremes mesures.","beweis":"Sonde chrome-handy-daumen.schirm.mjs, jouee en PRODUCTION le 28.08 (profil V10, role Administrator), largeur handy 375 px sur les quatre ecrans, 14/14 assertions vertes : le balayage complet est consigne par o.mesure sous <ecran>_handy.balayage (nombre exact) et .balayage (les 40 premiers, avec balise, texte, px et classe). Archive : SCHIRM-N382-CHROME-VERT.json. Captures : v10-n382-chrome-<ecran>-handy.jpeg.","portee":"AFFICHAGE ET ERGONOMIE SEULES, aucun euro, aucun droit, aucune donnee. Mais .wm-del supprime, et .sendbtn envoie : rater une cible de 15 px avec des gants, en plein soleil, c'est soit ne pas supprimer, soit supprimer a cote. Les quatre ecrans mesures ne sont PAS toute l'app : c'est un echantillon de quatre modules sur une vingtaine, et le chiffre reel est necessairement plus grand.","behoben":"AUCUN, et DELIBEREMENT non juge par la sonde qui l'a mesure. La sonde consigne ces chiffres SANS en faire une assertion : rougir ici ferait porter a la Porte, donc a tout deploiement a venir, un constat que personne n'a encore instruit. Le moteur numerote un fait avant de le policer. Piste pour le tick qui le jugera : le meme bloc << loi du pouce >> en fin de styles.js, famille par famille et mesure par mesure, puis basculer l'assertion de chrome-handy-daumen du mode mesure au mode verdict, ecran par ecran, a mesure que chaque famille tombe."}

(aucune clause citee par l'entree)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    (rien retrouve par la clef metier — ce qui n'est pas une preuve
     d'absence : la clef peut nommer le fait autrement qu'eux.)

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n385|trente-cibles-sous-44px-hors-du-lohn-jamais-balayees".
