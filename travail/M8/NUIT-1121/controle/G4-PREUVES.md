# G4 (proposé par F3) — les 8 clés de la nuit dont le code est EN PROD (726322de76) mais qui sont absentes de la carte ; preuves AUS/AN (F3, 10:33Z)

Règle du propriétaire : tous les interrupteurs allumés, sauf ceux qu'il a refusés. Aucune de ces 8 clés n'est une clé refusée (ce sont des clés neuves de la nuit, lots RENDUS et posés avec HN5).
Rejoué sur 726322de76 (worktree détaché) : **15 fichiers, 632/632 verts, 0 sauté**.

| clé | lot (FILE) | bancs | remarque |
|---|---|---|---|
| bestaetigung:erinnern_glocke_1121 | n°61 (ALLUMER n°117) | erinnern-eskalation, erinnern-glocke, erinnern-glocke-tabellen-pglite | Bestätigung → M3 regarde |
| fahrgemeinschaft:vorschlag_glocke_weg_1121 | n°192 | fg-vorschlag-glocke-weg-tabellen-pglite | |
| kraftstoff:chat_zuruecknehmen_knopf_1121 | n°27 (ALLUMER n°137) | ks-chat-zuruecknehmen-knopf, ks-chat-zuruecknehmen-relit-pglite, S145-S150, audit-schirm-rendu | R9 : bouton, refus, cloche |
| ln:entfernen_reihenfolge_1121 | n°74 | ln-entfernen-reihenfolge | |
| material:charge_glocke_1121 | n°81 | material-charge-glocke, material-charge-glocke-pglite | |
| planung:ersetzt_hinweis_1121 | n°16 (n°214 levé par M3 A1 : forme sans date) | m8-nuit-1121-ersetzt-hinweis, audit-schirm-rendu | |
| qm:erklaerung_glocke_faellt_1121 | n°89 | qm-erklaerung-glocke-faellt-mit-der-antwort | |
| zeitbefund:qualifiziert_glocke_1121 | n°208 (OUI M3 cupy) | zeitbefund-qualifiziert-glocke, …-tabellen-pglite | TEMPS → OUI M3 sur la carte |

Suite (règles CTRL inchangées) : staging « an » par M6, R9 par clé en LECTURE (M6), carte CTRL calculée d'avance, un groupe à la fois, +5, cmp. Une clé sans R9 reste AUS ; elle ne bloque pas les autres.

