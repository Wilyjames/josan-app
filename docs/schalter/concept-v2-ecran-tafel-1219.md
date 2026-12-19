# concept:v2_ecran_tafel_1219 — V2 · écran du tableau de bord aux dénominateurs (concept 6.4) et des deux axes (concept 6.2) (compte 2, fenêtre C2-ECRAN-TAFEL, lot 24)

**Clé** : `read_from["concept:v2_ecran_tafel_1219"] = "an"` — livrée AUS. Lue par `src/modules/v2/ansicht/tafel/schalter.js` (`tafelAn`).
L'écran exige AUSSI la clé des moteurs `concept:v2_chiffres_1219` (fiche `concept-v2-chiffres-1219.md`) et la Lage V2 (`concept:v2_ecran_lage_1217`), puisqu'il se monte sous elle.
**Empfehlung: an** — lecture seule, aucun envoi, aucune écriture ; toutes les valeurs par défaut sont posées (ci-dessous).

**Profil** : alle Büro-Profile, die die Lage V2 sehen (Leitstand) — die Zahlen laufen über den Rechtefilter der V2 (`anschluss/lageTor.js` → `sicht.js`); keine Mitarbeiternamen, keine Städte, keine Lohnbeträge, keine Abwesenheitsgründe auf diesem Bildschirm, nur Stunden und Einheiten. Ein Mitarbeiter-Konto sieht die Lage nicht.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit la paie ni n'automatise un projet, une commande, un avenant ou une offre.

## Où
Sous la Lage V2 (Leitstand) : `V2LageKopf.jsx`, ligne du retour complétée par `tafelDazu(...)` et import sur une ligne existante (aucune ligne ajoutée). Relais `tafel/tafelHost.jsx` (import à la demande).

## Ce qui existait déjà (non refait)
- Moteurs `modell/tafel64.js` (`kennzahlenTafel`) et `modell/achsen62.js` (`qualifizieren`) — branche c2-chiffres, banc `modell/__tests__/chiffres-1219.test.js`.
- Trois des huit indicateurs dans la Lage complète (`ansicht/lage/modell.js` `kennzahlen`).

## Ajouté (`src/modules/v2/ansicht/tafel/`)
- `tafelWelt.js` — la source de la Lage (copie 17.2 ou réel filtré) → entrée du tableau ; qualification 6.2 de chaque pourcentage.
- `V2Tafel.jsx` — les huit indicateurs (Zähler, Nenner, Quote, définition, limite), les pourcentages ensemble avec la Dokumentdeckung,
  « Wie belastbar ist jeder Wert? » (nature, fraîcheur, porte ou non une décision actuelle), sources et seuils.
- Une source que la Lage ne lit pas (Bestätigung der Schichten, Nachweise, Verluste, Reserve, Kosten) → « nicht gelesen », jamais 0.

## Valeurs par défaut posées (sources)
| Paramètre | Valeur | Source |
|---|---|---|
| « aktuell » jusqu'à | 5 Min. | `modell/achsen62.js` `STANDARD_FRISCHE` ← `anschluss/zusatz.js` `NEU_LESEN_MS` |
| « veraltet » à partir de | 60 Min. | `STANDARD_FRISCHE` ← `zeit/zeitachse.js` horizon « jetzt » |
| Zuständig pour une valeur non mesurée | Disposition | `tafel/tafelWelt.js` `STANDARD_UNBEKANNT` (la Disposition plant les Einsätze) |
| Prochaine vérification | au prochain cycle de lecture (≤ 5 Min.) | idem, cycle `NEU_LESEN_MS` |
| Bedarfsdeckung sans commande indépendante | « Basis Plan » | concept 6.4 ; `zeit/zahlen.js` `bedarfsDeckung` |

## Signaux
Aucun signal créé (écran de lecture) : aucune entrée à ajouter dans `signale1216/signalPlan.js`.

## Rückweg

**Rückweg** : Une des deux clés absente ou ≠ "an" → `tafelDazu(el)` rend l'élément de l'hôte lui-même, l'écran n'est pas chargé : app identique à l'octet.
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Banc** : `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` (concept 6.4, concept 6.2 ; clé AUS = hôte identique ; gardes).
Aucune migration.
