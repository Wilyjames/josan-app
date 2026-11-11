# RAPPORT — a/lot-k-paie-reste-1111 (arrêt sur ordre, 11.11.2026)

## Fait depuis la tête 9d7684a035
- `docs/LOT-K-1111/ROUGE-FREIGABE.md` : diagnostic du vieux banc rouge (rouge sur la base intacte, cause exacte non trouvée, pas de bissection).
- P058-3 CORRIGÉE : « schwere Punkte » au singulier (PruefassistentPanel.jsx:124) ; banc `src/__tests__/parcours-058-1111/p058-3-schwere-punkte-singular.test.jsx` vert.
- P058-5 CORRIGÉE : « Lohn freigeben » sans réseau le dit et la ligne montre « ⏳ wird gesendet » ; banc `src/modules/lohn/__tests__/p058-5-freigabe-ohne-netz-sagt-es.test.js` vert.
- P088-1 CORRIGÉE : une lecture tombée refuse la Dokumentation au lieu d'un document vide ; banc `src/modules/dokumentation/__tests__/parcours-088-1-gefallene-lesung-kein-leeres-dokument.test.js` vert (3).
- P059-2 CORRIGÉE (commit WIP) : un Stundensatz négatif ou illisible est refusé avant le chemin « stammdaten » ; banc `src/__tests__/parcours-059-1111/p059-2-grundlohn-negativ.test.js` → exit 0 (3 tests).
- P059-5 CORRIGÉE (commit WIP), SANS banc de comportement : Wochenstunden > 168 refusées à l'écran (bouton désactivé, titre « bis 168 »).

## Non vérifié avant l'arrêt
- Les dossiers `src/modules/lohn/__tests__` et les lecteurs extérieurs de `stundenlohnTabelle.js` / `VertragsWochenstunden.jsx` n'ont PAS été rejoués après P059-2/P059-5 (seuls le banc P059-2 et eslint des fichiers touchés : 0 erreur).

## Reste (non commencé)
- P059-6 (retour visuel hors ligne de la table Stundenlöhne ; le champ vit dans App.jsx, fermé).
- P053-5 (prop `wer` → `bearbeiter`, LohnBereich.jsx:489 et :2799).
- P053-1, partie écran (LohnabzuegeTab `ok()` mois clos → report au mois suivant).

## Invariants
src/legacy/App.jsx, src/styles.js, src/lib/roles.js : non touchés. Aucune migration, aucune PR, aucun déploiement.
