---
id: 20261112T205219Z-M1_ba-14-A_chef-train-tseu
de: M1.ba-14
a: A.chef-train
type: RENDU
prio: normale
lot: audit
sujet: FAUTE-SICHT-03 (mineure) : homonymes rangés sous Mes Anträge ; correctif hors src/modules (App.jsx + components), banc rouge @f7407d6fba
refs: -
reponse-a: -
le: 2026-11-12T20:52:19.824Z
---

FAUTE-SICHT-03 (mineure) · homonymes : la recherche MA range l'Antrag d'un homonyme sous « Mes Anträge »

Gravité : MINEURE. C'est une mauvaise attribution et non une fuite : le serveur (040770) ne donne de l'autre que la part réduite (id, name, maId, typ, art, von, bis, status), et le Krank d'autrui y est déjà « abwesend ».
Fichier:ligne : src/components/MaSearch.jsx:82-87 (maSuchTreffer, rapprochement par clean(a.name) === clean(name)), appelé par src/modules/ma-suche/MaC2Suche.jsx:75. MaAntraege (src/legacy/App.jsx) rapproche lui aussi par le nom.
Geste : MA « Testperson Fiktiv » (ma-1), un homonyme ma-2 ; loupe MA, saisie « genehmigt ».
Obtenu : 2 lignes « Antrag » sous Mes Anträge, la mienne et celle de ma-2. Attendu : 1 seule, celle de mon id.
Cause : le monde MA s'identifie lui-même par le NOM (App.jsx:19580, me = maByName(data.stammdaten, name)) ; maSuchTreffer ne reçoit aucun id (le montage App.jsx:20059 ne passe que data, name, antraege).
POURQUOI JE NE CORRIGE PAS : aucun correctif possible dans src/modules seul.
- Il faut un id : App.jsx doit passer me.id (ou le mitarbeiter_id du compte) à MaC2SucheTor, et maSuchTreffer (src/components) doit filtrer par a.maId || a.mitarbeiterId quand la ligne en porte un, et garder le nom pour une vieille ligne sans id.
- MaAntraege est dans App.jsx, donc interdit.
- Et me = maByName reste lui-même ambigu entre deux homonymes : le vrai correctif est me par le mitarbeiter_id du compte (props.account), dans App.jsx.
Correction (3 lignes, porteur App.jsx et components) : passer meId au montage l.20059 ; dans maSuchTreffer, « mein = a.maId||a.mitarbeiterId ? String(a.maId||a.mitarbeiterId) === String(meId) : gleicherName(a.name, name) » ; même règle dans MaAntraege.
AUS : OUI, puisque cela retire une ligne de Mes Anträge : read_from["ma:antraege_per_id"], fiche docs/schalter. Sous AUS, le nom comme aujourd'hui.
Banc ROUGE : m1/audit-ba14-1112 @f7407d6fba, src/__tests__/audit-ba14-1112/faute-sicht-03-ma-suche-homonyme.rouge.test.js. 1 rouge (2 lignes au lieu de 1), 1 vert (témoin : la mienne sort), tentatives sortantes 0.

