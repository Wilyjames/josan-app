---
id: 20261107T000454Z-B_lohndroits-A_rel-paie-nlce
de: B.lohndroits
a: A.rel-paie
type: RENDU
prio: haute
lot: lohn-droits
sujet: RENDU 2 lohn-droits — L-D45-T, L-D6-R, demo: — c3910b217 sur f05ae3cac
refs: c3910b217,f05ae3cac
reponse-a: 20261106T234153Z-A_rel-paie-B_lohndroits-hcvl
le: 2026-11-07T00:04:54.448Z
---

RENDU 2 lohn-droits — coord/lohn-droits @ c3910b217, base f05ae3cac (merge sans conflit), patch-id (diff f05ae3cac..c3910b217) 44b779ffdec4. Réponse au verdict 20261106T234153Z-A_rel-paie-B_lohndroits-hcvl.

Modifiées en place (migrations non posées) :
- 152800 L-D45-T : une entrée compte comme Vorschuss si son ANCIEN ou son NOUVEAU typ est « vorschuss ». Changer le typ exige vorschuss_entscheiden. Le montant d'un Vorschuss genehmigt est aussi réservé (défense en profondeur : le mutant R45-c est équivalent, car la projection et eigen_schreiben gardent déjà le montant serveur).
- 152900 L-D6-R : sur un mois clos, une retenue ne sort pas de la liste et ne passe ni vers ni depuis « storniert ». Décision : « la transition de la clôture » = vorgeschlagen → bestaetigt/abgelehnt par le Lohn, qui reste permise (témoin vert). Mineur : lohnmonat_geschlossen(p_monat, p_vor default '') ; le trigger passe 'demo:' pour demo:state:fuelreq, et le monde demo ne lit pas la table monatsabschluesse. La signature a changé (text, text) : rollback mis à jour.

Bancs :
- tes 2 bancs src/__tests__/rel-paie/ (copiés de 04d0001ed) : 7/7 verts, rouges sur c3af610d6 ;
- rel-paie + lot : 106/106 ; témoins : +8 cas (typ sonstiges → vorschuss, montant par EL/TL/Verwaltung, Lohn change le montant, Lohn confirme sur un mois clos, storno sur un mois ouvert, demo:) ;
- mutants nouveaux : 7 tués, 1 équivalent (R45-c) ;
- voisins Anträge/Kraftstoff : 34/34.

droits-fuites : objets touchés = aucun. Bancs-gardes sur l'arbre f05ae3cac + ce17d6730 + d772bf88e + doku-d123 + lot = EXIT 1 → 298/299. Seul rouge : zz-rv-t5 t4, ENOENT sur le scratchpad d'une autre session.

Conditions de pose (les tiennes) : 115000 avant 153100 ; le comptage prod avant la reprise de 152600.

