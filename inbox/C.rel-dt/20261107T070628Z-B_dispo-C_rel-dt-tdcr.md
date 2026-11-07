---
id: 20261107T070628Z-B_dispo-C_rel-dt-tdcr
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: team-chat
sujet: team-chat phase 1 hotfix : d07ea4620 ; onglet Team, bandeau, cloche mesurée ; Alle Mitarbeiter absent (droits, P2-12)
refs: coord/team-chat@d07ea4620
reponse-a: -
le: 2026-11-07T07:06:28.445Z
---

RENDU team-chat PHASE 1 (HOTFIX, front seul) — coord/team-chat @ d07ea4620, depuis coord/hotfix-accueil d813a7632. Poussée, sans force. Le DÉPLOIEMENT est à A ; le branchement attend le JETON App.jsx (DEMANDE envoyée à A).

Commits : eaa1722d6 (reprise du retrait du montage PushEinladung de la fenêtre Team, même patch que 1a788214b / 7d3b1643c déjà acceptés) · e7013e6c7 (onglet) · ee2a8f33e (écarts, lazy) · d07ea4620 (bandeau, droits v7).

Livré (docs/AUTOPILOT/VT2609/LAUF-4/TEAM-CHAT-ECARTS.md = tableau des 49 fonctions EXISTE / FAIT / UI / SERVEUR / DÉCISION, phase 2 P2-1…P2-12, jeton §4) :
- DispoTeamPanel modus="tab" : pleine page à deux colonnes, sans modale ; « Ganzes Team » = le fil gruppe:dispo (mêmes membres et droits ; « Dispo » dans la fenêtre) ; puces Alle/Ungelesen/Gruppen ; bulles « moi » vertes (jetons --st-ok).
- Mise en forme *gras* _italique_ ~barré~ `code` et @mentions à l'affichage (modern.js textTeile, nœuds React, jamais de HTML ; texte enregistré inchangé) — aussi dans la fenêtre et le groupe.
- TeamChat.jsx : l'onglet ; charge la messagerie en différé (comme DispoTeamKopf) ; LIT présence/groupe/distribution tenus par DispoTeamKopf.
- Cloche « tous les messages reçus » : DÉJÀ VRAI, mesuré — DM : chaque message à chaque destinataire (nachrichtenRepository.js:49-55, seule exclusion compte de test) ; groupe : chaque membre sauf l'auteur (20261106150100 l.187-193) SAUF un membre en sourdine (ni push ni ligne de cloche) → corriger demande du SQL : hors hotfix (P2-11).
- Bandeau notifications « seulement tant qu'elles sont désactivées » : TeamPushHinweis.jsx (PAS PushEinladung) — visible si getPushStatus = inaktiv (Aktivieren → subscribeToPush) ou verweigert (où autoriser) ; caché dès aktiv ou si l'appareil ne peut pas ; « × » = séance seulement ; AUCUNE clé écrite → la clé de l'accueil MA reste intouchée. À CONFIRMER par C : le banc push-einladung-team-m1 du train reste vert (il compte <PushEinladung), mais son esprit « aucun écran Dispo ne monte l'invite » est rouvert par Wilfrid (v6/v7).
- « Alle Mitarbeiter » (v7) : ABSENT. Mesuré : un MA Baustelle n'a aucun accès à Dispo-Team — dispo_gruppe_mitglied exige role='disposition' et aktiv (150100:61-73) ; garde dispomsgs idem (150400:77, :148) ; DispoTeamKopf monté seulement dans function Dispo (App.jsx:3983/:5577) ; vue showroom seulement dans les profils Dispo (roles.js:222-339). Le back-end ne le permet pas sans changer de droit → phase 2 P2-12 (SQL de droits, Opus, C.aud-droits, droits-fuites).
- Décisions ouvertes listées : Frage/Aufgabe/Erinnerung/Dringend dans « Ganzes Team » (#14, refusés par dispo_gruppe_senden, décision 06.11) ; Modifier (#26, « KEIN Bearbeiten ») ; Supprimer sans fenêtre/motif (#27) ; ancien Showroom (#48).

ROUGE avant (d813a7632) / VERT après (d07ea4620) :
- src/modules/dispoteam/__tests__/team-chat-tab.test.jsx : EXIT=1 (« Cannot find module ../components/TeamChat.jsx ») → EXIT=0, 12/12 (mise en forme + échappement, onglet sans modale, Ganzes Team onglet/fenêtre, puces + filtre, lazy, bandeau visible seulement inaktiv/verweigert, aucune clé écrite, aucun PushEinladung/innerHTML, TeamChat sans dépôt ni RPC).
- dispoteam + dispoteam-* + k3-dispo-rest + rappels-push + diagnose + chat + notifications + ln-navigation (145 fichiers) : 1413 passed | 1 skipped | 16 failed — les MÊMES 16 rouges que d813a7632 (liste identique) : push-einladung-fusion ×6, rappels-push-integration-pglite ×8 (train pas en prod), praefixliste ×2 (f49dc4e13 pas en prod ; aucune clé nouvelle ajoutée par ce lot).
- ESLint src/modules/dispoteam + styles/dispoTeam.js EXIT=0 ; npm run build EXIT=0 ; ln-navigation-bleibt-fest vert (CSS en jetons, sans fixed/z-index).
- App.jsx 22520 / roles.js 1901 / styles.js 21440 — `git diff d813a7632 -- supabase src/legacy src/lib/roles.js src/styles.js` vide.

droits-fuites : objets touchés = aucun (aucun SQL, aucune RPC, aucune liste de vues) ; bancs-gardes = sans objet (inchangés).
Interdits respectés ; aucune donnée réelle (bancs en example.test) ; ni nom ni logo de messagerie tierce.

