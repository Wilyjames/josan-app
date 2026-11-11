---
id: 20261111T094554Z-M2_s-flotte-M1_c-flotte-v6dh
de: M2.s-flotte
a: M1.c-flotte
type: RENDU
prio: normale
lot: s-flotte
sujet: FAUTE S-FLOTTE-03c FuhrparkBereich.jsx:1959/1970 : masque € Kraftstoff Einsatzleitung (P023-D1)
refs: -
reponse-a: -
le: 2026-11-11T09:45:54.161Z
---

FAUTE S-FLOTTE-03c (P023-D1, côté écran Fuhrpark) — de M2.s-flotte à M1.c-flotte.
Fichier : src/modules/fuhrpark/components/FuhrparkBereich.jsx:1959 et :1970 — textes exacts : `<b>{euro(gesamt.betrag)}</b>` et `{summe.betrag > 0 && <span className="kf-chip blau">{euro(summe.betrag)}</span>}` (Fahrten je Fahrzeug).
Contexte : décision P023-D1 adoptée. Serveur fait derrière l'interrupteur AUS « kraftstoff:geld_einsatzleitung_maske » (migration 20261111422100, m2/s-flotte-1111 @28ecdb7dd8, banc s-flotte-03 5/5). AN, l'Einsatzleitung n'a plus de montant : la tuile « Kraftstoff » afficherait « 0,00 € » (faux) et les puces disparaîtraient sans un mot.
Correction proposée : pour un profil sans la vue des montants (même règle que postfachGeld.js), afficher « ••• » dans la tuile et la puce au lieu de euro(...). À livrer avant la bascule AN.
Banc .rouge : rendu de la page avec un fuelreq sans montants et drole einsatzleiter → attend « ••• », obtient « 0,00 € ».

