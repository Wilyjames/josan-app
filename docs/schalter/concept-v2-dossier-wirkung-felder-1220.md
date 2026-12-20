# concept:v2_dossier_wirkung_felder_1220 — V2 · Entscheidung anlegen : Auswirkung und Vorbehalte je Option (C3, 20.12.2026, RESTE-CONCEPT 14-05)

**Clé** : `read_from["concept:v2_dossier_wirkung_felder_1220"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/v2/ansicht/entscheidung/wirkungFelder1220.js` (`wirkungAn`).
**Retour** : « aus » ou absente → l'app est identique à l'octet ; rien n'est écrit en plus, aucune migration.

**Pourquoi** : concept 14.1, ligne « Variantes » (l. 1002) : « Hypothèses, solutions rejetées et motifs, impacts locaux et transversaux, coûts et réserves ». Hypothèses, solutions rejetées et coûts avaient déjà leur champ (`dossier/entscheidung.js`) ; **impacts locaux, impacts transversaux et réserves** n'en avaient pas.

**Profil** : Büro mit dem Recht „ansicht.entscheidungen“ (wie „Entscheidung anlegen“). Ein Mitarbeiter-Konto sieht nichts. Hôte : « Entscheidung anlegen », qui exige `concept:v2_entscheidung_anlegen_1219` und `concept:v2_dossier_1218`.

## Ce que fait la clé AN

- Formulaire « Neues Dossier » : trois zones de texte par option (« Lokale Auswirkung », « Übergreifende Auswirkung », « Vorbehalte », 300 signes au plus). Aucune liste déroulante.
- `modell.js › dossierBauen(…, { wirkung })` : les textes remplis sont rangés dans `ergebnis` de la variante (objet libre du dossier). **Aucune écriture nouvelle** : ils partent avec le bouton « Dossier speichern » et la porte existante `zwilling_entscheidung_speichern` (jsonb `optionen`, sans changement du serveur ; le serveur refuse déjà paie, motif d'absence et lieu de domicile). **Aucune migration.** Les identifiants du dossier et des variantes ne changent pas.
- « Offene Dossiers » : sous chaque dossier, par option, les trois champs ; absent (dossier ancien, ou champ vide) → « nicht gelesen ». Le coût de l'option reste « Kosten: nicht gemessen » (aucun prix n'existe ; un prix absent s'écrit « Preis nicht festgelegt », jamais une valeur inventée).
- Aucune nouvelle CSS (classes `v2a-*` et `zp-*` existantes), aucun identifiant à l'écran, aucun montant.

## Empfehlung

**Empfehlung: an** — après lecture : saisie de texte seulement, rien de nouveau n'est écrit. À allumer avec `concept:v2_entscheidung_anlegen_1219` et `concept:v2_dossier_1218` (déjà an).

## Rückweg

Clé à « aus » : effet immédiat. Les textes déjà enregistrés restent dans `ergebnis` de leur dossier (jsonb) sans être montrés ni lus ; rien à défaire. Retrait complet : supprimer `wirkungFelder1220.js` et `WirkungFelder1220.jsx` et rendre à `modell.js` et `EntscheidungAnlegen.jsx` leurs 5 lignes d'avant.

## À allumer avec

`concept:v2_entscheidung_anlegen_1219`, `concept:v2_dossier_1218`.

## Fichiers

`src/modules/v2/ansicht/entscheidung/{wirkungFelder1220.js,WirkungFelder1220.jsx}` (neufs), `modell.js` et `EntscheidungAnlegen.jsx` (lignes existantes complétées, aucune ajoutée), `src/modules/v2/pilot/plan.js` (1 ligne), banc `__tests__/wirkung-felder-1220.test.jsx`, cette fiche.

## Bancs

`src/modules/v2/ansicht/entscheidung/__tests__/wirkung-felder-1220.test.jsx` (clé AUS = même HTML et même dossier ; AN : trois champs, `ergebnis`, `zumSpeichern` inchangé ; « nicht gelesen » ; règles d'écran ; aucune écriture), verts en UTC et Europe/Berlin.

## Standardwerte

Longueur d'un champ : 300 signes (même ordre de grandeur que le champ « Objekt », 300). Aucun prix, aucun seuil, aucune durée.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les Projekte ni un motif d'absence ; aucun montant, aucune ville, aucun identifiant à l'écran.
