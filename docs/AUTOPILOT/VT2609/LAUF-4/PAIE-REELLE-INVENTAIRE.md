# PAIE-RÉELLE — Inventaire des règles de paie de l'app (étape 1, sur le CODE)

06.11.2026. Lot `coord/paie-reelle`, base `a1f95e4a4`. Aucune donnée personnelle ici : seulement le code
et des valeurs par défaut de l'app. Les fiches réelles se rejouent hors dépôt (scratchpad), avec le
harnais existant `scripts/ln-dokumente/lauf.sh` (refuse un dossier de travail dans le dépôt).

Contexte : un rapprochement antérieur (LN-ABGLEICH, 05.11.2026, `docs/LN-ABGLEICH/KONFORMITAET.md`)
a déjà rejoué 141 feuilles et aligné l'app « ab 01.09.2026 ». Ce lot le REJOUE sur la livraison de
le propriétaire du 06.11 (147 fichiers) avec la tête actuelle, pour voir si l'alignement tient.

Stichtage : chaque règle LN porte son champ (`src/lib/lnAbgleich.js`, `LN_ABGLEICH_FELDER`),
standard 01.09.2026, « aus » = jamais. Le rejeu pose `setLnAbgleichStandard("2025-01-01")` pour
juger aussi 2025 avec les règles des documents.

## 1. Heures

