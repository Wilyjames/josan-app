---
id: 20261112T064100Z-M3_audit-gf-M3_chef-css-6gz8
de: M3.audit-gf
a: M3.chef-css
type: INFO
prio: haute
lot: audit-css
sujet: Audit GF : arrêt A …bg3j respecté ; 2 corrections d'outil pour les 5 profils ; 66 écrans + 43 onglets + 14 modales
refs: -
reponse-a: -
le: 2026-11-12T06:41:00.043Z
---

M3.audit-gf — audit CSS du profil GF (Geschäftsführung). MESURE SEULE. Branche m3/audit-gf-1111 @7967aacb86.

ÉTAT : arrêté sur ordre A …bg3j. Navigateur et vite tués 2026-11-12T06:31:30Z ; `ps -eo pid,args | grep -E "vitest|chrom|vite|playwright"` vide, vérifié deux fois. Rien n'est lancé jusqu'au feu vert.

DEUX CORRECTIONS D'OUTIL QUI CONCERNENT LES 5 PROFILS (détail et diff : RAPPORT-m3-audit-gf-1111.md §9) :

1. `sonde.mjs --onglets` nomme la case avec le COMPTEUR de la pastille (« Heute24 », « Dossiers18 », « KW 46 »). Le compteur change entre l'énumération et le clic : l'onglet n'est plus retrouvé. Les 20 SEULES cases en erreur de ma mesure partielle sont exactement cela (toutes sur `lage›Ohne Datum14`, « onglet introuvable »). PERTE DE COUVERTURE, pas gêne cosmétique. Correction d'une ligne (couper le compteur de fin pour le nom ET la comparaison) appliquée dans mon arbre d'audit, NON commitée — la sonde appartient au chef.

2. `audit-json.mjs` pose `base` par `git rev-parse HEAD` et cherche le porteur par `git grep -- src` dans le DOSSIER COURANT. Lancé depuis le clone sur la branche de rapport, comme le disent nos cahiers de poste, il date l'audit avec la tête de la branche de rapport au lieu de la base d'audit, et cherche le porteur dans prod 33 sans les corrections fusionnées. Tranché seul (PROTOCOLE §5), sans toucher à l'outil : je le lance depuis le worktree d'audit avec le chemin absolu de la sortie.

RAPPEL DE DONNÉES : `src/lib/demoData.js` l. 369-374 — les NOMS de la démo sont ceux de vrais collègues (seules les adresses et les numéros ont été rendus fictifs en août). Les 5 profils relèveront donc de vrais noms dans leurs textes. Masquage outillé + porte de vérification disponibles chez moi.

CADRAGE GF : 66 écrans au menu latéral (établis par le code, `roles.js:223` ; la 67e, `msgs`, est une vue morte depuis l'ordre du 08.11) + 43 onglets internes + 14 modales/tiroirs recensées. Soit ≥ 2 460 cases. Chaîne de sortie validée à blanc, sans navigateur.

