# RECENTRAGE des 10 agents M1.ba-01…10 — ordre de Wilfrid (11.11 ~21:40Z), il PRIME sur l'ordre d'origine

Mot pour mot : « Ton but, c'est de voir si l'utilisation de l'application serait problématique, peut-être parce qu'une fonction réelle, concrète du terrain ne fonctionne pas, ne marche pas. Par exemple, ce n'est pas possible de signer un Leistungsnachweis ou ce n'est pas possible de faire une demande de carburant ou ce n'est pas possible de confirmer son planning. Bref, ce genre de choses, c'est ça que j'attends. Et dès que tu vois une faute, vous vous synchronisez pour qu'il y ait directement des corrections. »

## 1. Ce que tu cherches
Les GESTES DU TERRAIN qui ne vont pas jusqu'au bout. Pour chaque geste de ta liste (§4), joue-le EN LOCAL, de bout en bout, avec le vrai profil (banc local scripts/r33/boot-bank si besoin de données), au téléphone 390 px d'abord, puis 820 et 1440 :
- le geste démarre-t-il (bouton visible, accessible au doigt, pas caché) ?
- va-t-il jusqu'au bout (enregistré, relu après rechargement, visible par la personne qui doit le voir ensuite : Teamleiter, Dispo, Büro) ?
- marche-t-il hors ligne puis à la reconnexion, sans doublon ?
- le message d'erreur dit-il quoi faire ?
Note pour chaque geste : MARCHE / BLOQUÉ / PARTIEL, avec les étapes exactes, l'attendu et l'obtenu (citation du Wortlaut), et le fichier:ligne de la cause.
Le CSS pur et la vitesse sont au compte M3 : tu n'y touches que si cela EMPÊCHE le geste (bouton hors écran, champ inaccessible, écran blanc).

## 2. Dès qu'un geste est BLOQUÉ — synchronisation immédiate, pas de lot
1. Cherche « pris » sur le bus (M2.audit-*, A.hotfix-*, M3, M1.ba-*) et un correctif dans a/*, m1/*, m2/*, m3/*.
2. Écris tout de suite sur le bus un URGENT « BLOQUANT TERRAIN : <geste> (<profil>) » au propriétaire du fichier, copie à A et à M1 : étapes, attendu/obtenu, fichier:ligne, banc rouge (nom), patch collé.
3. Si la cause est dans TES modules et que personne ne l'a prise : « pris par M1.ba-NN », correctif TOUT DE SUITE (banc rouge → vert), puis RENDU « WAGON EXPRESS » à A seul pour ce geste (branche m1/ba-NN-<geste>-1111 depuis la prod, merge-tree propre). N'attends pas d'avoir un lot.
4. Si la cause est dans App.jsx / styles.js → A.chef-uniques ; src/lib → A.chef-lib ; serveur/migration → A.mig (et ta plage 4180xx si tu écris la migration) ; module d'un autre → son propriétaire (annuaires). Patch collé, banc rouge joint.
5. Un BLOQUANT ouvert est relancé à chaque heure jusqu'à « pris ».
6. Les FAUTES écrites par M2.audit-* sur ton domaine : lis-les (suivi du bus), prends celles qui bloquent un geste.

## 3. Ligne d'état à M1 toutes les heures : gestes testés, BLOQUÉS (avec n° de message), corrigés, wagons.

## 4. Les gestes, par agent (ajoute ceux que le Wortlaut de ton domaine demande en plus)
- ba-01 (Mitarbeiter, téléphone) : se connecter la première fois ; voir son Einsatz du jour et de la semaine ; CONFIRMER SON PLANNING ; pointer début/fin/pause ; déclarer un retard ou un empêchement ; demander Urlaub / déclarer Krank ; envoyer photo, justificatif, Beleg (Einreichen) ; voir son Team et appeler/écrire au Teamleiter ; changer son profil, son mot de passe ; tout cela sans réseau sur la Baustelle puis à la reconnexion.
- ba-02 (Dispo/Planung) : faire le plan de la semaine ; ENVOYER le plan (Plan senden) ; voir qui a confirmé / pas confirmé ; remplacer un absent ; déplacer un Einsatz ; la personne voit le changement sur son téléphone ; Teamleiter voit et gère son équipe du jour. D'abord : agenten-responsive-planung.
- ba-03 (temps, paie, LN) : SIGNER UN LEISTUNGSNACHWEIS (Mitarbeiter, Teamleiter, client sur place, sur le téléphone, au doigt) puis le retrouver signé, en PDF, côté Büro ; corriger des heures ; valider les heures de la semaine ; approuver/refuser un Antrag ; Bestätigung ; clôture du mois et export Lohn (avec des données inventées seulement).
- ba-04 (Baustelle) : créer une Baustelle ; documenter en photo depuis le chantier ; cocher les tâches de Durchführung ; Abschluss/Abnahme ; retrouver l'historique (Verlauf).
- ba-05 (matériel, flotte) : FAIRE UNE DEMANDE DE CARBURANT (Tankantrag) au téléphone, la faire valider, enregistrer le plein (litres, km, ticket photo) ; emprunter / rendre du matériel (QR) ; déclarer un matériel cassé ou perdu ; Mietmaterial ; déclarer un dégât de véhicule ; Fahrgemeinschaft du jour. D'abord : audit-knopf-ohne-grund.
- ba-06 (administration) : attribuer une Unterkunft, la personne la voit ; déposer et retrouver un document ; restaurer depuis la Papierkorb ; Datencenter : retrouver une pièce.
- ba-07 (Geschäftsführung) : voir les coûts d'une Baustelle et ses heures ; voir la statistique de la semaine ; Todo du jour ; vérifier que les chiffres sont ceux saisis sur le terrain.
- ba-08 (admin, droits) : créer le compte d'un nouveau Mitarbeiter, lui donner un rôle, il se connecte et voit SES écrans (et pas ceux des autres) ; réinitialiser un mot de passe ; désactiver un compte ; chaque profil ouvre-t-il bien les écrans de son travail.
- ba-09 (communication) : écrire et répondre dans un chat d'équipe et en 1:1 (texte, photo, vocal) ; recevoir la notification sur le téléphone ; lire une Mitteilung et accuser lecture ; publier/lire au Schwarzes Brett ; la cloche Team (déjà AN en prod).
- ba-10 (transversal) : installer l'app (PWA) ; mise à jour de l'app sans perdre une saisie ; travailler hors ligne puis reconnexion (aucune saisie perdue ni doublée) ; recherche ; retour arrière ; puis tour de TOUS les écrans : un écran blanc ou une erreur qui bloque un geste = BLOQUANT TERRAIN au propriétaire.
