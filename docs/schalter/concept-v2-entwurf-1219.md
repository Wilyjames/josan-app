# concept:v2_entwurf_1219 — V2 · Entwurf behält seine Annahmen, geplante Veröffentlichung mit eigenem Text (compte 3, lot K-VEROEFF-ENTWURF, 19.12.2026)

**Clé** : `read_from["concept:v2_entwurf_1219"] = "an"` — **livrée AUS** (absente). **Empfehlung: an** (calcul pur, rien n'est lu ni écrit).
Lue par `src/modules/v2/szenario/entwurf1219/entwurf.js` (`entwurfAn(karte)` : la carte `read_from` est passée par l'appelant). Aucune
migration, aucun serveur, aucune paie, aucun banc PGlite.

**Profil** : kein eigener Bildschirm in diesem Lot. Bestimmt für die Disposition und die Geschäftsführung (Szenarien, Wochenplan):
gespeicherter Entwurf mit seinen Annahmen, Text „Veröffentlichung geplant“, Arbeitsstand jeder Ansicht. Ein Mitarbeiter-Konto sieht nichts.

## Ce que fait la clé AN (concept §5.5 l.364 ; étude-1 E1-196, E1-197)

- `entwurfAnlegen` : brouillon figé (titre, hypothèses obligatoires, résultat, base lue : version du plan et sources), identité
  déterministe « entw-<16 hex> » ; refus de toute clé de paie ou de motif d'absence. « Entwurf gespeichert — Annahmen bleiben erhalten ».
- `entwurfSerialisieren` / `entwurfLesen` : format texte stable « v2-entwurf-1 » ; relu, hypothèses identiques ; texte modifié → refusé.
- `entwurfNeuBerechnen` : la variante recalculée est un NOUVEAU brouillon qui renvoie à l'origine ; l'original ne change jamais.
- `grundlageVergleich` : « Grundlage unverändert » / « Grundlage geändert — neu berechnen; der Entwurf bleibt erhalten » / « nicht gelesen ».
- `veroeffentlichungText` : « Veröffentlicht am TT.MM.JJJJ, HH:MM », « Veröffentlichung geplant für … — für Mitarbeiter noch nicht
  sichtbar », « … war für … geplant — nicht bestätigt », « Nicht veröffentlicht » ; avec « Benachrichtigungen zurückgehalten — der Plan
  ist trotzdem sichtbar » quand seules les notifications sont retenues.
- `arbeitsStandText` : « Realer Stand » / « Hypothese auf Kopie — keine Änderung am Einsatzplan » / « Entscheidung zur Anwendung … ».

## Standardwerte

- Format « v2-entwurf-1 » ; titre 1 à 200 signes ; hypothèses non vides. Dates Europe/Berlin. Aucun autre réglage.
- **Lieu de stockage : décision ouverte** (table serveur ou app_state — étude-1 §4, LISTE-RESTE §H) : ce lot ne stocke rien.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## AUS

Carte absente, clé absente, illisible ou ≠ « an » : chaque porte rend `null`, rien n'est calculé. Aucun fichier de l'app n'importe le moteur,
aucun fichier existant n'est modifié : app identique à l'octet (banc `entwurf-1219.test.js`).

## Rückweg

Remettre la clé à « aus » (`read_from["concept:v2_entwurf_1219"] = "aus"`). Retrait complet : supprimer `src/modules/v2/szenario/entwurf1219/` et cette fiche.
