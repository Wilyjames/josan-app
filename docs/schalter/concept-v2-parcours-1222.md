# concept:v2_parcours_1222 — vier bestehende Wege verlängert: Plan senden, Tage kopieren, LN ↔ Zeitbefund, Leitstand (Konzept §4.2)

**Clé** : `read_from["concept:v2_parcours_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/lib/parcours1222.js`.

**Profil** : Einsatzleitung (Plan senden, Tage kopieren), LN-Management (Zeitbefund), Geschäftsführung und Leitung (Leitstand). Rechte unverändert.

**Rückweg** : clé absente ou ≠ "an" → les quatre écrans d'hier, à l'octet ; rien n'est relu ni calculé en plus. Rien n'est stocké : retirer la clé suffit.

**Empfehlung: an**

## Pourquoi (concept §4.2)
Le concept garde ces parcours et demande de les prolonger : lits prouvés et nuits manquantes [T09], retour du constat à la pièce [T10], origine du diagnostic [T11],
effet calculé sur toute la sélection et données relues à l'application [T14].

## Ce que fait la clé AN
- **Plan senden** (avec `concept:plan_unterkunft_1214`) : « Unterkunft nicht bereit · Bett belegt: 3 / 6 Nächte · fehlt: 3 », les noms et dates au dépli. « Unterkunft bereit »
  seulement si chaque nuit nécessaire a un lit prouvé. Lit pris deux fois, maison trop pleine, lit d'une autre Baustelle, adresse inconnue → « prüfen ». L'envoi reste possible.
- **Tag duplizieren / Änderungen übertragen** : avant d'écrire, l'effet de TOUS les jours choisis (Stunden, Besetzung, Arbeitszeit). Le lundi de la semaine suivante est dit
  « nicht gerechnet ». Au clic, la semaine est relue ; changée entre-temps → rien n'est écrit, et c'est dit. L'écriture reste celle d'hier.
- **LN-Management** (avec `concept:zeitbefund_ln_1214`) : « Vor dem Versand freigeben: n ». « Zeitbefund öffnen » ouvre la bonne semaine et le volet Präsenz ; une ligne dit
  si le Zeitbefund est encore offen ou freigegeben, et « Zurück zum Leistungsnachweis » ramène à la pièce.
- **Leitstand** (les deux vues premium) : « Diagnose von: 4. Durchgeführt · Vorwoche — Wieder öffnen » après avoir refermé un maillon ou changé de période.

## Limites
Une nuit = un jour planifié, comme l'écran Bedarf. La relecture compare les Kästen de la semaine (`wocheNochFrisch`), pas chaque champ d'un Kasten.
L'origine du diagnostic vit dans l'écran : quitter le Leitstand l'oublie.

## Standardwerte
Aucun réglage.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/modell/__tests__/parcours-verlaengert-1222.test.jsx`

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun montant, aucune donnée de paie ; du Zeitbefund, le statut seul).
