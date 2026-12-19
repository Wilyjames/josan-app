# Résultats I153 (C2-ALLUMAGE-REJEU-2) — tête mesurée `reprise/pose-1218-n-essai` @ 813997e1de

Lot clos par COORD2 (06:48Z) : l'essai est depuis à 65399fc859 et la prod à 1ec2cda549. Ces résultats valent pour **813997e1de**.

- `A/` : la tête seule. Banc principal UTC et Berlin : 49 OK / 0 rouge, pageerror 0, réseau 0, chaque écran monté, `faul` est une
  fonction à chaque scène, `lageEcht` (Lage sans Kopie) « nicht gelesen », aucun bandeau Kopie. Banc profils **UTC seulement** :
  56 configurations, 6 944 rendus, 0 rouge, écarts CSS : n° 28 (Tafel, date ISO sur lage) et n° 53 (pilot_p3, date ISO sur pilot).
- `B/` : la tête + I158 `5ca67e91b8` (fusion locale 5bbe6385dc, non poussée ; conflit seulement sur la fixture
  aus-octet-global-1219.json, version de la tête) + patch n1-stand (8fa6f000ce, BESOIN C1). Principal UTC et Berlin :
  mêmes chiffres. Profils UTC : 0 rouge, **0 écart CSS** → n° 28 et n° 53 tombent tous les deux.
- Banc profils en Berlin : interrompu à la clôture (A et B), **non mesuré**. Build factice : non joué.
- `verdicts-B.tsv` : verdicts par clé (`simulation.mjs --b`). §B de LIVRAISON-COMPLETE non modifié (ordre COORD2 : I150h).
