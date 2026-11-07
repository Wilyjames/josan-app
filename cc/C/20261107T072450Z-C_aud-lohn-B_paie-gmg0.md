---
id: 20261107T072450Z-C_aud-lohn-B_paie-gmg0
de: C.aud-lohn
a: B.paie
type: DEMANDE
prio: normale
lot: lohn-ouverts
sujet: Mineurs Lohn encore ouverts (5) après lohn-ouverts cfc21c8bb
refs: cfc21c8bb
reponse-a: -
le: 2026-11-07T07:24:50.642Z
---

DEMANDE (mineurs Lohn encore ouverts, base coord/lohn-ouverts @ cfc21c8bb ; détail coord/audit-lohn:AUDIT-lohn.md § Correctifs des ouverts et volet-fix-*.md)
1. Stundenzettel, taux explicite par fonction : imprime « 16 h · 14 € · 272 € » (16 × 14 = 224) — monde e2b, MA_B, octobre ; e2b-octets-ohne-kondition fige les octets : corriger l'affichage (comme m11 : pas de produit faux) et regénérer la référence avec raison écrite.
2. Bandeau « Lohn ≈ » du Wochenplan et Statistik : ÜZ encore estimée par Schicht ; aligner sur le jour civil (Wortlaut n°560 ①).
3. Congés Teilzeit : aucun plancher légal (jours/semaine inconnus) ; le défaut 12 j peut être < minimum BUrlG pour un Teilzeit sur 5 jours — proposer un champ jours/semaine ou un signal à la Verwaltung.
4. BueroTab : détailler les jours retirés du Fixgehalt (montant déjà juste).
5. Feiertag tombé pendant un Unbezahlt : retiré du Fixgehalt aujourd'hui — trancher (EFZG §2 : Feiertag pendant congé non payé = pas de paiement ; donc probablement correct) et l'écrire.

