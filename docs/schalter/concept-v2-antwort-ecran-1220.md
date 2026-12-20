# concept:v2_antwort_ecran_1220 — V2 · Dossier : Antworten offen, effet du oui et du non (C3, 20.12.2026, RESTE-CONCEPT l.506)

**Clé** : `read_from["concept:v2_antwort_ecran_1220"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/v2/ansicht/antwort1220/antwortHost.jsx` (`antwortEcranAn`, `antwortDazu`).
**Retour** : « aus » ou absente → l'app est identique à l'octet ; aucune donnée écrite.

**Pourquoi** : concept 7.4 (l. 506) : « Ne pas considérer une personne sans réponse comme disponible avec certitude. Afficher l'effet de son acceptation et celui de son refus. » Le moteur (`personal/antwortWirkung.js`, porte `personal/antwortTor.js`, clé `concept:v2_antwort_1219`, an) n'avait aucun écran. Cette clé le montre sous le Dossier réel.

**Profil** : jedes Profil mit dem Recht „plan“ (Büro) sieht „Antworten offen“ unter „Zwei Baustellen, ein Mitarbeiter“. Ein Mitarbeiter-Konto sieht nichts (nichts wird berechnet). Kein Planspiel. Erscheint nur, wenn `concept:v2_ecran_dossier_1217` und `concept:v2_echte_daten_1217` an sind. **Hôte : le Dossier — jamais la Steuerung** (« steuerung » bleibt AUS, Entscheidung des Chefs).

## Ce que fait la clé AN

- `V2Dossier.jsx` : sur la voie des données réelles, `return belegDazu(antwortDazu(echt))` (ligne du retour complétée, une importation sur la ligne d'import existante, 0 ligne ajoutée). Clé AUS : `antwortDazu` rend l'élément lui-même.
- `antwort1220/antwortEcht.js` (PUR) : lit la VRAIE semaine (`lauf` d'`anschluss/echt.js`, juges sans paie, inchangé), appelle la porte `antwortPruefen` (clé 1219) et met la sortie en texte. Droits : seulement sous `darf.plan`. Noms par `textFuer` (règle des noms : jamais un identifiant, sinon « eine Person »). Aucun identifiant d'Einsatz : seulement un compte (« 1 Einsatz ändert sein Ergebnis »).
- `antwort1220/V2AntwortWirkung.jsx` : la carte, lecture seule (aucun bouton, aucune écriture ; personne n'est demandé ni affecté). Pour chaque personne sans réponse : « Antwort offen, nicht als sicher verfügbar gezählt », puis « Bei Zusage : … Std. von … Std. bereit, n Posten fehlen ; … » et « Bei Absage : … ». Limite du moteur : 6 personnes, les autres « weitere Personen nicht gerechnet ».
- Rien d'inventé : état non lu → « Antworten: nicht gelesen » ; source Verfügbarkeit non lue → « nicht gemessen » ; clé 1219 fermée → la carte n'apparaît pas.

## Empfehlung

**Empfehlung: an** — lecture seule, calcul sur copie. À allumer avec `concept:v2_antwort_1219`, `concept:v2_ecran_dossier_1217` et `concept:v2_echte_daten_1217` (an).

## Rückweg

Clé à « aus » : effet immédiat, rien à défaire. Retrait complet : supprimer `src/modules/v2/ansicht/antwort1220/` et rendre à `V2Dossier.jsx` `return belegDazu(echt);` (sans l'importation).

## À allumer avec

`concept:v2_antwort_1219`, `concept:v2_ecran_dossier_1217`, `concept:v2_echte_daten_1217`.

## Fichiers

`src/modules/v2/ansicht/antwort1220/{antwortHost.jsx,antwortEcht.js,V2AntwortWirkung.jsx}`, `src/modules/v2/ansicht/V2Dossier.jsx`, `src/modules/v2/pilot/plan.js` (1 ligne), `src/modules/v2/anschluss/sicht.js` (1 nom ajouté à la liste fermée LAUF_LESER), `docs/schalter/concept-v2-antwort-ecran-1220.md`.

## Bancs

`src/modules/v2/ansicht/antwort1220/__tests__/antwort-ecran-1220.test.jsx` (clé AUS = même HTML ; droits ; nicht gelesen ; effet du oui et du non avec le moteur réel sur un monde de banc ; règles d'écran ; aucune écriture), verts en UTC et Europe/Berlin.

## Standardwerte

Aucune valeur nouvelle : la borne de 6 personnes et les 660 Min. de repos viennent du moteur (fiche `concept-v2-antwort-1219.md`). Aucun prix, aucun seuil.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les Projekte ni un motif d'absence ; aucun montant, aucune ville, aucun identifiant à l'écran.
