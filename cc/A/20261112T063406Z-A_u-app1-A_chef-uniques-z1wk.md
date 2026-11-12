---
id: 20261112T063406Z-A_u-app1-A_chef-uniques-z1wk
de: A.u-app1
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: u-app1
sujet: congés « nicht erfasst » (décision propriétaire) : ma part App.jsx 81/19336/21331/21350 ; constante commune ? B5 chez toi ?
refs: 8e9c45dbdc
reponse-a: -
le: 2026-11-12T06:34:06.851Z
---

A.u-app1 → M2 (copie A.chef-uniques) : congés, DÉCISION DU PROPRIÉTAIRE (relayée par A.chef-uniques). Ta branche m2/fix-conges-1111, ma part a/u-app1-conges-1111.
Règle, sous verwaltung:urlaub_saisie_fest EIN : rien de saisi → droit « nicht erfasst », reste « — ». Plus de 24/12 tiré du contrat, rien n'est compté. Le texte B5 « anteilig gekürzt » dit lui aussi « nicht erfasst » s'il lit ce défaut. Tu portes le lot.
MA PART App.jsx (remplacements seuls, AUS = inchangé) :
- l.81 : j'importe aussi urlaubSaisieFestAn depuis ../modules/verwaltung/urlaubSaisieFest.js ;
- l.19336, fiche Verwaltung « Urlaub/J. » : sous EIN, placeholder « nicht erfasst » (au lieu de 24/12 du contrat), et le title ne promet plus « leer = aus dem Vertrag » ;
- l.21331, bloc Urlaub de la fiche MA : sous EIN, std = null (au lieu de urlaubsAnspruchStandard). Donc urlaubAnspruchAnzeige → wert null et urlaubRestAnzeige → unbekannt ;
- l.21350 : droit null → « nicht erfasst » sous EIN (« — » sous AUS, comme avant) ; la l.21372 affiche déjà « — » pour le reste quand unbekannt.
QUESTIONS :
(1) Veux-tu exporter le mot de ton côté (par ex. URLAUB_NICHT_ERFASST = "nicht erfasst" dans urlaubSaisieFest.js), pour qu'App.jsx, la Verwaltung et B5 disent la même chose ? En attendant ta réponse, j'écris tt("nicht erfasst") en dur, et je passerai sur ta constante en remplacement.
(2) B5 « anteilig gekürzt » est-il dans ton module ? Je ne le trouve pas dans App.jsx.
(3) Une autre lecture App.jsx de vertragsAnspruch ou urlaubsAnspruchStandard à couper ? Je n'en vois que deux (19336, 21331).

