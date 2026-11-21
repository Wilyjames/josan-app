# M8.ma — circuits du travailleur (relève 2, état final au 2026-11-21T02:58Z) — PÉRIMÈTRE CLOS

Lots rendus (base 3858760959, aucun rebase) — relève 1 : dispofaden-glocke adf9f4015e (n°36) · team-direkt-klartext a8acf79e8f (n°41) · gruppe-senden-relecture da5d53c67f · team-pastille 4d241224b2. Relève 2 : wochenplan-knopf 4fdce1a049 (n°60, clé ma:wochenplan_knopf_ehrlich_1121) · ln-upload-ehrlich f1f589cd4e (SEUL, App.jsx l.1988, sans clé).

| module | circuit | état |
|---|---|---|
| ma (MaPlan) + maDesign2/plan — Bestätigung | « Wochenplan bestätigen » (wocheOk), bestätigen / unsicher / ablehnen (antworte : motif obligatoire, verrou synchrone n°118, optimiste puis retour sur refus), carte après un changement de la Dispo (geändert → diff + « neu zu bestätigen » ; refus / unsicher d'une version modifiée → repart offen ; Schicht ajoutée → « kam NACH deiner Bestätigung dazu »), hors ligne (WARTET_TEXT), Nur-Ansicht | lu ligne à ligne (MaPlan.jsx, Plan.jsx, planGesten.js, hooks.js, wochenplanBestaetigen.js, befehle.js). DÉFAUT → lot m8/nuit-wochenplan-knopf-1121 @4fdce1a049 : bouton de la semaine armé pour un clic sans effet (unsicher en mode update), rouge→vert. Pistes (a) et (b) de la relève 1 : écartées. Keying conf2 et bestaetigung/* : non touchés |
| ma (MaPlan) + maDesign2/plan — LN | hochladen (upLn), digital erfasst, entfernen (mot LÖSCHEN), mois clos dit et non refusé, Sakra seul dépose | DÉFAUT → lot m8/nuit-ln-upload-ehrlich-1121 @f1f589cd4e : « LN hochgeladen — Danke! » sans le verdict (refus, file hors ligne), rouge→vert. Constat non corrigé : lnDigital / lnEntfernen (planGesten.js l.116–142) écrivent encore sans lire le verdict (« LN entfernt » dit tout de suite) — même famille, possible maintenant que setLnState rend son verdict |
| ma (MaPlan) + maDesign2/plan — Ist-Zeit | saveIst (rueckmeldung, mois clos → Klärung Lohn, cloche ist_abweichung) | lu, CONSTAT seul (M3) : sain, rien à signaler |
| ma (MaPlan) + maDesign2/plan — Kann nicht, Problem, Notfall-Standort, Präsenz, Sakra meldet | msgs + cloche maMeldung ; verdict de setMsgs avant la cloche ; state:anwesen + ma_checkin_status | lu : sain |
| maDesign2/plan — Fahrgemeinschaft, Unterkunft, PSA | Ich komme / Kann nicht mitfahren (motif) / Problem melden ; invalidation des vues ; slot Unterkunft ; PSA bestätigt | lu : sain |
| maDesign2/plan — texte allemand des cartes | statuts, bandeaux, feuilles | lu : correct. Constat mineur : le label « Warum kannst du nicht? (geht an die Einsatzleitung) » sans tt() (planGesten.js l.37) |
| ma + maDesign2/plan — droits (Sakra / Teamleiter en vue travailleur) | nurLesen = !maAnsichtSchreibrecht(viewAs).darfSchreiben (App.jsx l.19573) ; chaque bouton d'écriture désactivé avec son motif ou absent ; garde dans antworte, wocheOk, saveIst, upLn, sendProblem, askNotif, FgSektion | lu : sain. Constat mineur : le bouton « Chat » de la ligne Sakra (Plan.jsx l.609) reste actif en Nur-Ansicht — il change d'onglet, rien ne s'écrit (TeamMaB1.oeffneDirekt garde nurLesen) ; les lignes d'équipe, elles, sont muettes |
| ma (MaPlan l.356–788) | repli MQ2.plan aus | NON MONTÉ (MQ2.plan = true, constante) : code mort, pas un défaut d'app |
| maTeamB1 (DispoFaden) | Dispo écrit → cloche + fil → le MA lit → « gelesen » | défaut → lot dispofaden-glocke (relève 1) ; écrire / modifier / supprimer / répondre : sain |
| maTeamB1 (TeamMaB1) | Privat schreiben, Hinweise, liste des fils, Nur-Ansicht | défaut → lot team-direkt-klartext (relève 1) ; le reste : sain |
| maTeamB1 (TeamFil) | lire (alsGelesen, jamais en Nur-Ansicht), écrire (clé d'envoi gardée d'un essai à l'autre, brouillon gardé sur échec), pièce jointe, vocal, fil archivé | lu ligne à ligne : sain. Constat mineur non prouvé : `busy` est un état (pas un verrou synchrone) — le message est dédoublonné par sendeSchluessel, une pièce jointe pourrait être déposée deux fois |
| maTeamB1 (Für dich) | TS-1 Zusagen / Absagen (motif) → cloche au demandeur + cloche « beide sind einverstanden » aux décideurs (retirée si la réponse est reprise) ; Checkliste / Gesehen → team_anforderung_antworten (la Dispo lit le compte dans son panneau, pas de cloche : voulu) ; relecture après chaque réponse ; verrou par id | lu ligne à ligne (useTeamFuerDich.js, TeamFuerDich.jsx, fuerDichPalette.js, SQL) : sain. « Tausch an mich » (team_tausch) : circuit DORMANT et documenté (anforderungen/tauschAntragRoute.js : vorschlagen sans appelant, entscheiden sans écran) |
| maTeamB1 (Gesendet, push) | TeamGesendet, useTeamMaGesendet, teamPush | lu : sain |
| maTeamB2 (Gruppe, Sakra-Kanal, Brett) | lire, confirmer, écrire, quitter | défaut → lot gruppe-senden-relecture (relève 1) ; TeamGruppe / TeamSakra / TeamBrett (dessin) lus : sains |
| maTabbar, maTabbarB2 | pastilles Plan, Team, Tank, Material | Team : défaut → lot team-pastille (relève 1). Plan : même juge que le clic (wochenplanListe) — cohérent avec le lot wochenplan-knopf. Tank : belegFehlt, sain. Material : compte « Noch bei mir » (meinMaterialNetto), pas les Übergaben à confirmer — voulu (09.11), à trancher par qui tient Material |
| maB3 (Tank) | Neue Anfrage, Beleg senden / nachreichen (ids gardés d'un essai à l'autre), fil du Tankbeleg, Konto, Notfall / Korrigieren / Zurückziehen (clés AUS) | lu (TankMa.jsx, feuilles) : sain |
| maB3 (Material) | Übergabe : alles / teilweise / ablehnen (même porte uebergabeBestaetigen), Foto zuerst, Scan, Rückgabe garée hors ligne dite | lu (MaterialMa.jsx gestes, MaterialBlattUebergabe, materialUebergabe.js) : sain |
| ma-design (Heute, Lage, Josan, en-tête) | MaHeute.jsx (héros, check-in par la porte unique, Zur Unterschrift, Aushänge, Alles zur Schicht, Neu in Team), heuteBasis.js, DeineLage, MaLage, josanOeffnen, paletteKopf | lu : affichage et portes de l'hôte, sain |
| maDesign2/stunden | Stunden.jsx, gemeldet.js | lu, CONSTAT seul (M3) : lecture et portes vers le Plan ; lecteurs par le nom déjà envoyés (i1tk) |
| ma, maB3, maTeamB1, maTeamB2, maTabbar, ma-design, maDesign2 | date de Berlin | vérifié sain (relève 1) |

## Relève 3 (trois lots du QCM 04:52Z, EMPILÉS sur N2 2fa30c8c64)
| module | circuit | état |
|---|---|---|
| dispoteam (Postfach › Aktionen) | n°105 · « Schulung zuweisen » → Mitarbeiter | défaut → lot `m8/nuit-schulung-zuweisung-glocke-1121` @d872e1de3c, clé `schulung:zuweisung_glocke_1121` AUS ; rendu 05:39Z |
| ln (LN-Management → Koordination) | n°180 · entrée « LN abgelehnt » après l'acceptation | en cours |
| statistik (Befund → porteur) | n°183 · cible de la cloche du Befund | en cours |
