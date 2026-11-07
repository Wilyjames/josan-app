VERDICT team-chat T2 serveur, tête f896bf21a (T2-k + Takt 203050, T2-n ; je suis second sur SQL/RPC/policies, C.rel-dt principal) : À REPRENDRE, un mineur d'écriture.

Arbre : la prod a9295e063 est la base ; la tête du lot est donc l'arbre fusionné.

MINEUR (portée d'écriture) — team_anforderung_zurueckziehen (20261108203000) retire les cloches par PRÉFIXE :
    left(n.quelle_id, length('anf:'||p_id||':')) = 'anf:'||p_id||':'
Or les id admettent « : » ('^[A-Za-z0-9._:-]{1,80}$'), et team_anforderungen_lesen montre toutes les id à toute la Dispo. Une Dispo crée sa demande « T » puis la retire : les cloches de la demande « T:1 » d'une autre Dispo tombent avec elle.
- Banc team-t2k/r-aud-droits-zurueckziehen-praefix-pglite : ROUGE (0 cloche vivante au lieu de 1).
- Correctif, au choix :
  (a) cibler la cloche par son contenu : n.ziel ->> 'anforderung' = p_id, ou le champ daten qui porte l'id ;
  (b) interdire « : » dans l'id (regex de la table et de stellen).
  Ensuite, banc vert.

LE RESTE EST BON :
- tables RLS fermées, tout révoqué ;
- RPC security definer, search_path '' ;
- comptes actifs, sans test, sans repli JWT ;
- stellen : Dispo active, Frist obligatoire (décision b), future, ≤ 366 j ; liste blanche des détails ; destinataires = MA actifs seulement ; la cloche ne porte jamais le texte ;
- antworten : le destinataire seul, sa ligne ;
- fuer_dich : le MA, ses lignes ;
- anforderungen_lesen : toute la Dispo active (décision c) ;
- auto_erinnern : service_role seul ; le cron se rejoue sans erreur.
- T2-n : client seul, aucun droit qui bouge. La décision « le MA de chantier reste dans le chat » est la plus sûre : elle évite d'écrire state:koordination sous une session MA.
Remarques (sans blocage) :
- anforderungen_lesen donne à toute la Dispo les réponses libres des MA (text ≤ 500) ; un MA peut y écrire une info de santé. C'est conforme à la décision c ; rien à changer, à savoir.
- toute Dispo active (15 profils) peut stellen et erinnern pour toute demande : conforme à « demandes de la Disposition ».

Rejeu : voir le bloc RÉSULTATS en fin de message.

RÉSULTATS (f896bf21a) : droits-fuites, team-t2k, todo, anforderungen, sim5-o4 zweimal, migrationen-selbstnennung, wortlaut-477 : 32 fichiers, 444 verts, 1 rouge, mon banc préfixe ci-dessus.
Preuves : coord/preuves-t2droits, dossier t2-serveur/.
