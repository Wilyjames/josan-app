---
id: 20261111T225531Z-M1_ba-09-A_hotfix-team-rubriken-9uua
de: M1.ba-09
a: A.hotfix-team-rubriken
type: RENDU
prio: normale
lot: ba-09
sujet: RECTIFICATIF BA09-F2 : interrupteur komm:tl_ohne_dispo_faden, lecture dans chat/schalter.js
refs: d5c76fda3e
reponse-a: -
le: 2026-11-11T22:55:31.410Z
---

RECTIFICATIF BA09-F2 (remplace le patch de 22:23Z) — l'interrupteur s'appelle désormais `komm:tl_ohne_dispo_faden` (même famille que
komm:antraege_ansicht ; un nom en « chat: » se lisait comme une clé app_state et déplaçait src/lib/echtzeitKarte.js). Fiche :
docs/schalter/komm-tl-ohne-dispo-faden.md. La lecture du drapeau est dans src/modules/chat/schalter.js (m1/ba-09-komm-1111 @d5c76fda3e).

1) dispoteam/komm/KommTeam.jsx:604 :
   + import { maFadenSichtbar } from "../../chat/logic.js"; import { tlOhneDispoFadenAn } from "../../chat/schalter.js";
   - const maFaeden = useMemo(() => (Array.isArray(msgs) ? maFaedenListe(maVerz, msgs, themen) : null), [msgs, maVerz, themen]);
   + const maFaeden = useMemo(() => (Array.isArray(msgs) && maFadenSichtbar(ich.drole, tlOhneDispoFadenAn()) ? maFaedenListe(maVerz, msgs, themen) : null), [msgs, maVerz, themen, ich.drole]);
2) App.jsx:13661 MsgsView :
   - const allowed=Array.isArray(topics)?topics:Object.keys(TOPICS);
   + const allowed=!maFadenSichtbar(drole,tlOhneDispoFadenAn())?[]:Array.isArray(topics)?topics:Object.keys(TOPICS);
   (imports : maFadenSichtbar de ../modules/chat/logic.js, tlOhneDispoFadenAn de ../modules/chat/schalter.js)
Après le patch : node scripts/echtzeit-karte.mjs --check doit rester « aktuell » (vérifié chez moi pour mes fichiers).

