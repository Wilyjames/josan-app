# concept:v2_liste_karte_1219 — V2 · Lage : « Liste oder Karte » (concept 10.2 ; compte 2, fenêtre C2-LISTE-KARTE, lot F32)

**Clé** : `read_from["concept:v2_liste_karte_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an.**
Effective seulement quand la Lage V2 complète est visible (`concept:v2_ecran_lage_1217` ET `concept:v2_ecran_lage_voll_1218`).
Lue par `src/modules/v2/ansicht/karte/schalter.js` (`listeKarteAn`) ; montée par `src/modules/v2/ansicht/karte/ListeKarte.jsx`
(`useListeKarte`), dans `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : 4 lignes existantes complétées, 0 ligne ajoutée.

**Profil** : Geschäftsführung und Administrator — wie die Lage V2, in der die Umschaltung steht (Profile chefin und master), mit den Rechten des Profils gefiltert (`src/modules/v2/anschluss/lageTor.js`); jedes andere Profil sieht nichts.

**Rückweg** : clé absente ou ≠ "an" → `useListeKarte` rend un objet neutre (`knopf: null`, `karte: false`) ; la Lage est
identique à l'octet (banc `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx` : rendu clé AUS = rendu du
fichier d'avant). Aucune migration, aucune table, aucune écriture : rien à défaire côté serveur.

## Ce que fait la clé
- Dans la carte « Einsätze » de la Lage, à côté du compteur : deux boutons **Liste | Karte** (`aria-pressed`, clavier : Tab puis
  Entrée ou Espace ; cibles ≥ 2.75rem au téléphone, focus visible).
- **Liste** : la liste d'hier (blockiert / fragil / bereit), inchangée.
- **Karte** : un plan **schématique** par Baustelle — une tuile par site, le site le plus en défaut d'abord, ses compteurs
  écrits en mots (« 1 blockiert · 1 fragil »), ses Einsätze en boutons. Choisir un Einsatz met à jour le volet
  « Ausgewählte Entscheidung », comme dans la liste. Mode (Festgestellt / Prognose / Simulation) et Umfang s'appliquent pareil.
- **Pas de géographie** : la Lage ne lit aucune coordonnée ; la carte le dit (« Schematische Karte · je Baustelle · keine
  Koordinaten gelesen ») et n'invente aucune position. Aucun service de cartes externe, aucune requête.
- **Jamais** de ville ni d'adresse, aucun nom de Mitarbeiter : seuls l'identifiant du site, l'état, le jour et le rôle de l'équipe
  passent (`src/modules/v2/ansicht/karte/modell.js`).

## Valeurs par défaut posées (sources)
| Valeur | Défaut | Source |
|---|---|---|
| Vue à l'ouverture | Liste | concept 10.2 « Liste ou carte » : la liste reste la lecture première de la maquette #lage |
| Ordre des tuiles | blockiert → fragil → bereit, puis nombre de blocages, puis nom du site | concept 6.5 (le plus grand écart d'abord), comme la liste |
| Signal | aucun : la bascule ne crée pas de signal | — |

Lohn/Projekte : manuell, auf Wunsch des Chefs — cette clé n'en lit ni n'en automatise rien. Paie : rien lu.
