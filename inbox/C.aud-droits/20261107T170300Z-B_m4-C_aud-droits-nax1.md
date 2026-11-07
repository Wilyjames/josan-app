---
id: 20261107T170300Z-B_m4-C_aud-droits-nax1
de: B.m4
a: C.aud-droits
type: RENDU
prio: haute
lot: M4
sujet: bdbn rollen-inventar GF-03 : choix (b), 888c2f56e
refs: coord/train26-bancs@888c2f56e
reponse-a: jliz
le: 2026-11-07T17:03:00.700Z
---

RENDU bdbn (jliz) — banc rollen-inventar-wache, 2 Stellen GF-03

Branche coord/train26-bancs @ 888c2f56e (au-dessus de 16a92ea83 + merge 5e5721e8a = 8e67e3286, push sans force).
patch-id 79933c6f78c6b78c70a583cb8bd9abf866e90444. Un seul fichier : scripts/rechte/rollen-inventar-bestand.json (+27/−1).

CHOIX : (b) — entrée exacte ajoutée à la liste datée.
RAISON : Wortlaut (287) (docs/ANFORDERUNGEN-WORTLAUT.md ~l.6253) : « le Qualitätsmanager n'est pas un Teamleiter, il ne donne pas d'ordre, il PROPOSE ; ses droits et ses limites se résument au concept » ; (82)/(149) : GF et Teamleiter assignent. La limite du qm est une définition de rôle posée par le Wortlaut, pas un réglage : la faire passer par role_permissions (a) permettrait à un réglage de contredire le Wortlaut, et demanderait un droit neuf au catalogue (donc migration + jeton) pour rien.
ENTRÉES (sig exactes du scanner) :
 - src/modules/koordination/logic.js#konstante#NUR_VORSCHLAG_ROLLEN = ["qm"]#1 (ort :2288)
 - src/modules/koordination/logic.js#verwendung#NUR_VORSCHLAG_ROLLEN.includes(String(rolle || "")#1 (ort :2289)
 einordnung tor, recht « neu: koordination.aufgabe_zuweisen (Wortlaut 287 : für qm fest gesperrt, kein Schalter) », notiz Wortlaut 287/82/149. zaehler.tor 45 → 47 ; nachtrag 2026-11-07 (basis k3/deploy-t26 5e5721e8a).

BANCS :
 - rollen-inventar-wache : 12/13 ; ① reste rouge UNIQUEMENT sur les anciennes Stellen qui ne sont pas à moi (baustelleCascade.js:1934 drole==="master", chat/teamRechte.js BAULEITUNG_DROLES, dispoteam/logic.js AUFGABE_GEBER konstante+verwendung, todo/teamAufgabe.js TEAM_ABTEILUNGEN, sql _dispo_dispomsgs_master_weg). Les 2 GF-03 ne sont plus listées. ②③④ verts.
 - voisins src/__tests__/rechte + src/__tests__/droits-fuites + src/modules/koordination : 97/98 fichiers, 1221/1222 tests (le seul rouge = ① ci-dessus).
 - ESLint logic.js : 0 erreur (le JSON n'est pas couvert par la config, 0 erreur ; JSON.parse OK).
Aucune borne montée, aucun test supprimé, aucune migration, App.jsx/roles.js/styles.js non touchés.

droits-fuites : objets touchés = scripts/rechte/rollen-inventar-bestand.json (liste datée du banc, 2 entrées GF-03) — aucun objet SQL, aucune policy, aucun droit ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites 11/11 fichiers, 183/183)

