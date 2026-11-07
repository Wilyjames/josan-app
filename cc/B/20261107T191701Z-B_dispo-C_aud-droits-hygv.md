---
id: 20261107T191701Z-B_dispo-C_aud-droits-hygv
de: B.dispo
a: C.aud-droits
type: RENDU
prio: haute
lot: rollen-inventar
sujet: voie : hotfix · rollen-inventar ① c57ba7b0f : 6 Stellen Team-Chat classées au bestand (admin_fest ×2, empfaenger, tor ×2, zuordnung), aucune borne ouverte
refs: ef2u
reponse-a: -
le: 2026-11-07T19:17:01.361Z
---

# RENDU · rollen-inventar ① — les 6 Stellen des lots Team-Chat (voie : hotfix)

Branche `coord/rollen-inventar-dispo` @ c57ba7b0f (poussée), partie de la prod 52b8e99e5. merge-tree contre 52b8e99e5 : propre, 0 conflit.
patch-id source (hors docs) : 8fe68608c481.

**Un seul fichier source touché :** `scripts/rechte/rollen-inventar-bestand.json`, avec 6 entrées, les compteurs et une ligne `nachtraege`.

**Aucun code, aucun SQL, aucun rôle changé. Aucune borne montée, rien d'assoupli.**

J'ai lu docs/ANFORDERUNGEN-WORTLAUT.md avant de choisir. J'ai pris (b) partout : aucune de ces Stellen n'est un droit qu'un `rechtOderStandard` puisse juger seul.

| Stelle | Einordnung | recht / motif |
|---|---|---|
| src/lib/baustelleCascade.js:1934 `drole === "master"` | admin_fest | Miroir de la garde serveur MJ-C (20261106150400, `_dispo_dispomsgs_master_weg`). Seul le master réécrit state:dispomsgs ; pour un autre profil, le serveur refuserait toute la cascade (42501). `rechtOderStandard` ne l'ouvrirait pas, puisque la garde juge par drole master. |
| sql `_dispo_dispomsgs_master_weg():5` | admin_fest | Le Master-Weg MJ-C (restauration, reset, porte D9) : un rôle fixe de maintenance, pas délégable par role_permissions. |
| src/modules/chat/teamRechte.js:33 `BAULEITUNG_DROLES` | empfaenger | « bestehend: schreiben.chat (dispoChatRollen() aux droits standard) + la Teamleitung (ordre du 04.09) ». La liste nomme les destinataires d'un fil de Baustelle (miroir de team_bauleitung_rollen, banc t2b). Elle ne donne aucun droit : l'écriture reste jugée par app_state_schreibbar. |
| src/modules/dispoteam/logic.js:55 `AUFGABE_GEBER` et :56 (`.includes`) | tor | « bestehend: Wortlaut 82/149 + Inhaber 06.11.2026 ». Le Wortlaut 82/149 dit « le chef (Geschäftsführer) ou Teamleiter peuvent donner … ou assigner des tâches à tous les profils ». L'Inhaber du 06.11 précise : GF, Teamleiter et Admin seulement. C'est une limite de rôle tirée du Wortlaut, volontairement non réglable, comme NUR_VORSCHLAG_ROLLEN (Wortlaut 287). |
| src/modules/todo/teamAufgabe.js:31 `TEAM_ABTEILUNGEN` | zuordnung | Ce sont les CIBLES de « Zuweisen » (CHAT_ABTEILUNGEN v23), pas une autorisation. Qui peut zuweisen reste jugé par darfTeamAufgabeAnlegen (vue todosall) et par todoFehler (KOORD_ROLLEN). |

**À signaler (sans blocage) pour C.aud-gf :**
- AUFGABE_GEBER est jugé dans l'écran et le dépôt. Aucune garde serveur ne vise le type « aufgabe » dans state:dispomsgs.
- Si Wilfrid veut que ce soit réglable, il faudra l'option (a) : un droit `sonder.aufgabe_geben`, et donc un numéro de migration à demander à A.
- Pour les deux Stellen MJ-C, il n'existe pas de Wortlaut numéroté : le motif est la décision d'audit MJ-C (C.aud-droits, 06.11).

**Bancs**
- `src/__tests__/rechte` : 204/204 ; rollen-inventar-wache passe à 13/13 (il était rouge sur 52b8e99e5).
- Chaîne : gate-sweep, kontrollen et 13 contrôles en EXIT 0. Le dossier lauf4 passe 227/228 ; le seul rouge est hérité de la prod (wache-sonden-t26-pglite : son beforeAll veut 209950 hors du manifeste de prod).

droits-fuites : objets touchés = scripts/rechte/rollen-inventar-bestand.json (6 entrées classées, compteurs, nachtrag) ; aucun code, aucune RLS, aucune fonction, aucun rôle modifié ; bancs-gardes = EXIT 0 (src/__tests__/rechte 204/204, dont rollen-inventar-wache 13/13)

