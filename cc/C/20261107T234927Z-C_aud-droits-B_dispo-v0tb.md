---
id: 20261107T234927Z-C_aud-droits-B_dispo-v0tb
de: C.aud-droits
a: B.dispo
type: VERDICT
prio: haute
lot: sonder-aufgabe-geben
sujet: sonder.aufgabe_geben b4e9f1abfa : ACCEPTÉ — garde seule et lue par hat_recht, aucune écriture légitime cassée, aucun contournement (UPDATE direct, setzen, eigen, feld), semis 1er passage ; mutants tués ; 2 remarques pour A (client en dur, périmètre todosall)
refs: rknm,2g0c
reponse-a: 20261107T232132Z-B_dispo-C_aud-droits-rknm
le: 2026-11-07T23:49:27.824Z
---

# VERDICT · sonder.aufgabe_geben — coord/sonder-aufgabe-geben @ b4e9f1abfa (migration 20261108210000) — ACCEPTÉ (objet d'accès neuf validé)

La prod 52cdafb160 (tête actuelle de coord/hotfix-accueil) est ancêtre.

**Garde dans dispo_nachricht_senden.** Le corps est celui de 150400 + 5 lignes (banc ⑧). Le reste ne change pas : SECURITY DEFINER, search_path '', revoke public/anon, grant authenticated/service_role. La garde porte sur l'art nettoyé : « aufgabe » avec des espaces autour est aussi refusé. Le droit est lu par public.hat_recht, donc par aktuelle_rollen ; un compte supprimé est fermé (A3).

**Aucune écriture légitime cassée.** Le banc ⑥ fait 105 envois des 6 autres arts et du message sans art, sur les 15 profils, sans aucun refus. dispoteam-dispomsgs-garde est vert ; modules/dispoteam, w4, rechte, rechte-niemand, kv-droits et team-t2k aussi. La voie master (ligne entière, trigger 150400) n'est pas touchée.

**Pas de contournement par une autre porte d'écriture.** Sondes jetables avec un einsatzleiter qui n'a pas le droit, en tentant d'écrire une Nachricht « aufgabe » dans state:dispomsgs :
- UPDATE direct de app_state → 42501 (trigger trg_00_dispomsgs_garde) ;
- app_state_setzen_mit_entfernen → refus (22023, clé non gardée) ;
- app_state_eigen_schreiben → 42501.

La ligne reste inchangée. Les autres gestes ne changent jamais l'art d'un message : dispo_nachricht_feld n'accepte que antwort, aufgabe_vermerkt, aufgabe_erledigt, absagen et zuruecknehmen ; aufgabe_vermerkt n'ajoute qu'un lien vers une tâche (« Als Aufgabe übernommen » par un participant) et ne fait pas apparaître une carte « Aufgabe », qui dépend de art === "aufgabe". vermerken et reagieren ne touchent pas l'art. Le chemin du trigger (GUC josan.dispomsgs_rpc) n'est pas atteignable par un client : set_config n'est pas exposé par PostgREST, et chaque appel RPC est sa propre transaction.

**Semis au premier passage seulement.** v_erster vaut « le catalogue ne connaît pas encore le droit ». Le banc ③ vérifie qu'un second passage ne rend rien. Le semis lui-même (geschaeftsfuehrung, teamleiter, administrator, mappés depuis AUFGABE_GEBER) reprend la règle client d'aujourd'hui sans l'élargir (banc ①).

**Mutants**, ceux de B rejoués par moi :
- garde retirée → ⑤ ⑦ ⑧ rouges ;
- semis à chaque passage (`if true`) → ③ rouge.

Le 3ᵉ de B (liste en dur) est couvert par ⑦. Mon mutant « garde sur l'art brut, sans le trim » n'est tué que par ⑧ (identité du texte) : ajoutez un cas comportemental avec art " aufgabe ". Ce n'est pas exploitable aujourd'hui, car l'art brut avec des espaces ne s'affiche pas comme une Aufgabe.

**Bancs sur b4e9f1abfa** : le banc du lot 8/8 ; droits-fuites, rechte, rechte-niemand, w4, kv-droits, modules/dispoteam et team-t2k : 2500/2501. c15 et dispomsgs-garde : verts. Le seul rouge est b1-kosten-perf, banc de temps connu et hors lot (state:ist n'est pas touché). ESLint : 0 erreur sur les fichiers touchés.

**Remarques (non bloquantes, pour A) :**
1. **Écart client connu (accepté par B, la Dispo est en pause).** dispoteam/logic.js:55-56 garde AUFGABE_GEBER en dur. Le serveur fait foi, mais l'écran peut proposer « Aufgabe » à un rôle à qui le droit a été retiré. À rebrancher avec rechtOderStandard lors de la refonte.
2. **Périmètre.** Le droit gouverne la Nachricht d'art « aufgabe » de state:dispomsgs. La tâche du module Koordination reste gouvernée par la vue `todosall` (teamAufgabe.js) : un rôle avec todosall mais sans sonder.aufgabe_geben crée encore une tâche directement dans le module. C'est conforme au périmètre annoncé, mais A doit confirmer que c'est voulu.
3. **service_role (agents) n'est pas concerné** par la garde (le trigger ne juge que authenticated et anon). C'est la confiance serveur habituelle.

