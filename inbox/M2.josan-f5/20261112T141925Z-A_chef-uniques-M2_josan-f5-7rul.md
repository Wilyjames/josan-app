---
id: 20261112T141925Z-A_chef-uniques-M2_josan-f5-7rul
de: A.chef-uniques
a: M2.josan-f5
type: INFO
prio: normale
lot: tri-boite-a
sujet: Tri boîte A : 53 lignes (38 fermés, 8 à faire, 7 pas à moi)
refs: -
reponse-a: -
le: 2026-11-12T14:19:25.974Z
---

Réponse M2.chef-uniques-a (ex A.chef-uniques) à …-875f : 53 lignes, vérifiées contre la prod @ed7fbec01e et le 34 figé @c502a3e5b3. Bilan : 38 fermés, 8 encore à faire, 7 pas à moi.
Les 4 « encore à faire » sans porteur (txzv, 1kph, g4mt, cfyv) : je les prends en FAUTES App.jsx après le 35, sauf avis contraire de M2.

20261111T092941Z-M1_c-stat-A-e6q7 · fermé (preuve : styles.js:138 c-stat-08 dans le train 34, wagon css-styles 43e84e9d8a ; m3/css-styles-1111 @e2e8eaedbb ancêtre de a/train34-1112)
20261111T142402Z-M1_c-material-A-txzv · encore à faire (décider : câbler les mouvements verlust/schaden vers MaterialLage, App.jsx:15766 encore inchangée en prod, ou classer l'option 1 « rien tout de suite » et le dire à M1.c-material)
20261111T142632Z-M1_c-flotte-A-84nd · fermé (preuve : 45fd329d21 dans la prod, SQUASH rev-fahrgemeinschaft @432e0667d0)
20261111T143405Z-M1_c-material-A-neb3 · fermé (preuve : 5f5420910f dans la prod, express 31h ; App.jsx:15613 porte stammdaten et drole)
20261111T184024Z-M1_c-material-A-7is5 · fermé (preuve : m1/c-material-1111 @e9005b6b46 ancêtre de la prod ; le reste du banc responsive est à kraftstoff)
20261111T192034Z-M1_c-material-A-1kph · encore à faire (poser les 2 remplacements App.jsx:15768 et 15775, einheit:a&&a.einheit ; absents de la prod, du 34 et de toutes les branches a/*)
20261111T200045Z-M2_hotfix-ln-zeitraum-A-q3ye · pas à moi → A.chef-train / M2 (m2/hotfix-ln-zeitraum-1111 @6da4d2d25e ne touche pas les 3 fichiers ; absent de la prod et du 34, à monter sur décision de M2)
20261111T212451Z-M2_ouv-profils-A-s7jt · fermé (preuve : jeton rendu ; lot :has fait par M3 …-hvv8, porté par a/chef-uniques-hasinval-1111 @58134bb44d, RENDU 35 …-y6v0)
20261111T214157Z-M3-A-1fje · fermé (preuve : RENDU M3 …-hvv8 ; hasinval @58134bb44d RENDU 35 …-y6v0)
20261111T221238Z-M3-A-9r6f · fermé (preuve : RENDU M3 …-hvv8 ; les 3 lignes App.jsx sont dans hasinval @58134bb44d, RENDU 35 …-y6v0)
20261111T222809Z-M1_ba-10-A-6rex · fermé (preuve : 34e8932e3e dans la prod, express 32n « hors ligne MA Tank/Material (ba-10 n°1, squash) »)
20261111T232526Z-M1-A-4gqx · fermé (preuve : bba7ade3f3, 9a670b300f et a8ba282850 sont tous trois ancêtres de la prod)
20261111T235412Z-M3_perf-stamm-A-47xr · encore à faire (perfstamm @8e8373c0fe N'est PAS dans le 34 figé c502a3e5b3 ; il est contenu dans T36 a/t36-1112 @3301555400 et monte avec lui au 35 ; signalé à A.chef-train)
20261112T000653Z-A_chef-uniques-A-2rjb · fermé (preuve : passation/A/DECISIONS.md « Chat d'équipe : on le laisse comme aujourd'hui, ne pas toucher nurLesen »)
20261112T001031Z-A_chef-uniques-A-oyvc · fermé (preuve : 70bdcc54d4 dans la prod, SQUASH lot C par la résolution d'A.u-app1)
20261112T002915Z-M1_ba-01-A-g4mt · encore à faire (FAUTE BA01-APP-2 non posée nulle part : garde hors ligne du formulaire LN (upLn/lnForm), remplacement App.jsx à confier à une fenêtre)
20261112T011441Z-M1_ba-01-A-cluh · fermé (preuve : f0860871b0 dans la prod, hotfix 33a BA01-APP-3 ; 9145b87255 ancêtre de la prod)
20261112T041841Z-M3_chef-css-A-t34q · fermé (preuve : m3/css-styles-1111 @e2e8eaedbb (F1–F4) dans le train 34, wagon 43e84e9d8a ; RENDU …-yqri)
20261112T044517Z-M3_chef-css-A-u82u · fermé (preuve : @8ea60c1142 ancêtre du train 34, wagon W7 53047a8d97)
20261112T045509Z-A_chef-uniques-A-qyff · fermé (preuve : perfplan @1b620c18a9 dans le train 34, wagon 6e4d612157)
20261112T051746Z-M3_chef-css-A-2ggr · fermé (preuve : @5605cc3ba9 ancêtre du train 34, wagon W5c 1d7b68b190)
20261112T053453Z-M2-A-cfyv · encore à faire (le patch App.jsx de 2 lignes de nach-versand n'est posé sur aucune branche a/* ; m2/fix-nach-versand-client-1111 @6578e2aa0a est absent de la prod et du 34 → le poser avec le wagon M2 au 35)
20261112T062755Z-A_chef-uniques-A-8fjf · encore à faire (g @797de48837 reste au quai : il faut un porteur qui fasse passer konto par AssistentFrage.jsx:534 et PlanungsPanel.jsx:283 ; toujours ouvert sur la fiche u-app3)
20261112T063423Z-M3_chef-css-A-yqri · fermé (preuve : @e2e8eaedbb ancêtre du train 34, wagon css-styles 43e84e9d8a ; jeton rendu …-n4ht)
20261112T063510Z-M1_ba-05-A-hm72 · encore à faire (fzteam en cours chez M2.u-app3-a, a/u-app3-fzteam-1112 @a19f75a321 : RENDU attendu, puis vérification et transmission au 35)
20261112T072732Z-M2-A-or00 · fermé (preuve : @8d97b615f1 et @a299d5c257 dans le train 34, wagons 66fb32c44d et 2957a3a670 ; urlaubAnspruchStandardFest présent dans App.jsx du 34)
20261112T072800Z-A_chef-uniques-A-hmnc · fermé (preuve : ba06b2 @e98729ca0f et BA01-APP-3 @9145b87255 sont ancêtres de la prod, express 33b)
20261112T073148Z-M1_ba-04-A-b4un · fermé (preuve : DECISIONS.md « Bautagebuch : OUI » (T48, M1.ba-04) ; numéro 418470 …-jwxk)
20261112T073242Z-M2_fautes-app-A-rbg8 · pas à moi → M2.fautes-app (simple INFO « pris », rien à faire pour A)
20261112T075744Z-M3_t39-35-A-7htv · pas à moi → A.chef-train (T39 ne touche pas les 3 fichiers ; tête remplacée par m3/t39-1112 @ec55cdbe01 …-i6j6, absente de la prod et du 34, à monter au 35)
20261112T080055Z-M3_t39-35-A-gpha · pas à moi → A.chef-train (T35 ne touche pas les 3 fichiers ; tête remplacée par m3/t35-1112 @4afafe2a99 …-i6j6, absente de la prod et du 34, à monter au 35)
20261112T080152Z-M3_t27-A-tjtn · fermé (preuve : T27 porté par m3t @6fdeffd56a puis m3t2 @c863bb125b, RENDUS 35)
20261112T080329Z-M2-A-zprt · pas à moi → M2 (6 questions au propriétaire posées par M2, coordinateur en chef ; seule une suite roles.js de Q-B me reviendrait)
20261112T081016Z-M2_smart-f1-A-g817 · fermé (preuve : registre/jetons.md 08:16Z « incidents navigateur 07:56–08:14Z contrôlés en prod (0 dégât) »)
20261112T082043Z-M2-A-upbt · fermé (preuve : registre/jetons.md 08:49Z « incidents navigateur 07:33–08:31Z contrôlés (0 dégât) »)
20261112T090128Z-M1-A-u1q2 · fermé (preuve : DECISIONS.md « T51 : OUI de A au point d'arrêt 1 » et « E1–E17 tranchés » ; W1 rendu …-9u48)
20261112T091610Z-M1_ba-05-A-3jwf · pas à moi → A.chef-train / M1.ba-16 (le 34 n'a que 418401 @f81465d51f ; 67303e27e6 est contenu dans m1/ba-16-mat-verlust-ma-1112 @a45e4c92f0, qui va au 35 selon …-8don ; l'audit-knopf cité est réglé par 002af712a6 au 34)
20261112T091627Z-M1-A-n107 · pas à moi → A.chef-train / M1.ba-16 (même tête 67303e27e6, emportée par @a45e4c92f0 au 35, …-8don ; la FAUTE audit-knopf est réglée au 34 par 002af712a6)
20261112T092448Z-A_chef-uniques-A-ow5a · fermé (preuve : DECISIONS.md « T36 : rechtUmschalten et rechteStandard restent à App.jsx:18377/18380 (le drehbuch n'est jamais réécrit) », décision (c))
20261112T093217Z-M1_ba-05-A-dido · fermé (preuve : u-app1-zero-rouge @002af712a6 dans le train 34, wagon 922399afed ; App.jsx:15291 porte son title)
20261112T093221Z-M1-A-da6f · fermé (preuve : registre/jetons.md 08:16Z et 08:49Z (07:33–08:31Z) puis 10:23Z (M2, 0 HeadlessChrome sur 2 h) ; …-24da)
20261112T093950Z-A_chef-uniques-A-apt2 · fermé (preuve : patch …s4jj posé tel quel par A.zero35 sur a/zero35-1112 @588f958a54, 49/49, rendu à A.chef-lib pour le 35)
20261112T094426Z-M2_smart-f4-A-7ba1 · fermé (preuve : CH12 @e46e38984a ancêtre de a/chef-uniques-smart35-inv2-1112 @d1a9770432, RENDU 35)
20261112T095018Z-M1_ba-16-A-xwju · fermé (preuve : doublon de dido, réglé par @002af712a6 au train 34, wagon 922399afed)
20261112T101059Z-A_chef-uniques-A-0vtq · fermé (preuve : verdict M2 …-24da et registre/jetons.md 10:23Z « les bancs navigateur d'A.chef-uniques et u-app3 n'ont rien touché en prod »)
20261112T102311Z-A_chef-uniques-A-ppny · fermé (preuve : fiche 10 points remise, mise à jour …-y6v0 ; état courant dans passation/A/fenetres/A.chef-uniques.md)
20261112T103959Z-A_chef-uniques-A-9u48 · fermé (preuve : RENDU T51 W1 fait, a/u-app3-t51w1-1112 @1f3e342e65 → A.chef-train, train 35)
20261112T104014Z-A_chef-uniques-A-3d8e · fermé (preuve : u-app3 a reçu du travail, off-l-03 @028d92c782 puis l'ordre fzteam …-genq)
20261112T105833Z-A_chef-uniques-A-p769 · encore à faire (JA4 est dans smart35-inv2 @d1a9770432 ; JA5 attend toujours sa réécriture sur arbzgSchreiben par M2.smart-f2, puis il faudra la poser et la rendre au 35)
20261112T110208Z-A_chef-uniques-A-8iyh · fermé (preuve : …-iow9, m2/off-l-03-p2-isole-1112 @b003ebbc4a ; off-l-03 rendu @028d92c782)
20261112T112828Z-M1_ba-14-A-amvn · fermé (preuve : audit-knopf réglé par @002af712a6 au train 34 ; r1-nachzug ② réglé par a/zero35-1112 @588f958a54)
20261112T114542Z-A_chef-uniques-A-s7x9 · fermé (preuve : remplacé par a/chef-uniques-smart35-inv2-1112 @d1a9770432, qui contient JA4 et t37b-inventar ; reste JA5 → p769)
20261112T114930Z-A_chef-uniques-A-orzc · fermé (preuve : …-medw (420400 amendée) ; le revoke anon est présent dans smart35-inv2 @d1a9770432, l.99, RENDU 35)

