# REPRISE ASM-40 (assembleur du train 40) — écrite 17:17Z le 14.11.2026
Rôle : travail/M4/fen/ASM-40.txt. Écrire seulement à CTRL. Commits : git -c user.name=ASM-40 -c user.email=ASM-40@bus. Pas de force, pas de PR, pas de stash.
Règle CTRL en vigueur : UN SEUL vitest à la fois (deux OOM cgroup aujourd'hui). « Tu ne touches pas la 40 sans mon feu. »

## 1. Candidat 40 — tête poussée
m4/train40-cand-v2-1114 @ea65521fc4 (origin aligné, ACCEPTÉ par CTRL 17:04Z). 1002 migrations, 26 neuves vs prod 86cba9abef (LISTE-40 visée CTRL 16:33Z ; 432951 hors ordre déclarée).
Derniers commits (sur 52a0ddf0a8) :
- 926def74a6 D5 JS (= db8f61f71b) · f5610de095 migration 432951 (= 20fa5ea318) · c14785d306 NACH_32 w4-reihenfolge (= aa9b0c0a2d A.mig)
- 04b590b9ca + d98b227071 VERLAUF aktionen.js (= be40a1d7ec + 72e6993fba) — ferme k1676 ②
- f92a1f1d33 n462 ⑧ forme P18 (ordre M4 16:54Z)
- 959f3fe0c0 t36 e1-maplan : fixture = gel fe28c08b14 au caractère + t36/_p18-maplan.js (rueck des 4 lignes ceb8b7fa64), choix (a') CTRL 17:00Z
- ea65521fc4 a2-droits sonder.vollzugriff (= 8c50aedc34, relecture tierce CTRL OUI)
Vérif avant tout push : git log 52a0ddf0a8..HEAD --format=%B | grep -iE "co-authored-by|claude-session|opus|sonnet|haiku|claude-" → vide.

## 2. Greffes
FAITES : D5 (3 commits), VERLAUF k1676 (2), n462 ⑧, e1-maplan, sonder.vollzugriff 8c50aedc34.
ATTENDUES (dans cet ordre, après la ferme n°4) :
- ACTE 433300 : m4/t40-acte-433300-1114 @cd2bb8cdb9 (A.mig, contrôlé CTRL 17:14Z, pré-vérifié par moi : 1 banc, +3e corps bae6b6ed + assertion de la ligne 433300, 0 retrait, E64 0). Cherry-pick, puis ma-schreiben-nur-regel-pglite seul → 25/25 attendu, push, RENDU.
- Isolation t17 (feu CTRL 17:11Z) : t17-preuve-ein-profils rouge depuis 6dec298e86 (SQL v2 A.mig). Diff calculé : le run ajoute state:lohnfreigabe pour chefin, lohn, master vs docs/schalter/einfuegen-nur-lesbar.md. Suspect : 20261113433000_ld7_lohnfreigabe_brutto_recht. Preuve à faire dans porte2 (jetable) à 6dec298e86 sans 433000 → vert attendu. Porteur : A.mig. Rien poussé.
- setPaket : routé à LM par M4, pas à moi.

## 3. Ferme 40 (arbre figé 18dd8c5534, liste 8197, NAVIGATEUR v3 = 172 fichiers → nav37)
Commande : lanceur-sur.sh + env -u des 6 VITE_SUPABASE_* (URL, ANON_KEY, URL_STAGING, KEY_STAGING, URL_PRODUKTION, KEY_PRODUKTION), --maxWorkers=2.
- n°1 (aa) ASM-40 : 1 rouge dat-dateien-perf → rejoué seul VERT (faux de charge). r29a (navigateur) → nav37. À REJOUER sous E66 v3 + env -u complet (LISEZMOI TRANSFERT).
- n°2 (ab) ASM-40 : v10.loi ③c et w2-datenschicht (déclarés au 40). À REJOUER sous E66 v3 + env -u complet.
- n°3 (ac) ASM-40, joué sous OOM : 4 rouges. 2 navigateurs (r29a, planung-lesbar) → nav37. f2-planung-kanaele et f2-unterkunft-16 rejoués seuls VERTS. 0 rouge neuf (accepté CTRL 16:51Z). Bancs P18 du n°3 (fileindex-loeschwege, b2-tour2-appelants, k4-plus-inventar) VERTS seuls.
- n°4 (ad) ASM-40 : EN COURS depuis 17:10Z, 498 fichiers (2 navigateurs écartés : lauf4/chromium-resoudre, lot-c-app-1111/p061-5-kasten-uhrzeit-ganz). Résultats : <scratch>/ferme/res_paquet_ad.log.
- n°5 à n°17 : M3 (ma-a, ma-b, app37), voir travail/M3/fermes/40-18dd8c5534.md. Leurs rouges neufs ont été routés par M4 : e1-maplan et n462 → fermés par moi ; k1676 → VERLAUF, fermé ; sim5-t6u ⑨ → M5.C8 ; setPaket → LM.

## 4. Rouges du 40
Déclarés, ouverts : kontrollen ① (DIAG au gel) · v10.loi ③c (M4 au gel) · w2-datenschicht (à fermer par M4) · sim5-t6u ⑨ (M5.C8, ancre repository.js 2532 → 2599, UK-01 8c110bc72a).
Neufs du 40, bisectés : ma-schreiben-nur-regel ④ → 6dec298e86/433300, ACTE en attente de greffe (§2) · t17-preuve-ein-profils → 6dec298e86, isolation à faire (§2).
FLAKY : lot4-dispo-gruppe-seit (chrono, marge environ 5 %, vert en prod). S'il est rouge à la ferme : 3 rejeux seuls, donner les 3 chronos à CTRL.
« À classer » restants : AUCUN des 8 de l'ancienne passe ciblée (5 verts seuls, 2 bisectés, 1 flaky). Restent à jouer seuls : smart-ziele44/ziele-44-browser, hotfix-ecrans-bureau (navigateurs probables : à passer par le filtre E66 v3 d'abord).
Ne jamais régénérer echtzeitKarte / kontrollen / v10.loi / pins : echtzeitKarte une fois par train, par M4 seul, dernier commit avant le gel.
