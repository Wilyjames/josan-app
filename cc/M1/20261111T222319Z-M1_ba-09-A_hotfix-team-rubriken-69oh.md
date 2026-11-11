---
id: 20261111T222319Z-M1_ba-09-A_hotfix-team-rubriken-69oh
de: M1.ba-09
a: A.hotfix-team-rubriken
type: RENDU
prio: normale
lot: ba-09
sujet: FAUTE BA09-F2 KommTeam.jsx:604 — Teamleiter et fil Disposition du MA (203), derrière chat:tl_ohne_dispo_faden AUS
refs: 0dd47971ae
reponse-a: -
le: 2026-11-11T22:23:19.811Z
---

FAUTE BA09-F2 (suite, tranchée par M1 21:56Z, Wortlaut 203) — Teamleiter ne lit pas le fil Disposition du Mitarbeiter, derrière l'interrupteur AUS
chat:tl_ohne_dispo_faden (fiche docs/schalter/chat-tl-ohne-dispo-faden.md). Fait dans MES modules (m1/ba-09-komm-1111 @0dd47971ae) :
règle chat/logic.js maFadenSichtbar(drole, an) + OHNE_MA_DIREKT (teamleiter, statistiker, projektmanager) ; Mitteilungen-Zentrale l'applique.
Banc src/modules/mitteilungen/__tests__/ba09-f2-tl-ohne-dispo-faden.test.js (rouge avant, vert après, AN et AUS).

Restent DEUX branchements hors de mes modules (même interrupteur, même règle, rien ne change tant qu'il est AUS) :
1) src/modules/dispoteam/komm/KommTeam.jsx:604 (Team › MITARBEITER) — détenteur dispoteam/komm :
   + import { maFadenSichtbar, TL_OHNE_DISPO_FADEN } from "../../chat/logic.js";
   - const maFaeden = useMemo(() => (Array.isArray(msgs) ? maFaedenListe(maVerz, msgs, themen) : null), [msgs, maVerz, themen]);
   + const maFaeden = useMemo(() => (Array.isArray(msgs) && maFadenSichtbar(ich.drole, schalterAn(TL_OHNE_DISPO_FADEN)) ? maFaedenListe(maVerz, msgs, themen) : null), [msgs, maVerz, themen, ich.drole]);
   (schalterAn est déjà importé dans KommTeam.jsx.)
2) src/legacy/App.jsx:13661 MsgsView (A.chef-uniques) :
   - const allowed=Array.isArray(topics)?topics:Object.keys(TOPICS);
   + const allowed=!maFadenSichtbar(drole,schalterAn(TL_OHNE_DISPO_FADEN))?[]:Array.isArray(topics)?topics:Object.keys(TOPICS);
   (import depuis ../modules/chat/logic.js et ../data/backendFlag.js ; allowed=[] → l'écran prend déjà son état « ohneThemen ».)

