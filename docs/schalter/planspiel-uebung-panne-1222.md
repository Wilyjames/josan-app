# planspiel:uebung_panne_1222 — Planspiel: üben, was passiert, wenn bei der Ausführung etwas nicht klappt (Konzept V2, R15 bis R18; C2-KONZEPT-RESTE P9, 22.12.2026)

**Clé** : `read_from["planspiel:uebung_panne_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/modules/planspiel1215/host/uebungPanneOrt1222.js`, branchée par `host/pied1221/uebungPanne.js`.

**Profil** : wer „Hände“ oder „Umsetzung“ im Planspiel öffnen darf. Gespielt wird nur mit dem Recht auf Wochenplan und Fuhrpark (Filter wie in Lage und Wochenplan) ; die Unterkunft nur mit ihrem Recht. Eine verborgene Baustelle erscheint nicht.

**Rückweg** : clé absente, illisible ou ≠ « an » → aucune section, le morceau n'est jamais chargé : comportement identique. Rien n'est écrit en base.

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218` et `planspiel:innen_zwilling_1218`.

## Ce que fait la clé AN
En bas des lieux « Hände » et « Umsetzung » : on prend une vraie Schicht à venir qui a un véhicule, on choisit une panne, on voit étape par étape ce que l'app ferait.
- Véhicule parti juste avant : lui et ce qui en dépend s'arrêtent, le reste continue, rien n'est réservé.
- Deux responsables, même véhicule : une réservation, le second apprend pourquoi, une autre solution est calculée.
- Véhicule obtenu, lit refusé : le véhicule reste, l'arrivée attend, rien n'est demandé deux fois.
- Réponse perdue : on regarde d'abord, jamais de second envoi à l'aveugle.

Moteurs existants : ceux de la V2 (décision, exécution), appelés par `v2/ansicht/ausfuehrung/uebung1222.js`, pour la décision ; `plan1222/simkern` pour les heures et l'autre solution. La porte des modules est une doublure en mémoire : aucune porte réelle n'est importée, rien n'est réservé, envoyé ni enregistré.

## Limites
Seules les Schichten avec un véhicule déjà attribué se jouent. Sans maison rattachée à la Baustelle, la panne du lit est fermée et le dit.

## Standardwerte
Aucune valeur à régler.

## Bancs
`src/modules/planspiel1215/host/__tests__/uebung-panne-1222.test.jsx`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun montant, aucune heure de paie).
