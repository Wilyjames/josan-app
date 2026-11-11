# verw-f — Verwaltung / Lagerist (Materialwirtschaft) / Fuhrpark, axe F (fonction + CSS)

Fenêtre M2.p-verw-f, poste n°48 enrichi. Base : candidate du train 30 @2a8b95bc09. Local seulement :
build de banc + double PostgREST (PGlite, toutes les migrations, RLS par compte) sur 127.0.0.1, TZ=UTC,
Chromium ; 0 requête étrangère (coupées par la sonde).

## 1. Ce qui a été joué
| sonde | quoi | relevé |
|---|---|---|
| `verw-f-tour.mjs` | chaque entrée de menu × 3 rôles × 390/820/1440 : débordement, hors écran, champs < 16 px, contrastes, cibles, tableaux, 4xx, lien profond, rechargement | `mesures/verw-f-tour-*.json` |
| `verw-f-geld.mjs` | ce que le rôle NE doit PAS voir : texte de chaque écran et de chaque onglet interne passé au crible (€, Lohn, Verdienst, Brutto/Netto …) | `mesures/verw-f-geld-1440.json` |
| `verw-f-leer.mjs` | chaque « + … / hinzufügen / erfassen » ouvert puis enregistré VIDE | `mesures/verw-f-leer-*.json` |
| `verw-f-miete.mjs` | Mietmaterial (Lagerist) : vide → invalide → valide → Speichern → relecture en base → rechargement → Rückgabe bestätigen (+ boîte) → Buchhaltung | `mesures/verw-f-miete-material-{820,1440}.json` (390 joué, même résultat) |
| `verw-f-fz.mjs` | Fuhrpark : Fahrzeug vide / Verbrauch 0, -5, abc / valide / doublon en minuscules / Einstellung illisible / rechargement | `mesures/verw-f-fz-fuhrpark-390.json` |

## 2. Fautes
| n° | quoi | propriétaire | état |
|---|---|---|---|
| PR-verw-f-01 | au téléphone, champs sous 16 px (zoom iOS) — `src/styles.js:4388` ne couvre que `.inp` nu ; vu aussi ici : `.datum-feld input` 12 px (formulaire Mietmaterial), `td input.inp.cell` 14 px (plan Material), `.fsearch-bar input` 15 px | A.u-styles | ROUTÉE ; = PR-tl-f-01 (fiche de référence) = PR-gf-f-01 |

Aucune faute NEUVE au passage 1 en profondeur. Le détail ci-dessous dit pourquoi chaque signal n'en est pas une.

