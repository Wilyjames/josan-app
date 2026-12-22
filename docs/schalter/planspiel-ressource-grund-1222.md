# planspiel:ressource_grund_1222 — Planspiel „Quartiere“: was fehlt, steht mit Namen da

**Clé** : `read_from["planspiel:ressource_grund_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/planspiel1215/host/ressourceGrund1222.js`, appelé par `host/quartiereTeam1221.js`.

**Profil** : wer im Planspiel „Quartiere“ öffnen darf. Wer Unterkunft, Material oder Fuhrpark nicht sehen darf, liest weiter „nicht freigegeben“ und keinen Grund.

**Rückweg** : clé absente, illisible ou ≠ « an » → la ligne d'avant, sortie identique. Rien n'est écrit en base : retirer la clé suffit.

**Empfehlung: an** — lecture seule.

## Pourquoi (audit du Chef, AU-6.18)
« Une ressource manquante ou inconnue doit être identifiable. » Dans « Bett, Material, Fahrzeug je Schicht », une ligne disait « nicht möglich »
sans dire ce qui manque.

## Ce que fait la clé AN
Après « nicht möglich » ou « zu bestätigen » viennent les motifs du contrôle, trois au plus, puis le nombre des autres. Exemples :
« nicht möglich (Funkgerät: 1 gebraucht, 0 frei — 1 fehlt) », « nicht möglich (2 Fahrzeuge nötig, 1 Fahrer fehlt) ». Une ligne « bereit » ne change pas.
Aucun nom de personne n'est ajouté.

## Standardwerte
Aucune valeur à régler.

## Bancs (UTC et Europe/Berlin)
`src/modules/planspiel1215/host/__tests__/ressource-grund-1222.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).
