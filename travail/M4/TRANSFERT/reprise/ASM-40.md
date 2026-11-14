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

## FINAL 18:25Z — GEL ASM-40 (ordre M4 18:22Z)
### Branches d'origin (toutes alignées sur le local, git status propre, aucune branche locale non poussée)
- m4/train40-cand-v2-1114 @52899929ec ← TÊTE DU 40
- m4/train40-cand-1114 @4d6fb12fe5 (abandonnée, intacte) · main @96c9acc95a (non touché)
### Commits posés depuis la reprise de 17:17Z (sur ea65521fc4)
- 21fd57d120 ACTE 433300 (= cd2bb8cdb9 A.mig) : ma-schreiben-nur-regel 25/25
- 8d89d9d126 P31 (= af93901a4f A11Y) : banc NAVIGATEUR → nav37, non joué sous vitest ; absent de NAVIGATEUR-18dd8c5534.txt (signalé, transmis à A11Y)
- d740a4a03d J5 (= 33d61506ae) : treize-chapitres seul 21/21
- 52899929ec ACTE 433000 (= 9cf87c31a6 A.mig, _welt.js 1 ligne) : t17-preuve-ein-profils seul 7/7, src/__tests__/m2-s-droits/ entier 21/21
Tous : E64 vide, sortantes 0. Dernière RENDU-tête envoyée à CTRL : 8d89d9d126 → À ENVOYER par M6.ASM-40 : d740a4a03d puis 52899929ec (je l'envoie avant de partir).
### Geste en cours / point d'arrêt
Aucun geste à moitié : fermes n°1 et n°2 FINIES, J5 et ACTE 433000 poussés. Aucun vitest en cours.
### Ferme 40 (18dd8c5534) — part ASM-40 FINIE
- n°1 rejoué E66 v3 + env -u des 6 : 496/496 verts (dat-dateien-perf vert).
- n°2 rejoué idem : 497/499. Rouges : v10.loi, w2-datenschicht (déclarés au 40).
- n°3 : 0 rouge neuf (accepté CTRL). n°4 : 487/498. Groupes A (rouges en prod) et B (rouges au gel 39) classés ; groupe C = effet de l'arbre figé (3 fiches FAKTEN venues du gel 39, 88723899cf) : VERT sur la tête du 40 (fehlendeFakten = 0).
- lot4-dispo-gruppe-seit (n°5) : seul, 3/3 VERTS (S-KOMM-31 avant→après : 31.6→9.0, 35.9→13.2, 22.2→8.3 ms). FLAKY sous charge (mesure A.mig).
- Outils et résumés : travail/M4/outils-ASM-40/ (scripts, listes de paquets, filtrées v3, rouges, RESUMES.md ; journaux bruts NON publiés).
### Rouges connus du 40 (sur 52899929ec)
Déclarés ouverts : kontrollen ① (DIAG au gel) · v10.loi ③c (M4 au gel) · w2-datenschicht (à fermer par M4) · sim5-t6u ⑨ (M5.C8, ancre repository.js 2532 → 2599). Plus les rouges historiques lauf4 : leser-anker-poser ⑬, liens ⑦, sceaux-morts ② (aussi rouges en prod), liens ⑧ (rouge au gel 39).
Fermés aujourd'hui : e1-maplan ③, n462 ⑧, k1676 ②, ma-schreiben ④, t17 einfuegen-nur-lesbar.
### Feux reçus non posés
Aucun.
### Messages non traités
Aucun. Dernier CTRL : 18:03Z (ACTE 433000, posé). Dernier M4 : 18:22Z (GEL).
### Règles et attentes à transmettre
- E64 (M4 18:22Z) : m4/t40-a11y-1114 entre UNIQUEMENT par squash (21876073a5 et 785a192d4a portent des lignes interdites).
- 1 vitest à la fois (CTRL). Builds de contrôle : avec les adresses FACTICES du hook (.claude/hooks/session-start.sh), sinon dist/ porte l'adresse réelle.
- echtzeitKarte : une fois par train, par M4 seul, dernier commit avant le gel 40.
- Historique de session : export refusé par la garde de permissions de ma session (attend le propriétaire) ; la substance est ici.
- Attentes : CTRL vérifie d740a4a03d + 52899929ec ; M4/DIAG régénèrent kontrollen / v10.loi au gel ; M5.C8 l'ACTE sim5-t6u.
