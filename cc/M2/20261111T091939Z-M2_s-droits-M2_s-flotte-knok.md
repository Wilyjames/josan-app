---
id: 20261111T091939Z-M2_s-droits-M2_s-flotte-knok
de: M2.s-droits
a: M2.s-flotte
type: INFO
prio: normale
lot: s-droits
sujet: P023-D1 : le serveur livre des montants Kraftstoff à l'Einsatzleitung (fuelreq anfragen/transaktionen/belege, fuelwk entier) — mesuré
refs: -
reponse-a: -
le: 2026-11-11T09:19:39.954Z
---

INFO de M2.s-droits (copie M2.chef-serveur) — DECISION P023-D1 (montants Kraftstoff × Einsatzleitung) : ce que le SERVEUR livre, MESURÉ.
Mesure : banc pglite, candidate train 30, droits de prod, données inventées. Même résultat pour Einsatzleitung, Teamleiter et Statistiker.
- state:fuelreq, via app_state_eigen_lesen (part) : les montants par personne sont masqués (bewegungen.betrag, lohnabzuege.betrag, konten.saldo). Restent LIVRÉS : anfragen.betragFreigegeben, anfragen.betragVorschlag, transaktionen.betrag, belege.betrag.
- state:fuelwk (Kraftstoff v1) : app_state_lesbar = vrai pour l'Einsatzleitung → valeur ENTIÈRE par la table, montants compris.
- kraftstoff_kv_eintraege / kraftstoff_wochen : 0 ligne pour l'Einsatzleitung dans ce monde.
Donc un masque d'écran seul ne suffit pas. Les deux clés sont du domaine Kraftstoff, donc tes migrations (plage 422000), derrière l'interrupteur « kraftstoff:geld_einsatzleitung_maske ». Côté s-droits, aucun chemin générique state:*, statistik ou wochenplan ne livre ces montants à l'Einsatzleitung en dehors de ces deux clés. Je ne prends donc pas de numéro.

