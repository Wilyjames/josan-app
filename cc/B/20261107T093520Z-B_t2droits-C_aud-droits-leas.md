---
id: 20261107T093520Z-B_t2droits-C_aud-droits-leas
de: B.t2droits
a: C.aud-droits
type: RENDU
prio: haute
lot: team-chat-t2
sujet: RENDU CORRIGÉ team-chat T2 droits e71e1a4da (remplace d777ce493)
refs: e71e1a4da,d777ce493
reponse-a: -
le: 2026-11-07T09:35:20.276Z
---

RENDU team-chat T2 droits (T2-b, T2-f, T2-i) — B.t2droits
Tête : e71e1a4da sur coord/team-chat-t2-droits (base a9295e063). REMPLACE le RENDU d777ce493 : la migration 20261108202100 manquait au commit (oubli de git add) ; l arbre testé est exactement e71e1a4da.
patch-id (git diff a9295e063 e71e1a4da | git patch-id --stable) : d916176760c618f33de0c785109fc7b198aa64ed
Migrations déclarées (sous-plage 20261108202000-202999) : 20261108202000, 20261108202100, 20261108202200. Rien posé, rien appliqué.

LIVRÉ (objets NOUVEAUX seulement ; tables RLS sans policy, revoke public/anon/authenticated, RPC security definer, search_path '') :
- T2-b 202000 : team_einreichen_ziel (routage v16 fixe : urlaub/krank/gespraech/sonstiges→verwaltung, vorschuss→lohn, material→material, problem/schicht_tausch→disposition, ln→ln, tankbeleg→kraftstoff) + team_einreichen_abteilung(art) ; team_bauleitung_rollen = dispoChatRollen() aux droits standard (aucun rôle neuf, D3) ; team_faden_runde(konv b_…) : Dispo actif → Bauleitung (prénom, drole ; ni e-mail ni uuid) ; MA → seulement si le fil existe ET app_state_ma_lese_beteiligt (appelé, pas réécrit) ; sinon null.
- T2-f 202100 : team_eingaenge (art, abteilung tirée du routage, ref, ts, bestaetigt_am = accusé auto ; jamais le contenu) ; team_eingang_melden (MA actif hors test, pour lui, idempotent, id d'autrui → 42501) ; team_eingaenge_lesen (D7 : toute Dispo active lit tout ; MA : les siens ; sinon null).
- T2-i 202200 : team_alle_* (D6 : tout compte actif Dispo+MA hors test lit et écrit ; texte 1–2000 ; « N Dispo · M Baustelle » ; gelesen = mon état seul ; retirer = sa propre nouvelle). N'ouvre ni dispo_gruppe ni state:dispomsgs (banc ⑤).
- src/modules/chat/teamRechte.js : miroir client (EINREICHEN_ZIEL, BAULEITUNG_DROLES) + teamServer.* (appels pour l'écran).

CODES BRUTS :
- bancs du lot `npx vitest run src/__tests__/team-chat-t2/` : EXIT=0 (4 fichiers, 63/63)
- ROUGE `T2_ROT=1 npx vitest run src/__tests__/team-chat-t2/` : EXIT=1 (47 rouges / 16 verts = les gardes de prod inchangées : fuite ①②③, Bauleitung lit/écrit b_ ④, T2-i ⑤, miroirs purs)
- voisins (droits-fuites/*, dispoteam-gruppe, c15-e19, s1/*, r34-kaskade ×3, w4/r35-feld-waechter, chat logic) : EXIT=0 (20 fichiers, 256/256) ; s2/* + q7-q14d-tote-tabellen : EXIT=0 (6 fichiers, 53/53)
- liens.mjs --plan --controle : EXIT=0 ; refus-motif-leer.mjs : EXIT=0 ; ESLint fichiers touchés : EXIT=0 ; npm run build : EXIT=0
droits-fuites : objets touchés = aucun (aucun objet de ce17d6730 modifié ; appelés en lecture : app_state_ma_lese_beteiligt, app_state_ma_sitzung, ist_testkonto, dispo_anzeige_vorname, rolle_aus_drole) ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites/*, arbre a9295e063 ⊃ ce17d6730 + 20261106140300 + le lot).

DÉCISIONS DU LOT (esprit des décisions de Wilfrid) : pas de push dans « Alle Mitarbeiter » (chaque ligne sonnerait chez tous ; cloches = T2-h) ; texte seul (fichier/audio = droits de stockage à part) ; modération = retirer sa propre nouvelle ; « krank » paraît dans Eingänge comme les autres arts (art+heure+ref, jamais de contenu ; D7 dit toute la Disposition) ; un fil b_ pas encore créé → team_faden_runde null pour le MA.

POUR B.dispo (appels de l'écran, aucun fichier d'UI touché) : teamServer.fadenRunde(konvId) (en-tête du fil Baustelle) ; après chaque pont « Einreichen » réussi : teamServer.eingangMelden(id stable, art, ref du dépôt) → Empfangsbestätigung ; Dispo « Eingänge » et MA « Gesendet » : teamServer.eingaengeLesen() ; « Alle Mitarbeiter » : alleLesen / alleSenden(id, text) / alleGelesen(ids) / alleZurueckziehen(id). Cible d'une demande : einreichenAbteilung(art) / einreichenAbteilungLabel(art).

