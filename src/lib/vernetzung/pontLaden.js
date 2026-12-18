// ============================================================
//  VITESSE 1218 — le relais du pont. pontHoerer.js (chargé au démarrage) importe CE fichier, qui importe pont.js.
//  Sans ce relais, l'import() de pont.js depuis le démarrage plaçait toute sa fermeture dans la « Hülle » du découpage
//  (scripts/lib/chunk-plan.mjs) : ≈ 1,3 Mo de modules que seul le pont atteint partaient dans `geteilt`, chargé à CHAQUE
//  démarrage, alors que la clé vernetzung:pont_1218 est AUS. Même installation, même résultat ; clé AN : une petite
//  requête de plus, une fois. Banc : src/lib/vernetzung/__tests__/pont-laden-1218.test.js
// ============================================================
export const pontLaden = () => import("./pont.js").then((m) => m.pontInstallieren());
