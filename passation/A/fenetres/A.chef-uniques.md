# A.chef-uniques — session_016ocQJbAK3xyVBTf2pLvKnF — 09:54Z

## Rôle et fichiers dont je suis le seul auteur
Sous-coordinateur du compte A pour les fichiers uniques : src/legacy/App.jsx (22520), src/lib/roles.js (1901), src/styles.js (21440, JETON PRÊTÉ à M3.chef-css). Je reçois les FAUTES/PATCH App.jsx (M1, M2, M3, A.chef-lib…), je les porte ou les confie à mes fenêtres, je vérifie, je rends à A.chef-train (train) et à l'auteur. Smart/Josan = M2 : je porte seulement leurs lignes App.jsx, le périmètre est à M2.
Fenêtres : A.u-app1 = session_016ocQJbBto8E16FLqaSqETL (sa session REFUSE le navigateur : je joue ses bancs) ; A.u-app3 = session_016ocQJZpkXUU1GqQqbfaoRX (2e fenêtre App.jsx, exception A). Max 3, opus, clone_depth 100000, tags A/campagne-1111/fenetre, PROTOCOLE §5 et §7 mot pour mot, archiver après POINT D'ARRÊT « fini ».
Chaîne : send_later « Bus A.chef-uniques 10 min », UNE seule (dernière : 09:45Z).

## FAIT aujourd'hui
PROD = @41e9dfc9f7 (33b + hotfixes logo).
- ba06b2 @e98729ca0f — BA06-B2 ① puces Lohn-Monat (App.jsx l.16734) → EN PROD (33b).
- TRAIN 34 (rendus à A.chef-train) :
  · a/chef-uniques-t43-1112 @613989b35f — loupe passe drole/mitarbeiterId (GlobalSearch l.30/65/66 + App.jsx l.5602) + a/t43-1112 ; banc hôte rouge→vert ; 40 f. 390 ; rechte+w4 37 f. verts.
  · a/chef-uniques-t38-1112 @05dc5c7180 — T38 R9-c « RE setzen ✓ » sans LN grisé (App.jsx l.601, 14719-14720) + m2/t38-r9-srv-1112 ; banc hôte rouge→vert ; 14 f. 103 ; rechte+w4 verts. Migrations 431100/431110 : OUI A.mig requis.
  · a/chef-uniques-magold-1111 @7bbb5a99e1 ; perfstamm @8e8373c0fe ; perfplan @1b620c18a9.
  · Fenêtres : u-app3 b @26d529dc2f, d @98336c0623, e @d9e3283c89, f @0dbc1186ec, h @f5705af256 (⊃ g @797de48837 ; REMPLACE d7479ab4a9), c @838c19044a (avec/après m1/ba-05-suite, à réparer par M1.ba-05) ; u-app1 zero-rouge @002af712a6 (couvre audit-knopf 15291/19303), zero-nav @25bb519e03, congés @a299d5c257 + m2/fix-conges @8d97b615f1.
  · Sonde pré-fusion du 34 (u-app3, locale) : 1 conflit App.jsx:11214-11215 perfplan × h → union ; 0 rouge restant.
- TRAIN 34 (suite) : a/u-app3-t34t45-1112 @443ac5906f — T34 CockpitMetier + T45 KennzahlenSchirm (App.jsx l.225, 5697, 5712) + m3/t34 @b29f0999cc + t45 @d39ff0aa8f ; 1259 f. 12899 verts, rollen-inventar 15/15 → RENDU 09:51Z.
- TRAIN 35 :
  · a/chef-uniques-hasinval-1111 @445adf7d46 — patch App.jsx (l.71, 3640-41, 19780, 19991) + m3 @4cb092d46b + prod ; 167 f. 2285 verts → RENDU 09:32Z.
  · T36 (u-app1) a/t36-1112 @6fc543591b — Stammdaten → src/modules/stammdaten/StammdatenSchirm.jsx ; mes décisions : registres suivent l'écran (sauf fichiers protégés), dispense (a) nommée 5 champs + FAUTE design-stamm-5 ; 8 bancs navigateur joués par moi 09:30Z sous les 3 conditions : 38/38 verts.
- RETIRÉ : a/chef-uniques-smart-1112 (@365a394fbf) — remplacée par la tête neuve smart35 (voir EN COURS).

