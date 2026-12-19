# concept:v2_dossier_warum_1219 — V2 · Dossier je Schicht der echten Woche, « Warum? » im Klartext, Link Plan ↔ Dossier und Rückweg in denselben Kontext (concept 10.1, 14.1 ; Lot C, compte 3 K-DOSSIER-WARUM)

**Clé** : `read_from["concept:v2_dossier_warum_1219"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/dossierwarum/schalter.js` (`dossierWarumAn`) ; montée par `src/modules/v2/anschluss/EchtAnsicht.jsx`
(`EchtWochenplan`, 4 lignes existantes complétées, 0 ligne ajoutée) par le relais `dossierwarum/useDossierWarum.jsx`.

**Profil** : wie der echte Wochenplan (`concept:v2_ecran_wochenplan_1217` mit `concept:v2_echte_daten_1217`): Profile mit dem Recht „Plan“ (Büro: Geschäftsführung, Disposition, Einsatzleitung …). Mitarbeiter ohne Recht „Plan“ sehen kein Dossier. Nur lesend; Namen nur, wo das Profil sie schon im Wochenplan sieht; nie ein Abwesenheitsgrund, nie eine technische Kennung.

**Rückweg** : clé absente ou ≠ "an" (« AN », « ja », « true » inclus) → `useDossierWarum` rend null : aucun bouton, l'adresse `?v2dossier=` n'est pas lue, rien n'est retenu ; le Wochenplan réel est identique à l'octet (banc `dossier-warum-aus-1219`, relevé pris sur e47cec2c41 AVANT le lot, 32 rendus, + contre-épreuve). Rien n'est écrit, aucune migration, rien ne reste en base : retirer la clé suffit.

## Ce que fait la clé
- **Un Dossier par engagement** (une Schicht réelle du Wochenplan, concept 14.1) : Auftrag (Baustelle, Schicht, Team, Woche, Posten « besetzt » / « offen »), Ausgangslage (chaque source avec « gelesen am TT.MM.JJJJ, HH:MM » — l'heure où le relais de l'app l'a reçue, Berlin — ou « nicht gelesen »), Warum?, Varianten, Entscheidung, Ausführung, Prüfung. La V2 ne lit encore aucune décision stockée (R6) ni exécution : ces parties disent « nicht gelesen », jamais un 0, jamais un exemple.
- **« Warum? » en clair** : le verdict et la règle d'ensemble (« bereit » seulement si toutes les sources obligatoires sont lues et rien n'est ouvert) ; pour chaque condition (Besetzung, Abwesenheiten, Fahrzeug, Material, Bett) : la règle appliquée en une phrase, ses sources avec leur date de lecture, le résultat (« Erfüllt », « Offen », « Nicht geprüft … nicht gelesen » — une règle dont une source n'est pas lue est dite « nicht angewendet »). Les raisons du moteur passent sans id technique (« eine Schicht ») et sans motif privé (« Abwesend · Grund nicht sichtbar »).
- **Lien planning ↔ dossier** : la ligne ouverte porte « Dossier öffnen » ; le dossier porte « Im Wochenplan zeigen » (sa ligne choisie, focus sur son geste) et « Dossier schließen ». L'adresse `?v2dossier=<Schicht>` ouvre le dossier directement (« Über einen Link geöffnet. ») ; « Link kopieren » : presse-papiers local seulement. Un dossier hors de la semaine ou des droits : « Das verlinkte Dossier ist hier nicht sichtbar. », aucun libellé, et « Schließen ».
- **Retour au même contexte** (`dossierwarum/kontext.js`) : à l'ouverture, la semaine montrée, la ligne choisie, le filtre (la requête de l'adresse sans `v2dossier` / `v2fall`) et la position de lecture sont retenus en mémoire de l'onglet ; à la fermeture, même semaine et même filtre → ligne, position et focus rendus ; semaine changée → « Inzwischen wird eine andere Woche gezeigt … », aucune ligne choisie à l'aveugle ; filtre changé → dit, la position n'est pas rendue. Arrivé par le lien, le paramètre `v2dossier` est retiré (history.replaceState, sans rechargement).
- CSS : seulement dans le rendu de la clé AN (`dossierwarum/stil.js`, balise style du dossier) ; aucune feuille partagée touchée.

Complète, sans les doubler : `concept:v2_warum_1218` (« Warum? » sous chaque verdict, lien `?v2fall=`, Dossier 17.2 sur copie) et `concept:v2_ecran_dossier_1217` (Dossier 17.2 « Zwei Baustellen, ein Mitarbeiter »). Aucune des deux n'avait de dossier par Schicht réelle, de date de lecture par source, de règle en clair ni de retour semaine/filtre.

## Bancs (sous le surveillant de paie, UTC et Europe/Berlin)
- `src/modules/v2/ansicht/dossierwarum/__tests__/dossier-warum-aus-1219.test.jsx` — AUS à l'octet + contre-épreuve.
- `src/modules/v2/ansicht/dossierwarum/__tests__/dossier-warum-1219.test.jsx` — modèle, retour, rendu AN, gardes.
- `src/modules/v2/ansicht/dossierwarum/__tests__/dossier-warum-parcours-1219-chromium.test.js` — parcours 390 clair / 1280 sombre.

**Empfehlung: an** — avec `concept:v2_echte_daten_1217` et `concept:v2_ecran_wochenplan_1217` (sans eux, rien ne s'affiche) ; utile avec `concept:v2_warum_1218` (la ligne ouverte par `?v2fall=`).
**Standardwerte** : aucune valeur à poser (seule la clé compte ; Quelle : `src/modules/v2/ansicht/dossierwarum/schalter.js`).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