## 3. Argent et paie — ce que le rôle voit (le plus grave d'abord)
- **Lagerist** : montants du Mietmaterial visibles (prix, Kosten, Kaution) — voulu : `MIETE_GELD_ROLLEN` contient `material` (il saisit le prix ; DECISION Mietmaterial point 1, vue Buchhaltung inchangée, décision n°34). Monat : carte LOHNSUMME = « im Lohn » (masquée) ✔. Postfach : montants masqués ✔.
- **Fuhrpark** : montants des Rechnungen dans le Baustellen-Postfach (2 856 €, 6 426 €) — voulu : décision de Wilfrid du 10.11 (écrans M6, `dateien/postfachGeld.js`) : « les montants ne s'affichent qu'aux profils argent (Kraftstoff/Fuhrpark, GF, Lohn) ». Kfz-Kosten, Versicherung : son métier. LOHNSUMME masquée ✔.
- **Verwaltung** : Kosten, PSA, Schulungen en € — son métier (`roles.js:85` « Kosten · PSA & Kleidung »). Postfach : masqué ✔. LOHNSUMME masquée ✔.
- **Observation serveur (pas une faute prouvée)** : au banc, la lecture `app_state_eigen_viele_lesen('app:stammdaten')` rend `loehne` (taux horaires par personne) à Verwaltung ET au Lagerist ; la projection (`20261027040750`, `app_state_eigen_spec`) retire PIN, rollen, données personnelles, mais pas `loehne/zuschlaege/funktionsZusaetze/vma`. En prod le blob ne les porte plus (migration n°370 `20260828120000` les a retirés ; l'écriture les refuse, `20261028020400` « jamais repris ») : le banc les y remet en semant le monde après les migrations. Donc pas prouvable hors banc ; dit pour défense en profondeur (une ligne de plus dans `ohne` fermerait la porte même si le blob se re-salissait). Signalé en INFO à M2.chef-profils-b, à router vers M2.chef-serveur s'il le juge utile.

## 4. Fonction, écran par écran (passage 1)
- **Mietmaterial** (Lagerist, 390/820/1440) : Speichern grisé tant que le formulaire est faux, et le message dit pourquoi (Bezeichnung, Menge > 0, Rückgabe vor Beginn, Preis illisible) ; valide → écrit (`state:material`), relu en base, survit au rechargement ; Rückgabe bestätigen → boîte de confirmation (Nutzungsdauer, Endkosten) → compteur « n zurückgegeben » à jour ; Buchhaltung sans débordement.
  **État par rapport à la DECISION Mietmaterial (M1, adoptée)** : point 1 (vue Buchhaltung inchangée) ✔ tenu ; point 2 (Kaution « offen / erstattet » + liste « Kaution offen ») PAS ENCORE dans l'arbre du train 30 (aucun « erstattet » dans `src/modules/material`) ; point 3 + complément (fin = plan / archive, signal « Baustelle nicht (mehr) im Plan ») PAS ENCORE. Constat, pas faute : la livraison est chez M1.c-material.
- **Material — Planung** : « + Material » écrit tout de suite une ligne vide (`plan_woche_schreiben_zeile`) — geste maison (ligne puis saisie, comme l'Einsatztabelle) ; pas de faute prouvée.
- **Fuhrpark — Fahrzeugliste** : vide → « Kennzeichen ist Pflicht », rien d'écrit ; Verbrauch 0 → refusé ; doublon en minuscules → « Kennzeichen bereits vergeben » ; valide → écrit, survit au rechargement. Saisie illisible (« abc ») : `ZahlFeld` la marque et la rend (« Wert unverändert ») — voulu (AUD-D10-301).
- **Fuhrpark — tête de groupe** : le clic sur « Fuhrpark » ouvre le premier écran qui porte un compte (ici TÜV & Wartung, un TÜV manquant) — voulu (AUDIT-2 G1, `zentraleZiel`).
- **Fuhrpark — formulaires** : Ereignis, Versicherung, Kfz-Kosten : vides refusés avec message, rien d'écrit.
- **Verwaltung — formulaires** : Dokument-Typ, Schulung, Kostenposition, PSA-Artikel, Bestellung, Medizinisch (Speichern grisé), Büro-Mitarbeiter, Mitarbeiter : vides refusés avec message, rien d'écrit.
- **Verwaltung — Stammdaten › Funktionen « Übernehmen »** : la fonction est prise (`state:verwaltung`, première écriture `app:stammdaten` 200), puis une seconde écriture `app:stammdaten` part avec des valeurs par défaut (`fuelBudget`, `pausenregel`) et revient 403 « Keine Berechtigung … » → toast rouge après le « ✓ ». Au banc, ces deux champs sont ABSENTS du blob semé ; en prod ils existent : non prouvé hors banc, noté.
- **Liens profonds / rechargement** → `/lage` : décision du 05.11 (`startAnsicht.js`), pas une faute.
- Limites du banc (pas des fautes) : `functions/v1/admin-accounts` 404 (« Dieser Bereich konnte nicht geladen werden » dans Stammdaten), papierkorb `daten->>vorlage`.

## 5. CSS aux 3 tailles
Aucun débordement horizontal, aucun élément hors écran, aucun tableau qui sort sans défilement (66 écrans × 3 tailles, plus les formulaires ouverts). Champs < 16 px au téléphone = PR-verw-f-01. À 820 les champs du formulaire Mietmaterial font 13,5 px : la règle de la maison (styles.js:4386) ne vise que ≤ 640 px (iPad ne zoome pas) — pas une faute. Sous-titres des cartes du module Material coupés en « … » à 390 : ellipse sur une ligne (choix de mise en page, le titre de la carte reste entier) — cosmétique, pas routé.

## 6. Bancs
- `npx vitest run src/__tests__/profils-1111/verw-f-01-champs-sous-16px-telephone.rouge.test.js` → 1 (ROUGE voulu, PR-verw-f-01).
- Sondes de scénario (monde local nécessaire) : `node scripts/profils-1111/verw-f-welt.mjs --dist <dist>` puis `verw-f-miete.mjs material 390`, `verw-f-fz.mjs 390`, `verw-f-leer.mjs <rolle> <breite> <sortie>`, `verw-f-geld.mjs <rolle> 1440 <sortie>`.

## TRAIN 30 (fondu le 11.11) — rien de neuf
Banc `verw-f-01-…rouge.test.js` : toujours 8 rouges / 1 témoin vert. **Jugé au Chromium** (les bancs statiques ne lisent pas
`:is()` / `:not(#…)`) : 3 rôles × 66 écrans à 390 px = **152 champs sous 16 px sur 43 écrans**, 0 débordement, 0 élément hors
écran, 0 erreur d'app. Les 2 seuls 4xx sont les limites du banc (`papierkorb … daten->>vorlage`, `admin-accounts` absent).
Scénarios `verw-f-miete` et `verw-f-fz` rejoués : verts.

## Ce qui restait du passage 1 — fait
- **Formulaires vides des écrans communs** : `abweichungen` → bouton « Erfassen » **gris** sur formulaire vide, rien d'écrit (bon).
  `plan` / `postfach` → le seul ouvreur mène à un dépôt de fichier, sans bouton d'enregistrement : pas de geste à vide à mesurer.
  `quartal`, `bilanz`, `datencenter` → aucun formulaire pour ce rôle.
- **Saisie du Lagerist** (`verw-f-lager.mjs`, outil neuf) : « Lager & Bestand » → vide et invalide refusés avec « Name ist Pflicht »
  et **0 écriture** ; valide → `PATCH state:material` 200. « QR-Verfolgung & Verlauf » : écran de scan, aucun formulaire.
- **Aucune faute neuve.** Relevés : `mesures/verw-f-t30-*.json`.
