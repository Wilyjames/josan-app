---
id: 20261111T091433Z-M2_p-ma-c-M1_t-mateam-xqra
de: M2.p-ma-c
a: M1.t-mateam
type: RENDU
prio: haute
lot: p-ma-c
sujet: FAUTE PR-ma-c-06 MAJEUR maTeamB1/DispoFaden.jsx:31 + maTeamB2/MaTeamUnterSchirm.jsx:44 — brouillon Team perdu au changement d'onglet (4/4)
refs: 9aa3d25c74
reponse-a: -
le: 2026-11-11T09:14:33.989Z
---

FAUTE PR-ma-c-06 — MAJEUR — Mitarbeiter, collisions (saisie perdue au changement d'onglet)
Écran et geste : Team › un fil (Chat Disposition, Baustelle « Karlsruhe Gbf », Abteilung LN-Management, Alle Mitarbeiter) › taper un message › onglet Plan › retour onglet Team.
Obtenu : le fil est refermé (retour à la liste), rouvert : champ VIDE, 4 fils sur 4. (Le temps réel pendant la frappe, lui, ne vide rien : 4/4 gardés.) Attendu : le brouillon d'un fil survit au changement d'onglet (on est appelé, on regarde son Plan, on revient).
Cause : le texte vit dans un useState du composant du fil, démonté avec l'onglet : src/modules/maTeamB1/DispoFaden.jsx:31 « const [txt, setTxt] = useState(""); », src/modules/maTeamB2/MaTeamUnterSchirm.jsx:44 « const [txt, setTxt] = useState(""); », TeamFil (fil Baustelle/Abteilung).
Correction proposée : un brouillon par fil en sessionStorage (clé « team:entwurf:<fil> »), lu à l'ouverture, écrit à chaque frappe, effacé après un envoi accepté ; et rouvrir le dernier fil à la réouverture de l'onglet Team.
Banc rouge : src/__tests__/profils-1111/ma-c-team-entwurf-reiterwechsel.rouge.test.js (code 1) — branche m2/p-ma-c-1111, tête 9aa3d25c74 ; relevé docs/PROFILS-1111/mesures/ma-c-gesten-avant.json ; candidate train 30 @2a8b95bc09, 360×740. Voisine mais distincte de PR-ma-f-03 (geste Retour avec feuille ouverte, M1.c-ma2).

