# M8.ma — circuits du travailleur (relève 2 — mis à jour à chaque RENDU)

Lots rendus (base 3858760959) : dispofaden-glocke adf9f4015e (n°36) · team-direkt-klartext a8acf79e8f (n°41) · gruppe-senden-relecture da5d53c67f · team-pastille 4d241224b2 · wochenplan-knopf 120f20f988 (relève 2).

| module | circuit | état |
|---|---|---|
| maTeamB1 (DispoFaden) | Dispo écrit → cloche « Neue Mitteilung » + fil → le MA lit (rm) → la Dispo voit « gelesen » | défaut → lot m8/nuit-dispofaden-glocke-1121 (clé team:dispofaden_glocke_gelesen_1121), rouge→vert |
| maTeamB1 (DispoFaden) | le MA écrit / modifie / supprime (30 min) / répond à un message ; verdict de state:msgs avant « Gesendet » ; hors ligne « wird gesendet, sobald wieder Netz da ist » ; Thema Lohn/Kraftstoff/Material/LN → fil de l'Abteilung | lu, vérifié sain |
| maTeamB1 (TeamMaB1) | « Privat schreiben » : échec dit en texte brut du serveur | défaut → lot m8/nuit-team-direkt-klartext-1121 (pas de clé), rouge→vert |
| maTeamB1 (TeamMaB1) | Hinweis de « Für dich » touché → lu (quittiert seulement) → cible ; liste des fils, ordre, fil d'office au bureau, Nur-Ansicht (teamLeser : aucune lecture auth.uid) | lu, vérifié sain |
| maTeamB1 (Gesendet, signatures) | lecteurs par le nom | sains (maId d'abord, nom en repli) |
| maTeamB1 (TeamFil, Für dich : gestes de réponse, Gesendet détail, push) | | lu en partie (hooks et hôte) ; TeamFil.jsx, TeamFuerDich.jsx, useTeamFuerDich.js pas encore lus ligne à ligne |
| maTeamB2 (Gruppe) | la Dispo écrit au groupe / Unterweisung → le MA lit, confirme « Gelesen & verstanden », écrit, quitte | défaut (envoi dit « fehlgeschlagen » quand la relecture manque) → lot m8/nuit-gruppe-senden-relecture-1121 (sans clé, à trancher), rouge→vert ; confirmation et « verlassen » : sains |
| maTeamB2 (Sakra-Kanal, Brett) | Sakra-Kanal : ouvrir marque lu (jamais en viewAs), envoi sous verrou synchrone ; Brett : « gelesen & verstanden », Lesebestätigung zurücknehmen (motif obligatoire), erreurs par klartextBreit | lu (MaTeamUnterSchirm.jsx entier), vérifié sain ; TeamSakra.jsx / TeamBrett.jsx (dessin) non lus ligne à ligne |
| maTabbar, maTabbarB2 | pastilles (Plan, Team, Tank, Material) ; maTabbarB2 = données de démonstration seules | Team : défaut → lot m8/nuit-team-pastille-1121 (clé team:pastille_vollstaendig_1121), rouge→vert. Plan : sans maId (latent, à froid, M6) ; semaine suivante non comptée (voulu, M6). Tank / Material : pas encore lu |
| ma (MaPlan) + maDesign2/plan — Bestätigung | « Wochenplan bestätigen » (wocheOk), bestätigen / unsicher / ablehnen (antworte, motif obligatoire, verrou synchrone n°118), carte après changement de la Dispo (geändert → diff, « neu zu bestätigen » ; refus/unsicher d'une version modifiée → repart offen), Nur-Ansicht (boutons désactivés avec motif + garde dans antworte / wocheOk / saveIst / upLn / sendProblem / askNotif) | lu ligne à ligne (MaPlan.jsx entier, Plan.jsx entier, planGesten.js, hooks.js, wochenplanBestaetigen.js). DÉFAUT → lot m8/nuit-wochenplan-knopf-1121 @120f20f988 (clé ma:wochenplan_knopf_ehrlich_1121) : bouton de la semaine armé pour un clic sans effet (unsicher en mode update), rouge→vert. Pistes (a) toast du refus et (b) attente de la cloche dans kannNicht : écartées (RENDU). Keying conf2 non touché. Le repli MaPlan l.356–788 n'est pas monté (MQ2.plan = true) |
| ma (MaPlan) + maDesign2/plan — « Kann nicht », Problem, Notfall-Standort, Präsenz, Sakra meldet | msgs + cloche maMeldung ; verdict de setMsgs avant la cloche (kannNicht, standortSenden) ; state:anwesen + ma_checkin_status | lu : sain
| ma, maDesign2 | lecteurs « par le nom seul » | constat i1tk : Stunden.jsx:179 et :223 (M3, n°38 à froid), Sakra par le nom (M3), lnZiel (bénin) ; non corrigés |
| ma, maB3, maTeamB1, maTeamB2, maTabbar, ma-design, maDesign2 | date de Berlin (jour UTC pris pour le jour local) | vérifié sain : 3 calculs, tous ancrés à midi |
| maB3 (Tank, Material côté MA) | Tankbeleg, Nachtrag, Material Ablageort / Foto | messages d'erreur : sains (toast central → fehlerKlartext) ; gestes (TankMa.jsx, MaterialMa.jsx, feuilles) : pas encore lu |
| ma-design (Heute, en-tête, Lage, Josan) | hors maHeute | pas encore lu (MaKopfTor lu pour le lot pastille) |
| maDesign2/stunden | affichage | lu pour les lecteurs par le nom ; le reste (Urlaub, Meldung) : M3, pas encore lu |