```
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > le d�
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke-tabellen-pglite.test.js > NUIT 21.11 · Zeitbefund, chemin TABLES — « bitte qualifizieren » tombe quand le fait est tranché
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke-tabellen-pglite.test.js > NUIT 21.11 · Zeitbefund, chemin TABLES — « bitte qualifizieren » tombe quand le fait est tranché
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · le monde VT2609 est bien en mémoire > quinze hommes et trois semaines, sinon ce banc mesure du vide
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > témo
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke-tabellen-pglite.test.js > NUIT 21.11 · Zeitbefund, chemin TABLES — « bitte qualifizieren » tombe quand le fait est tranché
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abschluss > abschluss/MonatsAbschluss se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/AbwesenheitWaechter se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > le se
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/AbwesenheitenView se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/MaAntragAktionen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/MaAntragZurueckziehen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/MaAuNachreichen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/MaUrlaubAenderung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/UrlaubAenderungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/UrlaubArbeitHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — abwesenheit > abwesenheit/UrlaubGenehmigungZeile se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — anforderungen > anforderungen/DispoAnforderungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — anforderungen > anforderungen/MaFuerDich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — anschlaege > anschlaege/AushangWarnung se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > Mitar
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — anschlaege > anschlaege/MaAnschlaege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — anschlaege > anschlaege/MappeAushaenge se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — anschlaege > anschlaege/SchwarzesBrett se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — antraege > antraege/MaSonstigeAntraege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — antraege > antraege/SonstigeAntraegeBereich se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke-tabellen-pglite.test.js > NUIT 21.11 · Zeitbefund, chemin TABLES — « bitte qualifizieren » tombe quand le fait est tranché
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — arbeitsunfall > arbeitsunfall/ArbeitsunfallMelden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — arbeitsunfall > arbeitsunfall/KrankUnfallFeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — arbeitsunfall > arbeitsunfall/Verbandbuch se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > Mitar
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > Mitar
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke-pglite.test.js > NUIT 21.11 · Material — charge-glocke : la cloche du Lager vers l'homme dont la charge monte (serveur) > clé AUS : 
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > le re
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/AntwortDimensionen se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-relit-pglite.test.js > NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé > clé 
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/AssistentFrage se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/AssistentFrageSpaet se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/AuftraegeListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/AuftragKarte se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/HeuteReiter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/JosanVorwarnung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/RueckmeldungLeiste se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — assistent > assistent/VorbereitungenServer se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/AuditKennzahlen se peint sans poison
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > témoin AUS (carte absente) : l'ordre d'aujo
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > témoin AUS (carte vide) : l'ordre d'aujourd
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > témoin AUS (« aus ») : l'ordre d'aujourd'
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > témoin AUS (« ein ») : l'ordre d'aujourd'
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > témoin AUS (true) : l'ordre d'aujourd'hui �
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > témoin AUS : l'effacement du fichier échou
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > ROUGE sur la base · « an », écrit : la l
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > ROUGE sur la base · « an », REFUSÉ : le 
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > ROUGE sur la base · « an », en file HORS 
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > ROUGE sur la base · « an », le fichier ne
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > « an » : un fichier encore porté par une 
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > ROUGE sur a11b03a860 · « an », DÉPÔT MU
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > « an », le dépôt LÈVE en tâche de fond
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/AuditMappe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/AuditParcours se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/MaAbweichungMelden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/MaNkErklaerungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/NachfassMarke se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/NkRegister se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — audit > audit/QmUebersicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bautagebuch > bautagebuch/BautagebuchBuero se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bautagebuch > bautagebuch/BautagebuchEintrag se peint sans poison
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > témoin AUS, dépôt muet : comme aujourd'hu
 ✓ |baenke| src/__tests__/nuit-1121-ma/ln-entfernen-reihenfolge.test.js > nuit 1121 · LN entfernen — le fichier après la ligne acceptée (clé AUS) > state:ln reçoit LES MÊMES octets dans les 
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bautagebuch > bautagebuch/BautagebuchKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/AblehnungKorrigieren se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/BestaetigungsStand se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/ErinnerungVermerk se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/GanzeWocheLeiste se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/RueckzugHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/SchichtBestaetigung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/UnbestaetigtBoard se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — bestaetigung > bestaetigung/ZuvorBestaetigtMarke se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/AlleMitarbeiterKanal se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/ChatAnhang se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/ChatSprache se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/ChatStatus se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/ChatTermin se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/ChatUmfrage se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/DispoChatFaeden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/DispoPosteingang se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/GeburtstagKarte se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > clé AN : le Sakra signale u
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > clé AN : le même verdict r
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > clé AN : le Sakra corrige e
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > clé AN : l'absence signalé
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > clé AN, porte MUETTE : la q
 ✓ |baenke| src/__tests__/m8-nuit-1121/fg-vorschlag-glocke-weg-tabellen-pglite.test.js > NUIT 21.11 · Fahrgemeinschaft, chemin TABLES — « Fahrgemeinschaft möglich » part avec la dernière prop
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/MaChatSchichten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/MaEinreichen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/MaGesendet se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/MaTeamHeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/MitgliedPastille se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/Reaktionen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/TeamGruppen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — chat > chat/WaEmoji se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > clé AN, porte QUI LÈVE : l
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > témoin des cartes : absente
 ✓ |baenke| src/__tests__/m8-nuit-1121/zeitbefund-qualifiziert-glocke.test.js > NUIT 21.11 · Zeitbefund — « bitte qualifizieren » tombe quand le fait est tranché > repository.js garde ses 1567
 ✓ |baenke| src/__tests__/m8-nuit-1121/fg-vorschlag-glocke-weg-tabellen-pglite.test.js > NUIT 21.11 · Fahrgemeinschaft, chemin TABLES — « Fahrgemeinschaft möglich » part avec la dernière prop
 ✓ |baenke| src/__tests__/m8-nuit-1121/fg-vorschlag-glocke-weg-tabellen-pglite.test.js > NUIT 21.11 · Fahrgemeinschaft, chemin TABLES — « Fahrgemeinschaft möglich » part avec la dernière prop
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke-pglite.test.js > NUIT 21.11 · Material — charge-glocke : la cloche du Lager vers l'homme dont la charge monte (serveur) > clé « an 
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ① annahmeKorrigieren vers le haut (1 → 4) > clé AUS : l'app d'aujourd'hui — l'homme n'appren
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ① annahmeKorrigieren vers le haut (1 → 4) > clé « an » : « Material übernommen » sonne ch
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ② Teilannahme du destinataire d'un Transfer (reliquat 3 sur l'expéditeur) > clé AUS : l'app d'a
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ② Teilannahme du destinataire d'un Transfer (reliquat 3 sur l'expéditeur) > clé « an » : « M
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ③ Fehlschlag d'un Transfer (tout retourne sur l'expéditeur) > clé AUS : l'app d'aujourd'hui —
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ③ Fehlschlag d'un Transfer (tout retourne sur l'expéditeur) > clé « an » : « Material übern
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ④ annahmeKorrigieren vers le bas sur un Transfer (voll → 1 : reliquat 3 sur l'expéditeur) > cl
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dateien > dateien/BaustellenPostfach se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — ④ annahmeKorrigieren vers le bas sur un Transfer (voll → 1 : reliquat 3 sur l'expéditeur) > cl
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > témoin des cartes — clé abs
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > témoin des cartes — clé vid
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > témoin des cartes — clé « 
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > témoin des cartes — clé « 
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > témoin des cartes — clé tru
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > témoin des cartes — clé « 
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > témoin des cartes — seule la
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > clé « an » : une correction 
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > clé « an » : la cloche du La
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > clé « an », ② répondu par
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > clé « an », porte muette : l
 ✓ |baenke| src/__tests__/m8-nuit-1121/material-charge-glocke.test.js > NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes > clé « an », porte qui lève 
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dateien > dateien/DokumentAnsicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DatencenterAuffaelligkeiten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DatencenterDossiers se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > le banc joue b
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > clé « an »,
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > clé « an »,
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > clé « an »,
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > clé « an »,
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > clé « an »,
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > TÉMOIN des ca
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-eskalation.test.js > n°152 · Unbestätigte erinnern sous la clé — l'échelon monte APRÈS l'écriture acceptée des Mitteilungen > TÉMOIN AUS, m
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DatencenterNachweisPaket se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DatencenterPlan se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DatencenterSituationen se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ① clé neuve AUS — l'écran d'aujourd'hui > aucun bouton, le message marqué garde son texte (porte ouverte comme en
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ① clé neuve AUS — l'écran d'aujourd'hui > octet pour octet : les props neuves ne changent rien au rendu
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ① clé neuve AUS — l'écran d'aujourd'hui > la pastille compte encore le message marqué
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ② clé neuve AN — le bouton, l'affichage, la pastille > le bouton sur SES messages récents seulement
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ② clé neuve AN — le bouton, l'affichage, la pastille > le Kraftstoff-Manager a le sien, sur son côté
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ② clé neuve AN — le bouton, l'affichage, la pastille > pas de bouton : nurLesen, porte fermée, écran sans la port
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ② clé neuve AN — le bouton, l'affichage, la pastille > un message retiré : « Nachricht zurückgenommen » à la p
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ② clé neuve AN — le bouton, l'affichage, la pastille > la pastille ne compte plus le message retiré
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ③ le geste — motif obligatoire, la porte reçoit l'auteur, le refus revient mot pour mot > la question exige un moti
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ③ le geste — motif obligatoire, la porte reçoit l'auteur, le refus revient mot pour mot > annulé : la porte n'est 
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ③ le geste — motif obligatoire, la porte reçoit l'auteur, le refus revient mot pour mot > le refus de la porte arri
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ④ la porte — la cloche du fil suit, en tâche de fond > clé neuve AUS : la porte ne touche à aucune cloche (l'app 
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ④ la porte — la cloche du fil suit, en tâche de fond > AN : le dernier message du Manager retiré → la cloche du 
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ④ la porte — la cloche du fil suit, en tâche de fond > AN : le dernier message du Mitarbeiter retiré → la cloche
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ④ la porte — la cloche du fil suit, en tâche de fond > AN : un message plus ancien retiré → la cloche porte le s
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ④ la porte — la cloche du fil suit, en tâche de fond > porte muette : le retrait de la cloche ne répond jamais, le
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ④ la porte — la cloche du fil suit, en tâche de fond > porte qui lève : le retrait de la cloche échoue, le messag
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ⑤ le bouton n'est monté que chez le Kraftstoff-Manager > Leitstand › Belege passe la porte au fil
 ✓ |baenke| src/__tests__/m8-nuit-1121/ks-chat-zuruecknehmen-knopf.test.jsx > ⑤ le bouton n'est monté que chez le Kraftstoff-Manager > les écrans du Mitarbeiter ne la passent pas : aucun bouton 
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DatencenterView se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — la relance sonne chez le Mitarbeiter (clé an) > une cloche « Neue Mitteilung » NON LUE pa
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — la relance sonne chez le Mitarbeiter (clé an) > la liste s'écrit par FONCTION : un message
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — la relance sonne chez le Mitarbeiter (clé an) > écriture des Mitteilungen REFUSÉE : verdi
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — la relance sonne chez le Mitarbeiter (clé an) > porte MUETTE : la cloche ne répond jamais,
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — la relance sonne chez le Mitarbeiter (clé an) > porte QUI LÈVE (rejet, puis exception imm�
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DatencenterZuordnen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DokumentFiche se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DokumentPruefDialog se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DokumentPruefung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/DokumentWaehler se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — la relance sonne chez le Mitarbeiter (clé an) > le défaut des cloches passe par la porte d
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — l'interrupteur et le câblage de l'écran > la clé est AUS par défaut (carte absente, vide
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — l'interrupteur et le câblage de l'écran > l'écran prend le chemin neuf SOUS la clé ; cl�
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — l'interrupteur et le câblage de l'écran > TÉMOIN AUS : l'autre branche est le geste d'auj
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — l'interrupteur et le câblage de l'écran > « Erinnerung gesendet » lit le verdict de l'é
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke.test.js > NUIT 21.11 · Unbestätigte erinnern — l'interrupteur et le câblage de l'écran > l'écran n'émet et n'attend lui-même aucune cl
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — datencenter > datencenter/ZielWahl se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — diagnose > diagnose/DiagnoseView se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — diagnose > diagnose/DivergenzAufheben se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — diagnose > diagnose/GateSweepTafel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — diagnose > diagnose/SystemLupe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — diagnose > diagnose/WarteschlangeTafel se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin des cartes 
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin des cartes 
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin des cartes 
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin des cartes 
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin des cartes 
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > clé « an » : la 
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > clé « an » : une
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > clé « an », port
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin d'identité
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin d'identité
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin d'identité
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin d'identité
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin d'identité
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin d'identité
 ✓ |baenke| src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-faellt-mit-der-antwort.test.js > NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu > témoin d'identité
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/BearbeitetGerade se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/DispoGruppe se peint sans poison
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > Y a remplacé X qui avait confirmé : X est nommé, avec le nom des Stammdaten
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > clé de semaine au maId (serveur) : même réponse
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > Y a refusé ou n'a pas répondu : la ligne reste
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > Y a confirmé : rien
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > X est revenu dans la case : rien
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > X tient encore ce jour dans le même Kasten (autre ligne) : rien
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > ambigu — deux autres personnes « bestaetigt » sous la même sKey : rien
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > la même personne sous deux clés (nom et maId) n'est pas un cas ambigu
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > le snap n'est pas celui de la case (autre Baustelle, autre jour, absent) : rien
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > zuvorBestaetigtVon — conf2 seul > X a refusé, autre sKey, case vide, nom introuvable dans les Stammdaten : rien
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > ZuvorBestaetigtMarke — la ligne dans la case du Kasten > clé an : « Zuvor bestätigt von Testa Eins »
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > ZuvorBestaetigtMarke — la ligne dans la case du Kasten > témoin — clé AUS (défaut) : rien, pas un octet
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > ZuvorBestaetigtMarke — la ligne dans la case du Kasten > clé an, rien à dire : rien
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > ZuvorBestaetigtMarke — la ligne dans la case du Kasten > le nom de la clé, et seule la valeur « an » allume
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > câblage d'App.jsx : deux lignes remplacées, aucune insérée > la marque est dans les chips de la ligne du Kasten, à 
 ✓ |baenke| src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx > câblage d'App.jsx : deux lignes remplacées, aucune insérée > borne : App.jsx = 22520 lignes
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/DispoTeamKopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/DispoTeamLeiste se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/DispoTeamPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/DtIcon se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/Moderne se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/TeamAvatar se peint sans poison
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > periodenKey — le Bericht ne change plus de chiffres selon le poste > le mois d un jour du plan est SON mois, pas cel
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > periodenKey — le Bericht ne change plus de chiffres selon le poste > la semaine d un lundi est SA semaine, pas la pr
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > periodenKey — le Bericht ne change plus de chiffres selon le poste > le jour et l annee suivent la meme regle
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > periodenKey — le Bericht ne change plus de chiffres selon le poste > un INSTANT, lui, est range au jour de BERLIN
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > periodenKey — le Bericht ne change plus de chiffres selon le poste > les bords ISO de l annee tiennent (la semaine a
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > periodenKey — le Bericht ne change plus de chiffres selon le poste > ce qui ne se lit pas ne fabrique pas de periode
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > periodenKey — le Bericht ne change plus de chiffres selon le poste > et plus un seul accesseur de l horloge locale n
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-5 — qui bouche « fehlendes Geld », et qui le decide > sans surcharge, le Wortlaut 34 tient mot pour mot
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-5 — qui bouche « fehlendes Geld », et qui le decide > avec une surcharge qui NOMME un role, la decision de la
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-5 — qui bouche « fehlendes Geld », et qui le decide > une surcharge qui n est pas une decision ne rouvre rien
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-5 — qui bouche « fehlendes Geld », et qui le decide > et la PORTE du depot dit la meme chose que l ecran
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-5 — qui bouche « fehlendes Geld », et qui le decide > l ecran et la porte citent LE MEME predicat — plus de
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-7 / S147-8 — la trace nomme l homme, et le bouton se desarme > S147-7 : `r.bearbeiter` n existe pas sur une Rue
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-7 / S147-8 — la trace nomme l homme, et le bouton se desarme > S147-8 : les trois portes de cet ecran se desarm
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S145 / S146 — le Stepper de la demande > S145-2 : la Schicht du jour se relit apres minuit
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S145 / S146 — le Stepper de la demande > S145-3 : « une fois par vehicule et par date » survit au remontage
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S145 / S146 — le Stepper de la demande > S145-5 : une Schicht ABSENTE du plan ne passe plus la porte du Bloc 17
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S145 / S146 — le Stepper de la demande > S145-8 : les documents se rejouent au lieu de s accumuler
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S145 / S146 — le Stepper de la demande > S146-2 : le brouillon suit l identite, il ne s ecrase pas sous la clef « ?
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S145-1 / S148-6 — un octet qu on ne peut pas lire se DIT > S145-1 : DateiLink ne gele plus la decision
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S145-1 / S148-6 — un octet qu on ne peut pas lire se DIT > S148-6 : le clic qui lit l octet du Beleg dit toujours so
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S148-5 / S149-1 — les octets du Beleg se rejouent > les DEUX formulaires gardent leurs ids tant que l envoi n a pas 
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S148-5 / S149-1 — les octets du Beleg se rejouent > l id ne se reutilise QUE pour le meme nombre de pieces
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S149-3 — « non lu » existe enfin > le point rouge ne compte que ce qui est PLUS RECENT que la derniere lecture
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S149-3 — « non lu » existe enfin > ouvrir le fil, c est le lire — et la marque est PAR VISITEUR et par fil
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S149-3 — « non lu » existe enfin > et `offenStandard` ne rouvre plus un fil deja lu
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S149-5 … S150-3 — les deux volets du Verbrauch > S149-5 / S149-8 : la clef de la semaine porte le jour
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S149-5 … S150-3 — les deux volets du Verbrauch > S149-6 : les semaines sont lues de la plus RECENTE d abord, chacu
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S149-5 … S150-3 — les deux volets du Verbrauch > S149-7 : un REFUS ne se dit plus « Keine Woche im Plan »
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S149-5 … S150-3 — les deux volets du Verbrauch > S150-1 / S150-3 : la semaine se choisit meme si le plan arrive ap
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S146-3 / S146-8 — la cloche et la carte > S146-3 : le cache note ce qui est VRAIMENT parti
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S146-3 / S146-8 — la cloche et la carte > S146-8 : la carte decidee se remonte avec les valeurs de la decision
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-3 bis — un bouton qui refuse pour un DROIT dit pourquoi > les quatre boutons de la carte Beleg portent le motif
 ✓ |baenke| src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js > S147-3 bis — un bouton qui refuse pour un DROIT dit pourquoi > la commande Lohnabzug aussi — son verrou est passag
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/TeamChat se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dispoteam > dispoteam/TeamPushHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — dokumentation > dokumentation/DokumentationBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — durchfuehrung > durchfuehrung/DurchfuehrungBoard se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — durchfuehrung > durchfuehrung/PraesenzKontrolle se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/AdressenErfassen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/AssistentPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/BaremEditor se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/BaustelleEigentum se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/DispoFalten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/DistanzKorrektur se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/ErsatzListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/GeoLauf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/ImportVorschau se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/KastenAuftrag se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/KontingentMarke se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/KontingentPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/NachweisPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/NamensWahl se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/NichtGesendetMarke se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/PlanKonflikte se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/PlanPraesenz se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke-tabellen-pglite.test.js > NUIT 21.11 · Unbestätigte erinnern, chemin TABLES — la cloche de la relance chez le Mitarbeiter > le décor est c
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/PlanSendenKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/PlanungsPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/PlanungsVergleich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/SaatPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/SchichtDetail se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke-tabellen-pglite.test.js > NUIT 21.11 · Unbestätigte erinnern, chemin TABLES — la cloche de la relance chez le Mitarbeiter > TÉMOIN clé ab
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/WaZeileHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — einsatzsteuerung > einsatzsteuerung/WochePruefen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — erfahrung > erfahrung/ErfahrungAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fahrgemeinschaft > fahrgemeinschaft/FahrgemeinschaftBereich se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke-tabellen-pglite.test.js > NUIT 21.11 · Unbestätigte erinnern, chemin TABLES — la cloche de la relance chez le Mitarbeiter > TÉMOIN clé «
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fahrgemeinschaft > fahrgemeinschaft/FgNichtOptimiert se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fahrgemeinschaft > fahrgemeinschaft/FgProbleme se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fahrgemeinschaft > fahrgemeinschaft/FgSchichtIndikator se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fahrgemeinschaft > fahrgemeinschaft/FgStatistik se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fahrgemeinschaft > fahrgemeinschaft/FgSzenarien se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fahrgemeinschaft > fahrgemeinschaft/FgVorschlaege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/AnfrageZuordnen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/BussgeldTeil se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/FahrzeugAkte se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/FahrzeugBedarf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/FahrzeugProtokollSheet se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/FuehrerscheinWaechter se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke-tabellen-pglite.test.js > NUIT 21.11 · Unbestätigte erinnern, chemin TABLES — la cloche de la relance chez le Mitarbeiter > TÉMOIN clé «
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/FuhrparkBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/FuhrparkWaechter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/ReparaturFreigabe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/SchadenMelden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/TeamFahrzeuge se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — fuhrpark > fuhrpark/TeamFahrzeugeAnsicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ketten > ketten/AufgabenKetteBlock se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ketten > ketten/ErneuerungVorschlaege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ketten > ketten/ErsatzKetteHost se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ketten > ketten/ErsatzSimulation se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ketten > ketten/ErsatzVorbereiten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ketten > ketten/KetteSteuerung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/BerichtChips se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/BerichtEingang se peint sans poison
 ✓ |baenke| src/__tests__/m8-nuit-1121/erinnern-glocke-tabellen-pglite.test.js > NUIT 21.11 · Unbestätigte erinnern, chemin TABLES — la cloche de la relance chez le Mitarbeiter > clé « an » :
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/BerichtLeser se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/EntscheidungsSicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/Entscheidungsfeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/GfAbteilungLeiste se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/GfAufgabenblick se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/GfCockpit se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/GfKontrolle se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/GfLeitlinien se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/GfReiter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/KoordinationWaechter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/MeineZiele se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — koordination > koordination/TeamleiterBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/AnfrageFrise se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/ChatZuruecknehmenKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/DateiLink se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/FahrtenWahl se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/FreigabeFahrten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffAbweichungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffAnfrage se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffAusgabeRueckgabe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffBuchhaltung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffDossier se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffEinstellungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffHeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffLeitstand se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffMaEingang se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffNavigationsListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffPostfach se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/KraftstoffWaechter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/LeitstandAnfragen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/LeitstandBelege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/LeitstandBericht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/LeitstandDoppelbelege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/LeitstandRueckzahlungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/LeitstandZuordnung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/MeineAnfragen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/MitAutoRecap se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/RevisionKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/RueckzahlungAusnahmen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/TagAbsageGruende se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/TransaktionsChat se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/VerbrauchMeineWoche se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/VerbrauchWoche se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/WegToleranzEinstellung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/Wochenprognose se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — kraftstoff > kraftstoff/ZeitOrdnungWahl se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/ErloesMehrfach se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/ErloesSchirm se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/IstNachAblageHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/KorrekturGrundFeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnBereiche se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnDossier se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnDrehAnsicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnEingangTafel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnEinreichungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnKopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnManagementView se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnMenagePanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnNachweisListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnPlanLuecken se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnPostfach se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnPruefDialog se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnPruefPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnSec se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnZeitraumEinstellung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnZentrale se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnwBearbeiten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnwTab se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/LnwVorbereitung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/NachtraegeAbrechenbar se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/PflichtListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/PflichtOffen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/RechnungAbgleich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/SakraKanal se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/SakraLnBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — ln > ln/SakraLnSuivi se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/AbwesenheitHinweise se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/ArbeitstageKaesten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/AzkAuszahlungFelder se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/AzkEinstellungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/AzkModusJeMa se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/AzkMonatsentscheid se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/BueroKalender se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/BueroPersonal se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/BueroTab se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/DatevPnrFeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/DatevPnrUebernahme se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/EinsatzbereichFeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/FeiertageListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/FuhrparkAbzuegeTeil se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/IstzeitFehltHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/KlaerungTab se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/KonditionenGueltigAb se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/LohnBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/LohnBetragHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/LohnPostfach se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/LohnSperrenBaustelle se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/LohnabzuegeTab se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/NachweisSammelPdf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/NachweisTab se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/PruefassistentPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/RechnungsausgangImport se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/SammelFreigabeKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/SammelRuecknahmeKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/StundensatzMatrix se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/UrlaubKuerzungEntscheidung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/VertragsWochenstunden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/VmaAussendienstFeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/ZuschlagRegelZusatz se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/ZuschlagSaetze se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — lohn > lohn/sammelRueckfrage se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/FuerDichPlatz se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/HeuteAufgaben se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/HeuteFreiQuellen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/HeuteHeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/HeuteKarten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/KopfZeile se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/NeuInTeamQuellen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/SchichtFahrgemeinschaft se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/TabBadges se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — maHeute > maHeute/TeamRestZaehler se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/AusgabeArtWahl se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/BaustellenQr se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/LagerAbgleich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/LagerWarnung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MatCodeWarnung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialAktionSheet se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialAusgabeRueckgabe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialBaustellen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialFotoAnhang se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialLage se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialLageVerbrauch se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialMaBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialMiete se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialModulKopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialPostfach se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialQrCodes se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialScan se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialVerbrauchsart se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialVerfolgung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialVorschlaege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialWaechter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialWocheRecap se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/MaterialWochenRueckblick se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/VerlustMaMelden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — material > material/VerlustMelden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — mitteilungen > mitteilungen/MitteilungenChatTeile se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — mitteilungen > mitteilungen/MitteilungenZentrale se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notation > notation/MaStellungnahme se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notation > notation/StellungnahmeBanner se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notation > notation/StellungnahmeBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notifications > notifications/NotificationBell se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notifications > notifications/NotificationCenter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notifications > notifications/NotifyAbweisung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notifications > notifications/PushAufsHandy se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notifications > notifications/PushEinladung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notifications > notifications/PushErreichbarkeit se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — notifications > notifications/PushOptIn se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — papierkorb > papierkorb/PapierkorbAnsicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — pflichten > pflichten/PflichtenDeckung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/AkteAnsicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/Checkliste se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/EinsatzProjektChip se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/KontrolleErfassung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/KontrolleVorbereiten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/LvLosePanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/LvWaechter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/MachbarkeitPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/NachtragNachweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/NachtragZahlung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/ProjektFacette se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/ProjekteBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerAlarm se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerAntrag se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerCockpit se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerKurve se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerLos se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerLosWahl se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerLoseVergleich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerLv se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerMengeGenehmigt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerParameter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projekte > projekte/TrackerRegister se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/AkustikAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/AufbauAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/AustauschAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/BedarfAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/BeispielWahl se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/BesetzungAbgleich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/BesetzungVorschlag se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/BetraAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/BlattEingabenAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/BlattVorschau se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/DossierAblauf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/DossierListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/DossierPdfKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/EinweisungAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/ErgebnisSeite se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/ErsteSchritte se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/FaAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/FaAbschnitt1 se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/FaOhneProjektierung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/FunktionenVerzeichnis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/HandschalterAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/HeuteZuTun se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/HinweisKarten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/HinweiseKlaeren se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/KalkulationAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/KastenSipla se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/KiHilfeEinstellung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/LageplanAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/LageplanZeichnung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/LeseberichtAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/LfAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/LfAbschnitt1 se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/LfBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/ManuellErfassung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/MaterialHausregeln se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/NeueFassung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/ParameterAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/PersonalMaterialSeite se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/PlanungAusSipla se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/ProjektierungBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/PrueflisteAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/Rechenweg se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/RechenwegAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/RegelwerkEditor se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/SchichtProjektierung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/SchichtenSerie se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/Schritte se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/SonderAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/StreckenbandAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/SystemAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/UnterschriftenAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/VersionVergleich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/WeitereAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/WochenplanAbschnitt se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/WochenplanTafel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/Zeichen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — projektierung > projektierung/felder se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — schale > schale/Mobbar se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — schale > schale/SchirmKopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — schale > schale/SeitenGruppe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — schale > schale/ZeitumstellungHinweis se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/BilanzSchirm se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/BilanzWoche se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/DossierListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/DossierSchirm se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/Herkunft se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/JosanBand se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/JosanKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/JosanTiroir se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/KatalogSchirm se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/KiSchalter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/Lage se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/LageKetten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/LageMitarbeiter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/LageZiele se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/StartIcon se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/VerbundenKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/VerbundenPanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — smart > smart/WoerterbuchSchirm se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/BefundRueckwege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/DatevEinstellungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/KostenInventar se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/KundenAuswertung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/LohnkostenAblage se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/StatistikBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/Wirtschaft se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — statistik > statistik/WirtschaftCockpit se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — todo > todo/AufgabePanel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — todo > todo/AufgabeSchirm se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — todo > todo/BerichtKennzahlenBand se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — todo > todo/ErinnerungenSenden se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — todo > todo/Kalender se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — todo > todo/TeamAufgaben se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — todo > todo/TodoEcke se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/KautionSchluessel se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/MaUnterkunftKommend se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UkProbleme se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftBedarf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftBuchhaltung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftEntscheidung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftHaeuser se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftParameterEditor se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftPostfach se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftSucheAufgaben se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftUebersicht se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftVertraege se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftWaechter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftWoche se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — unterkunft > unterkunft/UnterkunftZuordnungen se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verlauf > verlauf/VerlaufView se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/BestaetigungenTab se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/FunktionsListe se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/KundenStammdaten se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/PersonalSuche se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/PlansperreJeFunktion se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/RueckwegKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/SchulungOrtFeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/UebertragVerfallWaechter se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/UrlaubJahreswechselKnopf se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — verwaltung > verwaltung/VerwaltungBereich se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — zeitbefund > zeitbefund/IstOhnePerson se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — zeitbefund > zeitbefund/MindestGrundFeld se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · rendu hors ligne — zeitbefund > zeitbefund/Zeiterfassung se peint sans poison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · la portée du rendu hors ligne > ⑧ aucune tolérance n'est périmée — un nom excusé doit VRAIMENT tomber
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · la portée du rendu hors ligne > ⑨ les écrans qui ne peignent RIEN sont exactement ceux-ci, et chacun a sa raison
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · la portée du rendu hors ligne > ⑩ la toile n'est pas blanche : soixante-seize écrans peints, huit cent mille caractères
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · le même monde, sans les droits > aucun écran ne montre de poison NI ne tombe quand le lecteur n'a pas le droit
 ✓ |baenke| src/__tests__/audit-schirm-rendu.test.js > AUDIT · lohn/ZuschlagRegelZusatz — ses exports nommés, peints règle par règle > chaque composant exporté, sur chaque règle Zuschlag du 
 Test Files  15 passed (15)
      Tests  632 passed (632)
```
