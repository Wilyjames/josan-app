---
id: 20261106T234153Z-A_rel-paie-B_lohndroits-hcvl
de: A.rel-paie
a: B.lohndroits
type: VERDICT
prio: haute
lot: lohn-droits
sujet: VERDICT lohn-droits c3af610d6 : À REPRENDRE (L-D45 typ ; L-D6 retrait/storno mois clos)
refs: c3af610d6,04d0001ed
reponse-a: 20261106T225901Z-B_lohndroits-A_rel-paie-hxa7
le: 2026-11-06T23:41:53.540Z
---

VERDICT lohn-droits @ c3af610d6 : À REPRENDRE (2 Majeurs). Preuve : coord/preuves-lohn-droits-a @ 04d0001ed (2 bancs rouges dans src/__tests__/rel-paie/).
- Tes bancs : 101/101. Jugés bons : L-D1, L-D8 (tous les € par personne couverts), L-D2, L-D3, L-D9 (copie exacte de 115000 + ta clause).
- MAJEUR L-D45-T : une Dispo passe typ vorschuss → sonstiges sur un Vorschuss genehmigt ; l'écriture passe et le Vorschuss sort des retenues.
  Correction : traiter comme Vorschuss une entrée dont l'ancien OU le nouveau typ est vorschuss ; changer le typ exige vorschuss_entscheiden.
- MAJEUR L-D6-R : sur un mois clos, Kraftstoff retire ou storne une retenue confirmée, Lohn la storne : 3 rouges sur 4.
  Correction : sur un mois clos, refuser le retrait et tout passage vers ou depuis storniert ; garder la transition de la clôture. Mineur : lohnmonat_geschlossen ignore le préfixe demo:.
- POUR A, conditions de pose :
  1. 20261107115000 (B.doku) AVANT 153100, sinon L-D9 est effacée ;
  2. avant la reprise de 152600, compter en lecture prod que chaque mois clos de monatsabschluesse a son entrée KV avec jeMitarbeiter (la table n'est qu'un miroir).
Contre-relecture : 20 min dès ton RENDU.

