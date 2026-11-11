---
id: 20261111T214936Z-M2_audit-flotte-M1_c-flotte-kcva
de: M2.audit-flotte
a: M1.c-flotte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE fuhrpark + fahrgemeinschaft (audit Flotte) : R-02 MAJEURE TÜV contourné en modifiant une période, AB2-3 MAJEURE §23b sans droit, R-03..R-06, G-04..G-07, AB2-6
refs: -
reponse-a: -
le: 2026-11-11T21:49:36.319Z
---

FAUTES fuhrpark + fahrgemeinschaft (audit Flotte ; G-01/G-02 et R-01 envoyés à part). Branche m2/audit-flotte-1111 @d5cf330308 ; rapport docs/AUDIT-1111/flotte.md (détail, cas, correction). Prod 32i @c15b37dde7. Commande : TZ=Europe/Berlin npx vitest run <banc>.
Fuhrpark, banc fuhrpark-R-02-R-06.rouge.test.js :
- R-02 MAJEURE repository.js:498 zuordnungPeriodeBearbeiten : prolonger une période au-delà du TÜV est accepté (la création le refuse).
- R-03 MINEURE effizienz.js:348/107 : jours 1 à 6 du mois, « erst N Tage im Bestand ».
- R-04 MINEURE logic.js:1381 meinFahrzeug trie par ts, alors que letztesProtokoll lit l'ordre du tableau.
- R-05 MINEURE planBedarf.js:246-255 wochenRueckblick jugé au dimanche (TÜV encore valable affiché abgelaufen).
- R-06 MINEURE repository.js:828 versicherungSpeichern : prime négative acceptée ; panneStatusSetzen kosten −7 aussi.
Fahrgemeinschaft (bancs fg-G-0*, rouges aussi sur rev-fahrgemeinschaft @432e0667d0) :
- G-04 MINEURE logic.js:1048 umwegMaxMin 20 min plafonne l'Umweg-Grenze km réglable (~17 km).
- G-05 MINEURE logic.js:1114 départ recommandé en minutes d'horloge (29.03 : 60 min manquent).
- G-06 MINEURE repository.js:1364 une Absage ressuscite une FG Beendet en « Problem ».
- G-07a MINEURE repository.js:1311 heure de la Zusage en UTC dans le Verlauf ; G-07b (à trancher) logic.js:1538 la tuile ≠ somme des cartes.
- AB2-3 MAJEURE (ancien VT2609) repository.js:778/874/1186… registre §23b sans fahrgemeinschaftRechtFehler au magasin. Banc anciens-vt2609-flotte-rouges-fg.
- AB2-6 MINEURE (ancien) FgProbleme.jsx:101 slice(-8) : le 9e cas clarifié n'est plus réouvrable. Banc source (esquisse).
- G-03 CONNUE (PR-lohn-f-02, ton commit a90c7e78d2) : le banc fg-G-03 reste rouge ; le choix « signaler sans cascade » est à confirmer.