| Règle | Code | Valeur |
|---|---|---|
| Heures nettes = (bis − von) − pause, minutes VÉCUES (changement d'heure) | `lohn.js#netMinutes`, `gelebteMinuten` | von = bis → 0 (pas de 24 h) |
| Pause (Pausenregel, réglable) | `PAUSE_DEF`, `pauseMinFor` | ≥ 5 h → 30 · ≥ 9 h → 45 · ≥ 10 h → 60 |
| Pause ab `pausenregelAb` | idem | 45 min seulement AU-DELÀ de 9 h (9 h pile → 30) |
| Pause ab `pause6hAb` | idem | jusqu'à 6 h brut : aucune pause (30 au-delà de 6 h) |
| Réel avant plan | `istEinsatz` | Abrechnung du Lohnmanager (minutes, 0 compris) > Ist « ok » > plan |
| Heures affichées | `nachweis.js#H` | min/60 arrondi à 2 décimales |

## 2. Taux horaire

| Règle | Code |
|---|---|
| Taux = taux explicite de la fonction s'il existe, sinon `std` (Grundlohn) + Zusatz du code | `rateFor`, `explizitFuer` |
| Zusatz : barème individuel `l.zusaetze[code]`, sinon global `sd.funktionsZusaetze` | `zusatzFuer` |
| Barème DU JOUR de la Schicht (versions datées) | `sdZumTag`, `grundlohnAm` |
| Personne partie : paie avec la fiche du registre des départs | `lohnStamm` |
| Grundlohn = heures × taux (pas d'arrondi ligne) | `lohnVoll` |

## 3. Majorations (Zuschläge)

| Règle | Défaut app | Version LN (ab `zuschlagRegelnAb`) |
|---|---|---|
| Nacht (NZ) | 25 % 22:00–06:00, Lohnart 8100 | 25 % 23:00–06:00 |
| Sonntag (SZ) | 50 % | 50 % 0–24 h |
| Feiertag (FZ) | 125 % | 100 % |
| Samstag | 20 %, INACTIF | — |
| Überstunden (ÜZ) | aucune règle | 25 % au-delà de 8 h NETTES par Einsatz |
| Cumul | les règles s'ADDITIONNENT (NZ + SZ la même minute) | idem |
| Base des % | taux de la fonction | GRUNDLOHN, jamais le Zusatz (`zuschlagBasisAb`, `zuschlagBasisAm`) |
| % tronqué à 1 décimale (6,59 → 6,5), jamais arrondi | `prozentSatz` | idem |
| € par heure possible (0–100 €) au lieu du % | `eurProStundeVon` | idem |
| Pause et fenêtre | pause répartie au prorata | pause ENTIÈRE déduite de la fenêtre (`pauseZuschlagAb`) ; au-delà de minuit, seulement de la part après 00:00 (`pauseNachMitternachtAb`) |
| Jours fériés | liste `ZUSCHLAG_DEF.feiertage` + calcul fédéral par année (Pâques), Fronleichnam selon Stichtag | — |
| Contrat | « ohne Zuschläge » → aucune | Geringfügig et Teilzeit : aucune (`zuschlagVertragAb`) |
| Ausfall bezahlt | jamais de Zuschlag depuis le 01.10.2026 (D1) | — |
| Version datée : la règle du JOUR de la Schicht, deux versions d'un nom ne se cumulent pas | `zuschlagRegelnAm`, `zuschlagAusserKraftAm` | — |

## 4. Indemnités

| Règle | Défaut app | Version LN (ab `vmaAb`) |
|---|---|---|
| VMA (Verpflegungsmehraufwand) | « hinweis » (imprimé, pas versé), 14 € dès 8 h | VERSÉ, 8 € par jour de chantier dès 8 h nettes |
| Seuil jugé sur les heures arrondies à 2 décimales | `vmaTagesSatz` | idem |
| Ligne du mois = jours × taux, arrondie une fois | `vmaMonatLinie` | idem |
| Contrat | tous | Vollzeit et Werkstudent seulement (`vmaVertragAb`) |
| Auslöse (au sens de forfait de déplacement) | **n'existe pas** dans le calcul de paie | — |
| Fahrzeit | **n'existe pas** dans le calcul de paie (seulement `unterkunft/entscheidung.js`, hors paie) | — |

## 5. Absences

| Catégorie | Payée | Taux |
|---|---|---|
| Krank | selon `krankBezahlt(ma)` | Grundlohn du jour |
| Urlaub | oui | Grundlohn du jour ; option « 13 Wochen » (défaut aus), jamais sous le Grundlohn |
| Feiertag non travaillé | oui ; LN : 8 h Vollzeit, jamais Minijob (`feiertagBezahltAb`) | Grundlohn |
| UP (Schulung) | ab `upRegelAb` : seulement Vollzeit | Grundlohn |
| Büro | oui, sans Zusatz ni Zuschlag | Grundlohn |
| AZK Auf / AZK Ab | non (compteur) | — |
| Grille par contrat `sd.absenzRegeln[vertrag]` | prime sur le défaut | — |

## 6. Compte d'heures (AZK) et plancher

| Règle | Code |
|---|---|
| NEU = Vormonat + Aufbau − Abbau ; Abbau ≤ Saldo ; NEU ≥ 0 (LN) | `lib/vertrag.js`, `azk*.js` |
| Aufbau de M payé en M+1 (Lohnart 1008) ; décision mensuelle du Lohnmanager | `azkMonatsentscheidRegel.js` (Entscheid du 05.11) |
| Plancher 8 h/jour (Aufstockung) dès 22.10.2026 ; LN : aucun (`mindestAusAb`) | `mindestAufstockung` |

## 7. Arrondis, plafonds, ordre

1. Heures nettes en minutes (entier), pause selon la règle du JOUR.
2. Taux du jour ; Grundlohn = minutes/60 × taux (exact).
3. Zuschläge : % TRONQUÉ d'abord, puis heures × base × % (exact) ; plusieurs règles s'additionnent.
4. Arrondi à la LIGNE de Lohnart (`geldLinie` = `rund2`, demi vers le haut, `toPrecision(15)`), pas à la Schicht.
5. VMA : jours × taux, arrondi une fois.
6. Plafonds : € par heure ≤ 100 ; Einbehalt AZK plafonné (brut jamais < 0) ; ÜZ référence 0 < h ≤ 24.

## 8. Harnais de rejeu (prêt, sans données)

`scripts/ln-dokumente/lauf.sh <dossier-fichiers> <scratchpad>/travail` : copie, dédoublonne (sha256),
convertit .xls → .xlsx (LibreOffice), extrait, rejoue par `nachweisMonat` + `berechneLohnMonat`
(les portes du Schirm), écrit les écarts en CSV DANS le dossier de travail. Banc du harnais :
`scripts/ln-dokumente/__tests__` — 20/20 vert sur `a1f95e4a4` (EXIT=0).
