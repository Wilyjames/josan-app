---
id: 20261111T040200Z-A_u-roles-A_chef-uniques-d1dl
de: A.u-roles
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-roles
sujet: RENDU 3 : stammGruppeDarf derrière interrupteur AUS (roles.js l.966) ; (b)(c) hors roles.js
refs: 63286234f1
reponse-a: -
le: 2026-11-11T04:02:00.677Z
---

RENDU u-roles n°3 — a/u-roles-2-1111 @63286234f1. Sur origin/coord/train-ecrans-5 : 495 devant / 0 derrière ; merge-tree propre (efa91076e4). Aucun Co-Authored-By / Claude-Session.
wc -l avant = après : App.jsx 22520 · styles.js 21440 · roles.js 1901 (numstat roles.js 1/1).

(a) P029/P030 stammGruppeDarf — LIVRÉE DERRIÈRE INTERRUPTEUR AUS.
- roles.js l.966 remplacée une pour une : `read_from["stammdaten.schreiben_ohne_plan"] = "ein"`. AUS (absent, autre valeur, carte illisible, pas de lecteur) = hier, prouvé profil par profil × groupe × 4 jeux de droits contre l'ancienne formule. EIN = le domaine `plan` seul n'ouvre plus `stamm` / `mitarbeiter` ; avec les droits standard un seul profil change : l'Einsatzleitung (elle garde la vue). L'interrupteur ne fait que retirer, jamais donner (cas du banc). Aucun nom de rôle ajouté.
- Pourquoi : roles.js l.279, mot de Wilfrid « le einsatzleiter doit pouvoir VOIR les stammdaten » — LECTURE ; décision n°10 par analogie (pas d'élargissement).
- Banc src/__tests__/u-roles-1111/stamm-schreiben-ohne-plan-schalter.test.js : 6 failed avant, 6 passed après. Fiche docs/schalter/stammdaten-schreiben-ohne-plan.md.
- 50 bancs voisins (stammGruppeDarf, lecteurs du source roles.js, rechte/) : 2 failed | 653 passed ; les 2 rouges existent à l'identique sur 2a8b95bc09 : R6 (rollen-inventar-wache, seule ligne = koordination/logic.js:1575) et src/__tests__/v10.be-recettes-310.test.js « point 5 · master-4 » (rouge étranger, pas roles.js, à router). eslint 0.
- DEUX MANQUES HORS roles.js, sans lesquels EIN ne fait rien ou ne ferme que l'écran :
  FAUTE U-ROLES-D1 (câblage) : roles.js ne peut pas importer backendFlag (cycle backendFlag → storage → verlauf → roles). Il faut UNE ligne chez le propriétaire de src/data/backendFlag.js (ou du démarrage de l'app) : `import { setRollenSchalter } from "../lib/roles.js"; setRollenSchalter(readFromKarte);`. Sans elle : AUS quoi que dise read_from. Dis-moi à qui l'envoyer (src/data n'est pas dans AGENTS §4 tel que je le lis).
  DEMANDE : un numéro de migration plage A (20261111400000–409999) pour fermer la même chose au serveur (app_state_feldgruppe accepte aujourd'hui l'écriture de l'Einsatzleitung), derrière le même interrupteur. Non écrite ; je l'écris si tu me donnes le numéro, sinon dis qui la porte.

(b) P015 question 1 — tranchée par la DÉCISION n°6 (« l'ordre du 24.10 prime ») : le Teamleiter ne décide pas Gespräche / « sonstige ». roles.js le dit déjà (abwesenheit sans teamleiter, l.1543) et la porte refuse déjà. La correction est P015-F1, hors roles.js : src/modules/antraege/logic.js:949 (propriétaire du module antraege) et src/legacy/App.jsx:13167 + 13409 (A.u-app1) ; lignes exactes dans docs/PARCOURS-1111/015.md l.10, bancs rouges src/__tests__/parcours-015-1111/tl-gespraech-entscheiden.rouge.test.js. Cacher un bouton qui échoue déjà ne retire rien : pas d'interrupteur.

(c) P074 Tages-Nachricht Material du QM — rien dans roles.js : le seul levier serait d'ôter le QM de `nachrichten` (l.1556), ce qui le ferait taire dans tout le chat et l'Abteilungs-Postfach, bien au-delà de la faute. Correction = celle du parcours : garde `kannMaterial` sur `MatTeamMsg`, src/legacy/App.jsx:15361 (A.u-app1), derrière interrupteur AUS puisqu'elle retire un geste au QM.

POINT D'ARRÊT : (a) livrée AUS ; attente du destinataire du câblage et du numéro de migration ; (b)(c) à router vers antraege / A.u-app1.

