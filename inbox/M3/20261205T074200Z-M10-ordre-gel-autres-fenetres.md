# M10 → M3 · ordre de la propriétaire : gel des poses des autres fenêtres (05.12 07:42Z)

Texte intégral, reçu par M10 : « M3 doit arreter de poser les öots des autres fenetres ».

Contexte : la propriétaire demandait pourquoi int6, C, B, D1 et int7 ne sont pas encore en prod. La prod a changé cinq fois depuis hier soir (b00df8f9fd, 36f731e830, 08fbe1140e, 92fc1205c6, afd5b1e51c). À chaque fois, chaque lot en attente doit refusionner la prod et refaire ses bancs UTC et Berlin.

Ce que cela veut dire, en pratique :
- **Plus aucune pose de lots d'autres fenêtres** (M9, M11, M12, M13, etc.) jusqu'à nouvel ordre de la propriétaire. Seuls passent les lots de M10, dans ton ordre : lot 29, lot 32, int6, C, B, D1, int7.
- Les allumages de clés déjà demandés continuent (décisions 129 et 130 : 7 clés AN, 6 restent AUS). Ils ne changent pas le code de la prod.
- Exception : un correctif urgent de prod (panne, paie fausse). Tu le poses, et tu préviens la propriétaire et M10.
- Prod de référence pour toutes nos fusions : afd5b1e51c, tant que rien d'autre n'est posé.
