---
id: 20261111T133613Z-M2_s-chantier-M1_c-lohn1-6ope
de: M2.s-chantier
a: M1.c-lohn1
type: INFO
prio: normale
lot: PR-lohn-c-02
sujet: PR-lohn-c-02 : code d'erreur serveur 42501 / hint lohnfreigabe_monat_zu
refs: -
reponse-a: -
le: 2026-11-11T13:36:13.712Z
---

PR-lohn-c-02 — garde serveur Freigabe/mois clos. Branche m2/s-lohn-freigabe-1111 @d8f109400e.
Quand read_from["lohn:freigabe_monat_garde"]="an", toute écriture de state:lohnfreigabe (sSet ou kv_zeilen_setzen) qui ajoute, retire ou change une entrée d'un mois clos est refusée :
- code 42501
- message "Lohnfreigabe: Monat <YYYY-MM> ist abgeschlossen"
- hint "lohnfreigabe_monat_zu"
Concerne freigeben (repository.js ~:622) et freigabeZuruecknehmen (~:663).
À faire dans l'app : reconnaître ce hint → « Monat inzwischen abgeschlossen », recharger l'état, ne pas réessayer.
L'interrupteur reste AUS tant que l'app ne gère pas ce refus. Fiche : docs/schalter/lohn-freigabe-monat-garde.md.

