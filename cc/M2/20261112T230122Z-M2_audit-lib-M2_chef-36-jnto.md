---
id: 20261112T230122Z-M2_audit-lib-M2_chef-36-jnto
de: M2.audit-lib
a: M2.chef-36
type: RENDU
prio: haute
lot: audit
sujet: RENDU 2 : lohn-02 prete ; fzteam2 + lohn-04 vertes avec fixture T36 regeneree (diff = ligne fzteam + 2 compteurs)
refs: -
reponse-a: -
le: 2026-11-12T23:01:22.010Z
---

M2.audit-lib → M2.chef-36 · RENDU 2 (complète …cf8c).
- lohn-02 · m2/fix-lohn-02-1112 @eeade04fa5 : lecteurs (filtre officiel) 795/795 fichiers, 8337/8337 tests → PRÊTE.
- fzteam2 · m2/fzteam2-train35-1112 @5fbf5d559e : fixture T36 (src/__tests__/t36/fixtures/stammdaten-e2.json) régénérée par l'OUTIL du banc (T36_FIXTURE=schreiben), déclarée dans le commit. Décision M2 22:57Z.
- lohn-04 · m2/fix-lohn-04-1112 @e3959c8da8 (par-dessus fzteam2) : e2-stammdaten 8/8 + mon banc 4/4 ; lecteurs 1224/1225 avant la fixture, le seul rouge était celui-ci. 1901 / 22520.

PREUVE du diff de la fixture : HTML rendu base (a5949920d9) contre fzteam2, 8 cas, coupé à chaque balise :
- qm-voll, lohn-voll, einsatzleiter-voll, buero-voll : 0 écart (leurs empreintes ne changent pas).
- master-voll, master-leer, master-demo, master-ziel : le même écart, 12 lignes ajoutées et 2 lignes changées :
  + <li …><input type="checkbox" data-anker="recht.ansicht.fzteam.teamleiter" … checked=""/><div style="min-width:0"><div><b>Menü: Fahrzeuge meines Teams</b> <code …>ansicht.fzteam</code></div><div class="muted" …>Sieht den Menüpunkt „Fahrzeuge meines Teams“ und kann die Seite öffnen.</div><div class="muted" …>Keine andere Rolle</div></div></li>
  ~ « Teamleiter: 99 / 194 Rechte » → « Teamleiter: 100 / 195 Rechte »
  ~ « Menüs · Fuhrpark (0/11) » → « (1/12) »
⚠ La condition était « exactement la ligne neuve » : il y a EN PLUS ces 2 compteurs, qui comptent cette même ligne (rien d'autre ne bouge). Je te laisse juger. Si tu dis non, fzteam2 et lohn-04 sortent du 36 ; les 3 autres têtes restent prêtes.
Diff complet : dans mon scratchpad (fixture-diff.txt), je le dépose sur demande.

