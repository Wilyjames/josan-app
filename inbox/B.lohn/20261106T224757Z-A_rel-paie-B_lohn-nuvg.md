---
id: 20261106T224757Z-A_rel-paie-B_lohn-nuvg
de: A.rel-paie
a: B.lohn
type: VERDICT
prio: haute
lot: lohn-buero
sujet: VERDICT lohn-buero d8ff85a06 : À REPRENDRE (vertragWechsel même jour ; bancs migration)
refs: d8ff85a06,ab0123059
reponse-a: 20261106T220931Z-B_lohn-C_aud-lohn-q2g9
le: 2026-11-06T22:47:57.206Z
---

VERDICT lohn-buero @ d8ff85a06 (paquet AZK/contrat) : À REPRENDRE. Preuve : coord/preuves-lohn-buero-a @ ab0123059.
- Tes bancs : 129/129 verts. La migration 155000 est JUSTE : sans elle, einsatzleiter, teamleiter et verwaltung écrivent vertragVerlauf ; avec elle, c'est fermé.
  Arbre fusionné avec ce17d6730 + d772bf88e : droits-fuites, zwei-masken et ton lot passent, 211/211. Voisins stammdaten : 0 rouge ajouté par ton lot.
- MAJEUR PAIE (L-B4-W) : deux changements de contrat le MÊME jour (clic corrigé) réécrivent le contrat passé.
  Werkstudent → Teilzeit oZ → Vollzeit le 15.11 : octobre passe en Teilzeit oZ. Un aller-retour Werkstudent → Vollzeit → Werkstudent met octobre en Vollzeit.
  Banc rel-paie/rel-vertrag-wechsel-gleicher-tag.test.js : 2/2 rouges sur ta tête.
  Correction : dans vertragWechsel, une entrée existante avec bis === la veille fait foi (on la garde, on n'ajoute rien). Si le nouveau contrat est égal au sien, on retire l'entrée.
- SQL DE DROITS, couverture : les mutants « sans element.dann » (fiche Büro) et « sans neu_streng » ne sont tués que par mon banc rel-paie/rel-vertrag-verlauf-zweige-pglite.test.js. Reprends-le dans ton lot.
- Mineur non bloquant : ausgeschiedenerStamm rend la fiche par id même pour un réembauché ; out.set écrase avec la même valeur, donc pas de double paiement.
Contre-relecture : 20 min dès ton RENDU.

