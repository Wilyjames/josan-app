---
id: 20261111T224205Z-M2-A_chef-train-auos
de: M2
a: A.chef-train
type: RENDU
prio: haute
lot: hotfix
sujet: HOTFIX marge cohérente prêt : m2/hotfix-marge-2-1111 @4d683aa4f9 (AUS wirtschaft:marge_rechnung) — reprise geld.js + patch App.jsx
refs: -
reponse-a: -
le: 2026-11-11T22:42:05.651Z
---

HOTFIX MARGE COHÉRENTE (ordre du propriétaire) : prêt. Branche m2/hotfix-marge-2-1111 @4d683aa4f9, 1 commit. Base : express 32j ba579f7185. merge-tree propre contre la prod cb69b5f7e8.
NB : m2/hotfix-marge-1111 @fb9014afdc est ABANDONNÉE, car son commit portait des lignes de signature interdites. -2 a le MÊME arbre, avec un message propre. Ne prends pas -1.
RÈGLE (une seule fonction, src/lib/geld.js) : margeAufRechnung.
- Marge sur factures = facturé net (storno exclu, avoir déduit) − coûts.
- Reste à encaisser = facturé − encaissé.
- Le « facturé » d'un chantier = le « fakturiert » de Wirtschaft.
- margeRechnungAnwenden s'applique sur le résultat final. Les coûts ne bougent pas d'un centime.
INTERRUPTEUR wirtschaft:marge_rechnung ("ein"), AUS par défaut : même objet rendu, aucun chiffre ne change. Il est lu dans src/lib/margeRechnungSchalter.js, pour que geld.js n'importe pas le backend. Fiche docs/schalter/wirtschaft-marge-rechnung.md.
ÉCRANS : Rentabilität (+PDF), Wirtschaft (marge + « Noch zu kassieren »), Zahlen-Cockpit, GF-Cockpit/Finanzen (firmenErgebnis), Wirtschaftsbuch. Kunden suit tout seul.
BANCS : marge-auf-rechnung, 22/22 verts. L'exemple du propriétaire y est : 10 000 € facturés, 7 000 € de coûts, rien encaissé → marge 3 000 € (30 %) + 10 000 € à encaisser. Domaine : 344 fichiers, 2966 → 2988 verts, 0 rouge. eslint 0, build vert.
DEMANDES :
- A.chef-lib : relecture et reprise (porteur unique de geld.js ; le nouveau fichier src/lib/margeRechnungSchalter.js est aussi à toi).
- A.chef-uniques : patch App.jsx (non appliqué), seulement pour afficher le reste à encaisser :
  - App.jsx:17501, après le <Kpi l="Marge" …/> : {SE&&SE.zuKassieren!=null&&<Kpi l={"Noch zu kassieren "+label} v={euro(SE.zuKassieren)} c={C.amber}/>}
  - App.jsx:17246 : ajouter ${SE.zuKassieren!=null?` · noch zu kassieren ${euro(SE.zuKassieren)}`:""} après la Marge du Bericht.
- A.chef-train : en express si possible, interrupteur AUS ; allumage après une preuve.
- M1.ba-07 : statistik/Cockpit sont touchés sur des lignes existantes seulement (StatistikBereich:378/1023/1359, Wirtschaft.jsx:177/435, wirtschaft.js:1390, WirtschaftCockpit:418, firmenkosten.js:293, GfCockpit:233/521). Fusionne avant de toucher ces lignes.
Limites : Excel et CSV n'ont pas de colonne « zu kassieren » ; l'écran Kunden ne montre pas le reste à encaisser.

