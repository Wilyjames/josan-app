# NOTES M10-A1 (integration-4) — reprise après compaction
- Brief /home/user/bus/travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md ; règles §1 PROMPT ; ETAT.md + CONCEPT lus en entier (partie 7 = copie ETAT 1-414).
- Worktree /home/user/wt/integration-4, branche m10/a-integration-4-1204, base origin/m3/hotfix-pjband-1204 @ecb654f141.
- Commits: git -c user.name=M10-A1 -c user.email=m10@bus commit ; PAS de Co-Authored-By / Claude-Session. Jamais stash / --no-verify / add -A / pkill / force-push.
- Bancs lourds: flock /tmp/m10-banc.lock ... ; TZ=UTC et TZ=Europe/Berlin ; --maxWorkers=1.
- Lots: G2 zw-eskalation 70b43c430d ; T2 zw-starter-server c375f2172e ; T4+T5 zw-waechter-signale f21546d428 ; T9 zw-was-waere-komplett 88189d7445 ; T10 zw-lernen-komplett 0074f262d4 ; T0 zw-geld-stufe1 2266dff1fe ; T13 zw-katalog-qe 79caa9e894 ; integration-3 7d069b40e0 (T9+T2+G2 conflits déjà résolus).
- G1 ancien = merge 11195f34a6 (commits b42fccef4d, 2cbe0e7807) : à reverter (-m 1) sauf A2 vert.
- Migration à écrire: 20261204200010 (verlauf = corps G2 100050 + ligne T0), banc md5, inverse. Plage A1: 200010, 201900-201990.
- G2 pire cas ≤ 700 ms (était 980) sans toucher la borne.
- Rapport final: /home/user/rapports/A/integration-4.md + SubagentHandback.
## Journal
- 12:42Z merges faits: integration-3 (bb23fb6ea6), T4+T5 (464c102533), T10, T0. Disque plein → docs/AUTOPILOT retiré de MON worktree par sparse-checkout. Reste: T13 merge, 200010, revert G1, G2 perf, bancs.
- 12:57Z T13 mergé (9ce2841626), 200010 commité. Banc neuf 7/8 au 1er essai (acl corrigé, à rejouer). Reste: revert G1 (merge 11195f34a6 -m 1), G2 perf ≤700ms, bancs batch UTC+Berlin, build 140, push, rapport, puis surveiller a-*.
- 12:58Z revert G1 commité (e971f14f1b). Pour G1-bis: merge puis revert de ce commit.
- 13:10Z plafond G2 : migration 20261204201900_netz_eskalation_deckel.sql (+inverse, générée par scratchpad/gen/deckel.py N), banc netz-eskalation-deckel-1204-pglite, manifest, vertretung NACH (+200100..150, 201900, 300000 prod manquant = rouge préexistant prod). PAS ENCORE COMMITÉ. N=3 provisoire (à fixer après mesure). Fiche G2 à compléter.
- Bancs en file (verrou très disputé ~25 en attente) : logs dans scratchpad/logs (g2-utc-1, deckel-utc-1, light-utc/berlin). Lookbehind : seulement dans un test T9 (pas livré).
