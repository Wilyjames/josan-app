# concept:v2_pilot_p3_1219 — V2 · Pilot P3 auf echten Messungen (concept 17.3, 17.4)

**Profil** : Geschäftsführung und Administrator (Bildschirm „Pilot“ der Zwilling-Steuerung, Karte „Pilot · Stand aus den Daten“, Abschnitt „Ausweitung aussetzen?“, nur lesen); alle anderen Profile sehen nichts davon. Kein eigenes Recht, kein Mitarbeiter-Profil.

**Livrée : AUS. Empfehlung: an** (après la pose, par la COORDINATION 1), avec `concept:v2_pilot_1218` (sans elle, la carte n'est pas rendue). Clé `read_from["concept:v2_pilot_p3_1219"] = "an"`, client seulement.
Lue par `src/modules/v2/pilot/p3Messung.js` (`p3An`, `p3Messung`) ; montée par `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx`.

**Rückweg** : clé absente ou ≠ "an" → `p3Messung()` rend `null` ; `brancheModell` ne reçoit ni `befunde` ni `p3Quellen` : P3 reste « nicht gemessen → unklar », la carte est identique à l'octet (banc `src/modules/v2/pilot/__tests__/pilot-p3-1219.test.jsx` ①). Rien n'est écrit : aucune donnée, aucun stockage, aucune migration dans ce lot ; rien ne reste en base.

## Ce que la clé AN fait (concept 17.3 l. 1336)

P3 (`aussetzenPruefen`, pilot1218.js) reçoit des compteurs tirés des **verdicts réels du dernier lauf de recette**
(`src/modules/v2/recette/geprueft.gen.js`, généré par `recette-bericht.mjs`, lu par `geprueft` de `recette/katalog.js`) :

| Motif de suspension | Mesure existante | Cas |
|---|---|---|
| Eine Anfrage hat zwei Wirkungen erzeugt (idempotence) | même identité de demande, pas de second effet ; une réservation ; aucune double location ; notifications dédupliquées ; pas de double encaissement | R16, R17, R18, R22, R25 |
| Ein vertrauliches Dossier war ohne Recht sichtbar (visibilité) | droits recontrôlés à l'expiration ; motif privé ; détail masqué | R30, R31, R32 |
| Eine Simulation hat echte Daten verändert (espions) | V2 AUS → aucun geste nouveau (PGlite) ; espions r34 sur toutes les portes d'écriture et le réseau, contre-épreuve | R33, R34 |
| Eine Variante hat eine geschützte Zuteilung still verschoben | **aucune mesure** : reste « nicht gemessen » | — |

Compte = nombre de cas rouges du groupe (verdict ≠ « vert » ou UTC/Berlin incomplet). Un cas sans verdict → le groupe
reste « nicht gemessen » (jamais 0). Tant que « geschützt verschoben » n'est pas mesuré, l'issue est « unklar » ou
« aussetzen », jamais « weiter ». La carte affiche chaque source, la révision testée et « Recette (Testumgebung), im
Betrieb nicht gemessen ».

## Valeurs par défaut posées (sources)

| Valeur | Défaut | Source |
|---|---|---|
| Cas par motif | tableau ci-dessus | `docs/v2-1216/RECETTE.md` §18.2/18.3, `recette/katalog.js` (titres et attendus) |
| Cas rouge | verdict ≠ « vert » ou UTC/Berlin a/b avec a ≠ b | `recette/geprueft.gen.js` (champs `ergebnis`, `utc`, `berlin`) |
| Cas absent | « nicht gemessen » | PROMPT-COMPTE-2 §2 (« nicht gemessen » au lieu de 0) |

**Signale** : aucun signal créé (lecture à la demande sur l'écran Pilot). Un P3 « aussetzen » pourrait devenir un signal V2 :
voir BESOIN COMPTE 1 ci-dessous.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les projets, Aufträge,
Nachträge ou Angebote. Aucun montant, aucun nom, aucun motif d'absence, aucune ville.

## BESOIN COMPTE 1

- Mesures du **Betrieb** (pas seulement de la recette) : aucune table ne compte aujourd'hui les doubles effets, les
  dossiers vus hors droits ni les écritures d'une simulation. La table K1 (`20261218550000_v2_dossier_zweiter`,
  `zwilling_entscheidung_zweite`) ne stocke que le second responsable : elle ne sert pas à P3.
- « Geschützte Zuteilung still verschoben » : aucun cas de recette ni compteur ; à ajouter au catalogue (zone V2-RECETTE).

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**À allumer avec** : `concept:v2_pilot_1218` (sans elle la carte Pilot n'est pas rendue).
