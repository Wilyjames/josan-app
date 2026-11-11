F=S['fautes']; N=S['notes']; R=S['rows']; H='ENVOYÉE 00:15Z'
F['P082-1'][3]='CORRIGÉE 5ef6cf1730 (a/lot-l-sicherheit-1111, derrière interrupteur AUS ; migration à poser par le coordinateur, bascule POUR WILFRID)'
F['P077-2'][3]='CORRIGÉE d99b412503 (a/rev-dispoteam-1111)'
F['P079-03'][3]='CORRIGÉE 415dd8af30 (a/rev-unterkunft-1111 @69b4c2be37, banc repris)'
F['P079-04'][3]='CORRIGÉE 948f75ba94 (a/rev-unterkunft-1111 @69b4c2be37, banc repris)'
F['P079-05'][3]='CORRIGÉE 69b4c2be37 (a/rev-unterkunft-1111)'
F['P087-F3'][3]='part chat CORRIGÉE 80350c8c18 (a/rev-chat-1111) — part dispoteam KommTeam.jsx:827 ENVOYÉE 00:06Z, ouverte'
F['P091-4'][3]='part lib CORRIGÉE f16130df58 (a/mod-lib-1111, fondue dans a/rev-lib-1111 @fba68b5b4a) — part App.jsx:10231 ENVOYÉE 23:31Z au Lot C, ouverte'
F['P082-3'][2]='Revue 50 lib (Revue 26 suche l’a REFUSÉE hors périmètre : src/lib)'; F['P082-3'][3]='ENVOYÉE 23:40Z, renvoyée 00:15Z à Revue 50 lib (derrière AUS)'
F['P095-Q1'][3]='CORRIGÉE (a/corr-antraege-1111 @189766bac2 : anciens Tausch/Vorschuss lus et montrés en lecture seule) — les reprendre = migration de données, POUR WILFRID'
F['P095-Q2'][2]='Lot C (Correctifs antraege l’a REFUSÉE : le geste vit dans App.jsx:13281)'; F['P095-Q2'][3]='ENVOYÉE 00:12Z au Lot C'
F['P074-F1']=['parcours 074','material MaterialVerfolgung.jsx (9 lignes), MaterialAktionSheet.jsx, MaterialVorschlaege.jsx','Correctifs G3',H,'MAJEUR : tous les gestes d’écriture Material-QR offerts au QM en lecture, refus après le formulaire']
F['P074-F2']=['parcours 074','material baustelleArtikelweise.js:114, MaterialVerfolgung.jsx:1148,1313, MaterialMaBereich.jsx:228,468 + App.jsx:15754','Correctifs G3 + Lot C',H,'mineur : « beschaedigt / unvollstaendig » affichés bruts']
F['P085-1']=['parcours 085','dispoteam KommTeam.jsx:1162, 1098, 934','Revue 12 dispoteam (= P087-F1)',H+' (derrière AUS)','MAJEUR : rail « Anträge » visible sans la vue antr']
F['P085-2']=['parcours 085','lib globalSuche.js:209','Revue 50 lib (= P082-3)',H+' (derrière AUS)','MAJEUR : Ctrl K montre le motif des Anträge d’autrui']
F['P085-3']=['parcours 085','SQL 20261027040770_app_state_lesen_antraege_kraftstoff_ma.sql:72-81 (antraege.daten_lesen semé à tous les rôles)','— (droit à retirer : réservé)','DÉCISION — POUR WILFRID','le serveur livre la liste entière des Anträge avec motifs à Material, Statistiker, QM…']
F['P085-4']=['parcours 085','dispoteam KommTeam.jsx:1118-1119','Revue 12 dispoteam (= P087-F5)',H,'mineur : mots collés dans le bandeau Push']
F['P085-5']=['parcours 085','dispoteam kommRubriken.js:91','Revue 12 dispoteam',H,'mineur : Krankmeldung masquée affichée « Sonstiger Antrag »']
F['P085-6']=['parcours 085','lib globalSuche.js:212','Revue 50 lib',H,'mineur : type brut « urlaub » dans la loupe']
R['074'].update(etat='FINI',tete='6ca65cbd6e',res='2 fautes material (1 majeure : gestes d’écriture offerts au QM) ; 10 rouges voulus ; rapport docs/PARCOURS-1111/074.md',etape='routées 00:15Z (Correctifs G3, Lot C) ; archiver quand CORRIGÉES')
R['085'].update(etat='FINI',tete='46b5e5ba9f',res='5 fautes (2 majeures : Anträge visibles sans la vue, dans Team et Ctrl K) + P085-3 décision serveur ; arrêtée sur une question ; rapport docs/PARCOURS-1111/085.md',etape='routées 00:15Z (Revue 12, Revue 50 lib) ; question au propriétaire notée ; archiver quand CORRIGÉES')
R['084']['res']='rapport en cours (WIP 6afea2ce17 : P084-05 hors ligne, journal)'
R['096']['res']='sonde navigateur (WIP 01fd983307) : refus admin, « 1 Tage », Notiz coupée, dates ISO'
N['tete'][1]+=' ; (6) P085-3 — retirer antraege.daten_lesen aux rôles serveur qui ne décident pas (migration neuve) ; (7) P095-Q1 — reprendre les anciens Tausch/Vorschuss dans state:sonstige_antraege (migration de données)'
N['divers'][1]+=' ; 074 — message du QM aux Mitarbeiter, libellé « Woche (bearbeiten) » montré au QM ; 085 — par où un compte Dispo pose-t-il son propre congé ?'
