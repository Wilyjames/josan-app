# Interrupteur `read_from["projekte:nachtrag_tracker"]` (T51 · W3, 12.11.2026)

Client seulement (`schalterAn`, `src/data/backendFlag.js`, mécanisme `app_config.read_from`). Aucune migration.
Aucun droit ne change. Aucun montant de paie ne change.
État livré : **AUS partout** (aucune entrée). AUS = l'écran d'aujourd'hui, identique.

| Interrupteur | Effet quand il est « an » | Effet en AUS (par défaut) |
|---|---|---|
| `projekte:nachtrag_tracker` (W3) | Dans un projet, au-dessus des cartes « Nachträge », le **registre du Tracker** en lecture seule : « Übersicht je Los », puis une ligne par Nachtrag × position (colonnes B–O du tableur). Il a des filtres Los, Status et Position, une pastille par Los, un groupe « ohne Los », la ligne d'aide, et les storniert masqués. Les gestes (statut, motif, PDF, Bearbeiten) restent sur les cartes. | Le registre n'est pas monté (`ProjekteBereich.jsx:1072`). |

Hors interrupteur, mais **neutre** sur toutes les données d'aujourd'hui (E4) :
- `nachtragMengenDesLos` (`lvLose.js:111`) compte `positionen[].mengeGenehmigt` quand la clé existe. Clé absente : la Menge demandée, comme avant. Aucun Nachtrag d'aujourd'hui n'a cette clé.
- `projekteRepository.nachtragStatus(…, { mengenGenehmigt })` la pose au pas « genehmigt ». La commande `nachtragEinreichen` (`src/lib/befehle.metier.js`) ne la transmet pas encore (FAUTE à A.chef-lib), donc aucun appel de l'app ne la pose aujourd'hui.

## Allumer (staging d'abord, puis prod)
System-Health, carte `read_from` : clé `projekte:nachtrag_tracker`, valeur `an`. Le chemin est `setzeReadFrom("projekte:nachtrag_tracker", "an")`, par la fonction edge `konfig`. L'effet est immédiat dans son propre navigateur ; les autres navigateurs relisent le cache dans les 5 minutes.

## Retour
Retirer la clé. Pas de redeploy, rien de perdu : le registre ne fait que lire.

## Bancs
- `src/modules/projekte/__tests__/t51-w3-register.test.jsx` : AUS (non monté, `an={false}` → rien, LV identique sans `mengeGenehmigt`) et AN (colonnes, lignes, K « fehlt »)
- `src/modules/projekte/__tests__/t51-w3-uebersicht-je-los.test.js` : B-REG-010…013, E1, E2, E16
- `src/modules/projekte/__tests__/t51-w3-menge-genehmigt.test.js` : E4, E5, la porte
- `src/modules/projekte/__tests__/t51-w3-statuskarte.test.js` : statuts app → mots du tableur
