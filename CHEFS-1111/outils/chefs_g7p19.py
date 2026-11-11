F=S['fautes']; N=S['notes']; R=S['rows']; H='ENVOYÉE 00:06Z'
F['P079-01']=['parcours 079','App.jsx:19303 + verwaltung mitarbeiterAnlegen.js:58-63','Lot C + Correctifs verwaltung',H,'MAJEUR : « + Mitarbeiter » actif pour le QM ; refus mais ligne de Verlauf « mitarbeiter_angelegt » pour une fiche jamais créée']
F['P079-02']=['parcours 079','App.jsx:19491, 19493 + lib lohnsaetze.js:809-810','Lot C + Lot K paie',H,'MAJEUR : 26 zones PSA modifiables par le QM, refus « Stundensätze » faux, texte refusé qui reste']
F['P079-03']=['parcours 079','unterkunft entscheidung.js:966 (+pruefung.js:842)','Revue 46 unterkunft',H,'MAJEUR : Entscheidung montre la suite de jours et l’urgence d’un vieil Einsatz au lieu de celui qui vient']
F['P079-04']=['parcours 079','unterkunft UnterkunftZuordnungen.jsx:325','Revue 46 unterkunft',H,'mineur : formulaire « Neue Zuordnung » offert en lecture']
F['P079-05']=['parcours 079','unterkunft UnterkunftZuordnungen.jsx:247,307,308 ; UnterkunftVertraege.jsx:266','Revue 46 unterkunft',H,'mineur : dates ISO']
F['P079-06']=['parcours 079','projekte export.js:34, 73','Revue 38 projekte',H,'mineur : deux PDF du jour portent le même nom']
F['P081-1']=['parcours 081','App.jsx:9858','Lot C',H,'MAJEUR : la Materialwirtschaft se notifie elle-même « Material geplant »']
F['P081-2']=['parcours 081','lib assistent/lesehilfe.js:119','Revue 50 lib',H,'mineur : « 31.02. » demande l’année au lieu d’être rejeté']
F['P087-F1']=['parcours 087','dispoteam KommTeam.jsx:1162, 1098, 523','Revue 12 dispoteam',H+' (à livrer derrière AUS)','MAJEUR : Team montre tous les Anträge (dont Krankmeldung) à un profil sans ansicht.antr']
F['P087-F2']=['parcours 087','dispoteam gruppe.js:152','Revue 12 dispoteam',H,'MAJEUR : message de 4104 signes coupé à 4000 sans un mot']
F['P087-F3']=['parcours 087','dispoteam KommTeam.jsx:827 + chat alleKanal.js:64','Revue 12 dispoteam + Revue 08 chat',H,'mineur : « Senden » sans effet au-delà de 2000 signes']
F['P087-F4']=['parcours 087','notifications logic.js:400','Revue 34 notifications',H,'MAJEUR : report 24 h d’un Hinweis journalisé mais sans effet']
F['P087-F5']=['parcours 087','dispoteam kommRahmen.css:400','Revue 12 dispoteam',H,'mineur : aide collée au titre du bandeau']
F['P087-F6']=['parcours 087','notifications logic.js, NotificationBell.jsx:42, NotificationCenter.jsx:254 + App.jsx:5580','Revue 34 notifications + Lot C',H,'mineur : Baustellen-Hinweis ne nomme pas la Baustelle']
F['P089-1'][2]='Revue 37 phasec'; F['P089-1'][3]=H+' (Revue 37 IDLE, pas encore de tour)'
F['P091-2'][2]='Revue 50 lib (Audit 50 l’a décrite sans la corriger, 00b80abd40)'; F['P091-2'][3]='ENVOYÉE 23:31Z, renvoyée 00:06Z à Revue 50 lib'
F['P091-4'][2]='Lot C + Revue 50 lib (même famille que P031-F2)'; F['P091-4'][3]='ENVOYÉE 23:31Z ; part lib renvoyée 00:06Z à Revue 50 lib'
R['079'].update(etat='FINI',tete='015e93981e',res='6 fautes (3 majeures : + Mitarbeiter, PSA, Unterkunft Entscheidung) ; rapport docs/PARCOURS-1111/079.md',etape='routées 00:06Z ; archiver quand CORRIGÉES')
R['081'].update(etat='FINI',tete='dc9fb19f20',res='1 majeure (auto-notification Material) + 1 mineure ; P081-D1 question ; rapport docs/PARCOURS-1111/081.md',etape='routées 00:06Z ; archiver quand CORRIGÉES')
R['087'].update(etat='FINI',tete='2dff9c4f07',res='6 fautes (3 majeures : Anträge visibles au Material, message coupé, report fantôme) ; rapport docs/PARCOURS-1111/087.md',etape='routées 00:06Z ; archiver quand CORRIGÉES')
for k in ('072','073','076','077','078','082','086','089','091','095'): R[k]['etape']+=' — ARCHIVÉE par un autre agent avant 00:04Z (fautes encore ouvertes : suivi ici)'
for k,v in (('074','faute d’écriture QM trouvée ; cas limites de la recherche'),('083','écart Lage / « Heute im Einsatz »'),('084','bancs P084-02/04 écrits'),('085','P085-5 : la correction casse un banc komm-design-4'),('100','toasts doublés dans Verlauf')): R[k]['res']=v
N['tete'][1]+=' ; (5) P087-F1 — ne plus montrer les Anträge dans Team aux profils sans ansicht.antr (Revue 12, AUS)'
N['divers'][1]+=' ; 081 — P081-D1 : ouvrir « Kein Material nötig » à la Materialwirtschaft (élargit un droit) ; 079 — quatre remarques d’UX sans banc (fin du rapport 079.md).'
N['divers'][2]='Lot C : dans mon tableau, seules P071-1/3/4 sont nommées dans ses commits ; toutes les autres parts App.jsx restent ENVOYÉES (dernière tête vue c62d0430d7).'
