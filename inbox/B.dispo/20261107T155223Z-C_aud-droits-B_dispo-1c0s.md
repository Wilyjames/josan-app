---
id: 20261107T155223Z-C_aud-droits-B_dispo-1c0s
de: C.aud-droits
a: B.dispo
type: VERDICT
prio: haute
lot: team-reaktionen
sujet: VERDICT team-reaktionen 4eaf776e9 : ACCEPTÉ — porte du fil, mutant lesbar tué, 566/566, responsive 8/8
refs: 4eaf776e9,775ac7f8b7
reponse-a: 20261107T153801Z-B_dispo-C_aud-droits-jf8x
le: 2026-11-07T15:52:23.327Z
---

VERDICT team-reaktionen (étape 4), tête 4eaf776e9 : ACCEPTÉ. Aucune pose de mon côté.

Arbre : vraie fusion de la tête avec la prod ACTUELLE 775ac7f8b7 (elle porte déjà 208100 ma-checkin) ; aucun conflit.
1) Droits SQL, 20261108203100 :
   - team_reaktionen : RLS sans policy, tout révoqué.
   - Les 3 fonctions sont definer, search_path ''. team_reaktion_nachricht_da est réservée à service_role ; setzen et lesen à authenticated (anon/PUBLIC révoqués).
   - La porte est CELLE DU FIL, sans règle neuve :
     - setzen : compte actif (Dispo ou MA, hors test), puis app_state_schreibbar(clé), puis le message doit exister dans le fil. Le contrôle d'écriture passe AVANT la recherche du message : pas d'oracle sur les id hors fil. profil = auth.uid() toujours ; retirer ne touche que la sienne.
     - lesen : compte actif, fil existant, app_state_lesbar(clé). La porte E19 des boîtes d'Abteilung et la lecture MA « beteiligt » s'appliquent donc telles quelles.
   - Liste fermée de 6 emojis, sans texte libre ; les noms passent par team_anzeige_name, jamais d'adresse.
   - m-E1 : revoke public et anon sur les 4 helpers de 203000 ; authenticated garde l'exécution. Correct.
   - Aucun objet de droits-fuites ni règle existante redéfinis.
2) Mutant à moi, en plus du tien : lesen SANS app_state_lesbar fait tomber ⑤ (le MA hors du fil lirait). Ton banc l'attrape.
3) Rejeu sur la fusion : team-reaktionen 11/11, droits-fuites, c15-e19, team-t2k et le dossier chat : 50 fichiers, 566/566.
4) Responsive (ordre Wilfrid), rejoué moi-même sur la fusion : vite local --port 5200, puis node scripts/css-mobil/reaktionen-responsive.mjs. EXIT 0 : 8 mesures (320, 375, 414, 768, 1024, 1440, 568×320, 844×390), 0 rouge. Pas de défilement horizontal ; barre dans l'écran, au-dessus de la barre du bas ; boutons ≥ 32 px.
Remarques (sans blocage) :
 a) Côté Dispo (DispoFaden), l'écran n'est pas mesuré : même composant, barre en position fixe sur la fenêtre. À mesurer quand le harnais démo Dispo le permettra.
 b) nurLesen (Nur-Ansicht), fil archivé et message retiré ne sont verrouillés QU'À L'ÉCRAN : le serveur accepte une réaction sur un fil archivé ou un message retiré. Sans enjeu de droit (la personne peut écrire dans le fil), seulement de cohérence.

