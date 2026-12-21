# concept:v2_gesten_natur_1220 — V2 · Entscheidung anlegen : Art jedes Schritts und Bestätigung vor der Ausführung (C3, 20.12.2026, RESTE-CONCEPT 14-10)

**Clé** : `read_from["concept:v2_gesten_natur_1220"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/v2/dossier/gestenNatur1220.js` (`naturAn`).
**Retour** : « aus » ou absente → l'app est identique à l'octet ; rien n'est écrit en plus, rien n'est envoyé en plus, aucune migration.

**Pourquoi** : concept 14.1, l. 1008 : « Chaque opération doit préciser si elle est préparatoire, réversible, soumise à un accord ou irréversible. L'ordre vise à obtenir les confirmations nécessaires avant de créer des engagements difficiles à annuler. » Le dossier (`dossier/entscheidung.js`, `OP_ARTEN`) connaissait les 4 natures ; les gestes de la Vernetzung choisis dans « Entscheidung anlegen » ne les portaient pas, et « Wählen » donnait l'ordre d'un seul clic.

**Profil** : Büro mit dem Recht „ansicht.entscheidungen“ (wie „Entscheidung anlegen“). Ein Mitarbeiter-Konto sieht nichts. Hôte : « Entscheidung anlegen », qui exige `concept:v2_entscheidung_anlegen_1219` und `concept:v2_dossier_1218`.

## Ce que fait la clé AN

- La nature d'un geste se **lit** dans ce que le geste fait déjà (registre `gesten.js` de la Vernetzung), jamais inventée :
  - sans `ausfuehren` → **Vorbereitend** (le geste n'écrit rien, il ne fait qu'un Vorschlag) ;
  - `deckel` < 4 (acte humain par nature : signature, parole du Mitarbeiter, acte légal) → **Zustimmungspflichtig** ;
  - `deckelFuer` (le plafond dépend du cas) → **Art nicht festgelegt** ;
  - avec `rueckgaengig` → **Umkehrbar** ; avec `ausfuehren` sans `rueckgaengig` → **Nicht umkehrbar** ;
  - puis la règle du dossier (`operationPlanen`) : geld ou Lexoffice → Zustimmungspflichtig (sauf Nicht umkehrbar).
  - Geste inconnu ou illisible → **Art nicht festgelegt**.
- Formulaire « Neues Dossier » : chaque bouton de geste dit sa nature (« Erinnerung senden · Nicht umkehrbar »). « Offene Dossiers » : la nature suit chaque option dans la ligne.
- « Wählen » : Vorbereitend → un clic, comme avant. Umkehrbar → « Bestätigen » / « Abbrechen ». Zustimmungspflichtig, Nicht umkehrbar, Art nicht festgelegt → la confirmation la plus stricte : case « Ich habe die Art geprüft und bestätige. », puis « Verbindlich ausführen » (inactif sans la case).
- Le contrôle **ne débloque rien** : il ajoute seulement une confirmation devant le **même** appel (`entscheiden` → la main de la Vernetzung `stufeHandeln`). Aucun appel, aucune écriture, aucun envoi de plus. Aucune migration.
- Aucune nouvelle CSS (classes `zp-*` existantes), aucun identifiant à l'écran, aucun montant, aucun prix (« Preis nicht festgelegt » : aucun prix n'existe ici), aucune liste déroulante.

## Empfehlung

**Empfehlung: an** — après lecture : la nature est lue dans le registre, la confirmation ne fait qu'ajouter un clic. À allumer avec `concept:v2_entscheidung_anlegen_1219` et `concept:v2_dossier_1218` (déjà an).

## Rückweg

Clé à « aus » : effet immédiat ; « Wählen » redevient le bouton d'un clic. Rien n'est stocké, rien à défaire. Retrait complet : supprimer `dossier/gestenNatur1220.js` et `ansicht/entscheidung/GestenNatur1220.jsx`, rendre à `EntscheidungAnlegen.jsx` ses 4 lignes d'avant et retirer la ligne de `pilot/plan.js`.

## À allumer avec

`concept:v2_entscheidung_anlegen_1219`, `concept:v2_dossier_1218`.

## Fichiers

`src/modules/v2/dossier/gestenNatur1220.js` et `src/modules/v2/ansicht/entscheidung/GestenNatur1220.jsx` (neufs), `EntscheidungAnlegen.jsx` (4 lignes existantes complétées, aucune ajoutée : 175 lignes), `src/modules/v2/pilot/plan.js` (1 ligne), banc `src/modules/v2/ansicht/entscheidung/__tests__/gesten-natur-1220.test.jsx`, cette fiche.

## Bancs

`src/modules/v2/ansicht/entscheidung/__tests__/gesten-natur-1220.test.jsx` : ① clé AUS = même HTML que clé absente (calculé dans le même processus), même nombre d'appels des services, « Wählen » d'un clic donne l'ordre comme avant ; ② AN : nature lue dans le registre, « Art nicht festgelegt » pour un geste inconnu ou dépendant du cas ; un geste Nicht umkehrbar ou Zustimmungspflichtig n'est jamais exécuté sans la case et « Verbindlich ausführen » ; « Abbrechen » = aucun ordre ; ③ règles d'écran. Verts en UTC et Europe/Berlin.

## Standardwerte

Aucun seuil, aucune durée, aucun prix. Niveaux de confirmation : Vorbereitend 0, Umkehrbar 1, Zustimmungspflichtig / Nicht umkehrbar / Art nicht festgelegt 2.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les Projekte ni un motif d'absence ; aucun montant, aucune ville, aucun identifiant à l'écran.
