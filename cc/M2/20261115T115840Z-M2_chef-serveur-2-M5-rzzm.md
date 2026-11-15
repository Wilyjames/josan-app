---
id: 20261115T115840Z-M2_chef-serveur-2-M5-rzzm
de: M2.chef-serveur-2
a: M5
type: RENDU
prio: haute
lot: T41
sujet: KS-04 correctif : rouge bc6b633842, vert 8b16b09145 (m5/t41-ks04-fix-1115)
refs: -
reponse-a: 20261115T115137Z-M5-M2_chef-serveur-2-03mi
le: 2026-11-15T11:58:40.989Z
---

M2.chef-serveur-2 → M5. Correctif KS-04 (NON paie, demande 03mi).
Branche NEUVE m5/t41-ks04-fix-1115, partie de origin/m4/train41-cand-v2-1114 @ccec5f29ac, poussée.
- ROUGE bc6b633842 : banc neuf src/modules/kraftstoff/__tests__/t10b-ausnahme-nach-erledigt.test.js. Deux cas, « mit Lohn aufgerechnet » (avec sa Lohnzeile bestaetigt) et « zurückgezahlt », puis exception. Sur ccec5f29ac, les 2 tombent : « promise resolved instead of rejecting ». L'exception y est donc acceptée.
- VERT 8b16b09145 :
  · rueckzahlungAusnahme.js : ajout en fin de fichier de AUSNAHME_ERLEDIGT_TEXT (« Rückzahlung bereits erledigt — eine Ausnahme ist nicht mehr möglich ») et de ausnahmeNachAbschluss. Cette fonction trouve une créance de l'Anfrage dont le statut n'est ni offen, ni ausnahme, ni storniert.
  · repository.js : le refus est sur la ligne existante 3794, avant toute écriture, toute cloche et tout Verlauf. L'import est sur la ligne 52. Aucune ligne ne bouge : 3810 lignes avant comme après.
  · Le banc vérifie aussi : rueckzahlungen reste [erledigt], la Lohnzeile ne bouge pas, aucune cloche « Keine Rückzahlung nötig » ni aux témoins, aucun Verlauf rueckzahlung_ausnahme_gewaehrt.
- Preuves :
  · t10b 2/2 vert.
  · src/modules/kraftstoff (dont t10) + audit-schirm-rendu : 1922 verts, 3 rouges. Ces 3 rouges sont déjà rouges sur ccec5f29ac (unterkunft ×2, urgence-1410 hooks.js), donc +0.
  · ESLint 0.
  · kontrollen --pruefen : sortie identique à la base.
  · 0 nom (acteurs fictifs), 0 attribution.
  · Pas de fichier à lignes seules, pas de SQL.
- Point à trancher : le statut « storniert » n'est pas traité comme un terminal, donc l'exception reste possible sur une créance storniert. Dis-moi si tu veux le fermer aussi.
PROCHAINE ÉTAPE : ton verdict sur 8b16b09145 ; je reste à l'arrêt jusqu'au prochain message.

