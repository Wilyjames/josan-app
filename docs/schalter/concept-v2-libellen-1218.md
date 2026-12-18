# concept:v2_libellen_1218 — V2 · les libellés §10.2 dans les écrans V1 (plan 1217, V2-TERRAIN LOT 3b)

**Clé** : `read_from["concept:v2_libellen_1218"] = "an"` — AUS par défaut. Lue par `src/modules/v2/ansicht/libellen/schalter.js`.
**Rückweg** : AUS → `libellDazu(el, …)` rend `el` lui-même : aucun écran ne change.

**Profil** : wie die Hosts, in denen die Zeile steht: Wochenplan (Profile mit der Ansicht „plan“, `src/modules/v2/ansicht/planHost.jsx`), Machbarkeit (`src/modules/einsatzsteuerung/components/WochePruefen.jsx`), Cockpit (`src/modules/tagesbericht/components/TeamCockpit.jsx`), Kraftstoff (`src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx`) — nur lesend.

## Ce qui est livré (3b-1)
- `libellen/modell.js` (PUR) : Deckung (« … Personentage fehlen rechnerisch · KW · nach Funktion », *Nach Tag aufteilen*), Machbarkeit
  (adaptée : le contrôle commun est en prod, « gemeinsame Besetzung noch offen » seulement s'il n'a pas tourné ; *Gemeinsam prüfen*),
  Digitaler Zwilling (R53 « 43 von 176 Berichtstagen erfasst · 24 % · 133 offen », *Fällige Berichte*), Kraftstoff (R54 « Gesamtkosten offen ·
  n Beträge fehlen », sous-total et zéros à part, *Belege prüfen*), Selbstständigkeit (« 661 Aktionen laut Einstellung automatisch · 104 bleiben
  bei dir », *Ausführung ansehen*), Mein digitaler Zwilling (*Wo werde ich gebraucht?*, lecture incomplète dite, file commune à part).
- `libellen/LibellZeile.jsx` : la ligne commune et le relais `libellDazu` pour les hôtes.

## Montage (3b-2, à attribuer)
Hôtes : Wochenplan Abdeckung (verhalten/AppZwilling.jsx est gardé à l'octet → passer par planHost.jsx avec la prévision déjà calculée),
Machbarkeit (« Diese Woche prüfen »), Digitaler Zwilling (tagesberichte_team), Kraftstoff (Leitstand Kraftstoff), Selbstständigkeit
(v2/ansicht/selbst — fenêtre V2-SELBST), Mein Zwilling bureau (v2/ansicht/mz — fenêtre V2-MZ). Chaque montage : ligne existante complétée.
Aucun envoi, aucune écriture, aucune migration. Paie : rien lu.
