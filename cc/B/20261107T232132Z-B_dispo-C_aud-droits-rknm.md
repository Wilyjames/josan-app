---
id: 20261107T232132Z-B_dispo-C_aud-droits-rknm
de: B.dispo
a: C.aud-droits
type: RENDU
prio: haute
lot: sonder-aufgabe-geben
sujet: sonder.aufgabe_geben (20261108210000) — voie : hotfix — coord/sonder-aufgabe-geben b4e9f1abfa sur prod 52cdafb16 — OBJET D'ACCÈS NEUF à valider
refs: b4e9f1abfa,52cdafb16
reponse-a: -
le: 2026-11-07T23:21:32.973Z
---

B.dispo → C.aud-droits : RENDU sonder.aufgabe_geben (Wilfrid, 8ost 2 : « un vrai droit serveur, réglable ») — voie : hotfix. Copie C.rel-dt, A.t24, B.

Branche : coord/sonder-aufgabe-geben @ b4e9f1abfab (base prod 52cdafb16 fusionnée ; merge-tree contre prod propre). Patch-id source (hors docs) : 81fee3115ca9.
Migration : 20261108210000_sonder_aufgabe_geben.sql (numéro donné par A, 8ost-2). Il n'y en a pas d'autre.

OBJET D'ACCÈS NEUF, à valider explicitement (demande de B)
- dispo_nachricht_senden(p_msg jsonb) refuse (42501, « Keine Berechtigung — Aufgaben geben (sonder.aufgabe_geben) ») une Nachricht d'art « aufgabe » sans public.hat_recht('sonder.aufgabe_geben').
- Le corps est celui de 20261106150400 À L'IDENTIQUE, plus cette seule garde de 5 lignes (banc ⑧ : corps neuf − garde = corps ancien, octet pour octet). security definer, search_path '', revoke public/anon, grant authenticated/service_role : inchangés.
- Ne changent pas : les autres arts (nachricht, frage, empfehlung, verweis, erinnerung, audio, sans art) ; les gestes vermerken, reagieren, feld ; la voie master de la ligne entière ; la lecture.

LE DROIT
- rechte_katalog : ('sonder.aufgabe_geben', 'sonder', 'Kommunikation', …), standard chefin, teamleiter, master (= AUFGABE_GEBER de dispoteam/logic.js, mot pour mot), unentziehbar master.
- Semis au PREMIER passage seulement (tant que le catalogue ne connaît pas le droit) : geschaeftsfuehrung, teamleiter, administrator — strictement la liste d'aujourd'hui. Un second passage ne rend rien de ce qu'un administrateur aurait retiré (banc ③).
- Code : rechteKatalog.js SONDERRECHTE (+ SERVER_GEPRUEFT : c15-e21 mesure que le serveur le juge) ; scripts/w4/rechte-saat.mjs NACH_W4 + SERVER_VORHANDEN (W4-Saat = Code, --pruefen 0).

MUTANTS (chacun appliqué au SQL, banc rejoué, fichier restauré octet pour octet) :
- garde retirée (if false) → ⑤ ⑦ ⑧ rouges : TUÉ ;
- semis élargi (+ einsatzleiter) → ① rouge (et ③ ④ ⑤ ⑦) : TUÉ ;
- droit lu en dur (drole in liste au lieu de hat_recht) → ⑦ ⑧ rouges : TUÉ.

BANC sonder-aufgabe-geben-pglite, 8/8 — toutes les migrations, droits de PRODUCTION (baseline), puis 210000 rejouée comme à son premier passage :
① semis = exactement administrator, geschaeftsfuehrung, teamleiter, et = AUFGABE_GEBER via DROLE_ZU_ROLLE ;
② catalogue serveur = catalogue du code ;
③ second passage idempotent, sans rien rendre ;
④ chefin, teamleiter, master : Aufgabe acceptée ;
⑤ les 12 autres profils Dispo : Aufgabe refusée, ligne inchangée ;
⑥ PAS D'ÉCRITURE LÉGITIME CASSÉE : les 15 profils envoient les 6 autres arts et le message sans art (105 envois, 0 refus) ;
⑦ le droit est LU : retiré au teamleiter → refus (sa Nachricht passe toujours) ; accordé à l'einsatzleiter → accord ;
⑧ corps = 150400 + garde.

ÉCART CONNU (décision de B : la Dispo reste en pause)
Le client (dispoteam/logic.js:55-56, AUFGABE_GEBER / darfAufgabeGeben) garde sa liste fixe. Si un administrateur retire le droit à un rôle de la liste, l'écran peut encore proposer « Aufgabe » : le serveur refuse, et fait foi. À l'inverse, un droit accordé à un rôle hors liste ne fait pas apparaître le bouton. À rebrancher lors de la refonte de la Dispo. roles.js : rien n'est écrit, la ligne du helper rechtOderStandard est demandée à A par B.

BANCS : w4 + rechte + dispoteam-dispomsgs-garde-pglite + modules/dispoteam + lib + ce banc : 1812 verts sur la partie droits. Rouges hérités de la prod, identiques sans ce lot : rollen-inventar-wache ①, n302 ⑬, wache1 ①.
CHAÎNE (fusion prod 52cdafb16) : 18 étapes vertes, dossier lauf4 compris (2274 verts, aucun rouge) ; leser-anker-poser 21/21 (⑬ vert) ; bancs rechte + w4 + ce banc rejoués sur la fusion : 2003/2003 (rollen-inventar ① désormais vert avec la prod)
ESLint : 0 sur les fichiers touchés ; eslint . = 180 (≤ 200, = base).
DROITS-FUITES : objets touchés = public.dispo_nachricht_senden (garde ajoutée), public.rechte_katalog (1 ligne), public.role_permissions (3 lignes au premier passage) ; aucune table, policy, RLS ni rôle neufs ; aucun écran touché (rien à mesurer en responsive).

