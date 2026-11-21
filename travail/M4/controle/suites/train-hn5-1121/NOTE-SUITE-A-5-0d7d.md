arbre 83d1bd5f34cabd5c9e3403f8e82c32c52e5958eb — tranche 5/8, tête 0d7d3389d3 (vaut pour 726322de76, doc seul, OUI CTRL) — écrite par M6 d'après le message de M6.suite-A, 08:46Z ; la fenêtre ne commite pas
Détaché, git status vide. Build aux adresses fausses : vert. EXIT=1. 2186 s.
Test Files : 1 failed | 1123 passed | 3 skipped (1127). Tests : 9858 passed | 1 expected fail | 14 skipped (9873). Identique à 4aa1f13b7c.
Seul rouge : profils-1111/verw-c-sondes.rouge.test.js l.28 « pas de dist construit AVANT vitest (SONDES_DIST) » = GARDE de lanceur, hors piège (son verdict = passe piège, M6).
Défauts du train : 0.
Sautés (relance JSON suite-A 09:23Z, mêmes chiffres) — 3 fichiers entièrement sautés, HORS liste de référence, donc rejoués SEULS par M6 sur 726322de76 (09:25Z) :
 - m2-audit-verwaltung/av-06-teamleiter-urlaub-verbuchen.rouge (VERW_ROUGE=1) : 1/1 vert.
 - m2-audit-verwaltung/av-15-medizin-urteil-namensvetter.rouge (VERW_ROUGE=1) : 2/2 verts.
 - m2-s-komm/rouge-client-chat-glocke (M2_ROUGE=1) : 2 rouges / 5 (S-KOMM-21, _lesen ne filtre pas sur empfaenger_id) — MÊME rouge sur la prod N2 2fa30c8c64 (worktree propre) → HÉRITÉ, banc « rouge » documenté, pas une régression.
Tests sautés dans des fichiers joués (5) : sql3-gruppe-anlegen-einmal-pglite (AUDIT2_OHNE=1), noms-3g-generes-hors-depot ③ (dossier privé absent), p58-48px.nav ×3 (P58_NAV=1) ; le 14e = verw-c-sondes (garde).