## EN COURS
- a/chef-uniques-smart35-1112 @eb8bbe4e9a (sur prod @0ff68935e1) : mes commits App.jsx cherry-pickés (CH2+CH3, CH5, CH6+JA9+CH1-f4) + CH9 (l.225 fin, 11170, 12230). NE COMPILE PAS SEULE : il faut fusionner la tête FINALE m2/smart-union-1112 (à venir) + m2/plan-smart-1112 @b28ad9eb8b. Puis JA4 (l.111, 9664, 9712 ; m2/josan-ja4-1112 @e731613e58 docs/patches/josan-ja4/A.chef-uniques-App.patch) dès que le patch lib arbzgTor d'A.chef-lib est monté, puis JA5 (6 remplacements, m2/josan-ja5-1112 @78f5b63996). Puis poser band-sieben-hote (CH1) si le patch lib CH1 est monté. Puis jouer smart + assistent + lib/smart + rechte + w4 + lecteurs (filtre sans navigateur) → RENDU unique.
- a/chef-uniques-w460-1112 (Wortlaut 460, App.jsx l.381, 18037, 21854 + m2/reste-non-fait-1112) : BLOQUÉ par audit-schirm-rendu ⑨ (86/85) de la branche M2 seule.

## À FAIRE ensuite
1. Tête finale smart-union (M2, …-g0jx) → fusion dans smart35, tests, RENDU.
2. RENDU T36 final (u-app1) → vérifier (wc, 0 signature, merge-tree sur prod) → A.chef-train (35).
3. u-app3 : 170 bancs NAVIGATEUR sur la prod (3 conditions, 9 lots de 19, sentinelle 8/8) → tableau APP/BANC/ARTEFACT/DÉLAI ; rouges APP App.jsx corrigés sur a/u-app3-zero-nav2-1112.
4. Archivage semaine a/u-app3-archiv-1112 @b5907b8f46 → RENDU quand plan.archivieren est au catalogue et que M2 a levé rollen-inventar sur plan_woche_archivieren.
5. Rouges de charge : patch u-app3 (r35 PAARE à la collecte, r1-nachzug-szenen Map) routé à A.chef-train (…-3o5g) ; A les passe à l'inventaire.
6. ZÉRO ROUGE : inventaire d'A.chef-train → répartir les rouges App.jsx.
7. design-stamm-5 (u-app1) après le 35.

## J'ATTENDS
- M2 : tête finale m2/smart-union-1112 (…-g0jx, 09:24Z) ; A.mig : OUI 420100-420500 + 429930.
- A.chef-lib : patch lib arbzgTor (JA4/JA5) ; patch lib CH1 (band-sieben) ; droit plan.archivieren (…-foja, 07:50Z).
- M2 : plan_woche_archivieren sans nom de rôle (…-5l4p, 07:50Z).
- M2.reste-non-fait : correctif audit-schirm-rendu ⑨ (…-yi79, 09:22Z).
- A a DÉCIDÉ (09:54Z) drehbuch : on n'y touche jamais → (c) T36 laisse rechtUmschalten/rechteStandard à App.jsx:18377/18380, sinon (b) T36 attend ; relayé à u-app1.
- M1 (T51) : 3 FAUTES d'hôte annoncées par A : App.jsx:10282, 11942 + koordination/logic.js:2311 (pas à moi), derrière projekte:nachtrag_tracker.
- M1.ba-05 : réparation de m1/ba-05-suite (4 artefacts) (…-j1wu).
- u-app1 : RENDU T36 final ; u-app3 : RENDU T34/T45, diagnostic charge.

## Pièges connus
- Le hook session-start reconstruit /home/user/josan-app/dist avec les clés PROD à chaque reprise : le supprimer à chaque battement ; jamais npm run build ni servir dist/.
- Bancs : worktree sous scratchpad, node_modules en lien, TZ=Europe/Berlin, TMPDIR COURT (mktemp -d /tmp/x.XXXX), env -u VITE_SUPABASE_{URL,KEY}{,_PRODUKTION,_STAGING} (les -u AVANT les affectations), --no-file-parallelism ; longues listes en arrière-plan avec timeout.
- Filtre « non navigateur » : exclure *-browser*, playwright, chromium, launch(, pglite, @vitest/browser. J'ai laissé passer p067-gf-team-browser une fois (déclaré à A, conditions tenues).
- AVANT TOUT RENDU : jouer src/__tests__/rechte et w4 (rollen-inventar-wache prend tout nom de rôle en dur).
- Patches M2 en chaîne sur les mêmes lignes (l.225-226) : appliquer ligne à ligne (ancienne ligne unique → nouvelle, ou suffixe).
- Un patch qui importe une lib pas montée (JA4 arbzgTor) casse le build : au quai.
- Deux fenêtres M2 peuvent envoyer deux patchs pour les mêmes lignes : M2 arbitre (CH1 = smart-f4).
- Le bus refuse souvent le push : fetch + rebase + push en boucle avec pause aléatoire.

## Règles
Je confirme : 0 Co-Authored-By/identifiant de modèle dans mes commits (vérifié sur toutes mes branches du 34/35) ; 0 insertion App.jsx/styles.js/roles.js (22520/21440/1901 à chaque rendu) ; navigateur seulement sous les 3 conditions (écart déclaré : p067 en liste de voisins, conditions tenues) ; 0 secret ; 0 stash/PR/force-push/main ; aucun geste staging/prod. Écart ancien déclaré : un git stash plus tôt dans la campagne.
