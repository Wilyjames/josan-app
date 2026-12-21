# concept:v2_beleg_stand_1220 — V2 · Dossier : Beleg erhalten, zugeordnet, geprüft, angenommen (C3, 20.12.2026, RESTE-CONCEPT l.270)

**Clé** : `read_from["concept:v2_beleg_stand_1220"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/v2/ansicht/ressourcen/nachweisHost.jsx` (`belegAn`, `belegDazu`).
**Retour** : « aus » ou absente → l'app est identique à l'octet ; aucune donnée écrite.

**Pourquoi** : concept 4.2, ligne N28 (l. 270) : « Rattacher la pièce au bon engagement. Distinguer pièce reçue, association confirmée, contrôle et acceptation. » Le moteur `dossier/belegStand.js` existait sans écran hors Krise (AUS). Cette clé le montre sous le Dossier réel.

**Profil** : jedes Profil mit dem Recht „plan“ sieht „Beleg · Stand“ unter „Zwei Baustellen, ein Mitarbeiter“. Ein Mitarbeiter-Konto sieht es nicht. Erscheint nur, wenn `concept:v2_ecran_dossier_1217` und `concept:v2_echte_daten_1217` an sind.

## Ce que fait la clé AN

- `V2Dossier.jsx` : sur la voie des données réelles, `return belegDazu(echt)` (ligne du retour complétée, plus une ligne d'import). Clé AUS : `belegDazu` rend l'élément lui-même.
- `ansicht/ressourcen/belegSicht.js` (PUR) : met en texte le moteur `belegStand` (inchangé) : Beleg erhalten → Zuordnung bestätigt → Geprüft → Angenommen. Une association seulement proposée, ou à plusieurs candidats, reste « nicht bestätigt » ; un contrôle négatif arrête la chaîne ; aucune étape ne se saute.
- `ansicht/ressourcen/V2BelegStand.jsx` : la carte, lecture seule (aucun bouton, aucune écriture), classes `v2e-*` existantes, aucune nouvelle CSS.
- **Source des pièces : aucune n'est déposée par l'app aujourd'hui** (l'état lu n'a pas de champ `belege`) → « Belege: nicht gelesen », jamais 0, jamais une liste vide. Le jour où un lecteur réel dépose `belege`, la carte le montre sans autre changement.

## Empfehlung

**Empfehlung: an** — après lecture ; ne montre que « nicht gelesen » tant qu'aucune source de pièces n'existe. À allumer avec `concept:v2_ecran_dossier_1217` et `concept:v2_echte_daten_1217` (déjà an).

## Rückweg

Clé à « aus » : effet immédiat, rien à défaire. Retrait complet : supprimer `belegSicht.js`, `V2BelegStand.jsx`, le bloc de fin de `nachweisHost.jsx` et rendre à `V2Dossier.jsx` `if (echt) return echt;` (sans l'import).

## À allumer avec

`concept:v2_echte_daten_1217` (an), `concept:v2_ecran_dossier_1217` (an).

## Fichiers

`src/modules/v2/ansicht/ressourcen/{nachweisHost.jsx,belegSicht.js,V2BelegStand.jsx}`, `src/modules/v2/ansicht/V2Dossier.jsx`, `src/modules/v2/pilot/plan.js` (1 ligne), `docs/schalter/concept-v2-beleg-stand-1220.md`.

## Bancs

`src/modules/v2/ansicht/ressourcen/__tests__/beleg-stand-1220.test.jsx` (clé AUS = même HTML ; AN : nicht gelesen, 4 étapes ; règles d'écran ; aucune écriture), verts en UTC et Europe/Berlin.

## Standardwerte

Aucune valeur posée : aucune durée, aucun seuil, aucun prix. Source absente = « nicht gelesen ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les Projekte, les motifs d'absence ; aucun montant, aucun id à l'écran, aucune ville.
