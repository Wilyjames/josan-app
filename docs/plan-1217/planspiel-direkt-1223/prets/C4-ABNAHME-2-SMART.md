# C4-ABNAHME-2 · titre de l'Abweichung : BON sur c4/h98-abweichung-1223 @ fb10d1a6759

23.12., 19:55–20:20, bank monté, 360, les trois clés allumées, quinze profils, cartes dépliées. Lage, « Mein digitaler Zwilling », Abweichungen, Aufgaben et Josan.

| Profils | Registre | Titre |
|---|---|---|
| Lohn, Statistiker, Fahrgemeinschaft, LN-Management, Kraftstoff, Material, Unterkunft, Projektmanager, Verwaltung, Fuhrpark | vide | **nulle part** ; le cas reste compté : « Eine Abweichung ist noch nicht bewertet », « Den Inhalt kennt das Qualitätsmanagement » |
| QM, Geschäftsführung, Administrator, Teamleiter, Einsatzleiter | 1 cas | **visible**, comme il faut |

- Ni lieu, ni personne, ni cause dans la carte dépliée (lu en entier chez Material et Statistiker).
- **Page de la ville** (Leitwerk, 1440) : chez Statistiker, Lohn et Material, le titre n'est ni affiché ni dans les données envoyées à la page ; chez le QM, il y est.
- **Clés éteintes** (Statistiker et Lohn) : le titre a disparu aussi, y compris en bas de l'écran Abweichungen, où la production le montrait encore. La correction n'a pas de clé : elle vaut pour tous dès la pose.
- Petit reste, non bloquant : ces dix profils ont un bouton « Bewerten » qui mène à un registre vide (S5). Clés éteintes, Josan leur dit « Keine Abweichung ist offen » alors que la Lage en compte une (S1, comme en production).
- Seul le titre a été rejoué ici ; les autres points restent ceux de b718e821fd3.

---

# C4-ABNAHME-2 · h98 ddf6e4d22f1 : écrans clés éteintes, puis sombre (23.12., 19:36)

Le code de l'app (`src`) est le même que sur b718e821fd3 ; seule la page de la ville change, et elle n'est pas dans cet essai.

**Clés éteintes, h96m contre h98, 360, huit profils, 30 écrans** (Lage, Assistent, Mein Zwilling, Aufgaben ; Heute et Plan du Mitarbeiter). Aucun écran vide, rien qui bloque. 28 écrans ont un texte différent :
| Ce qui change | Lecture |
|---|---|
| « LN fehlt » : 16 → 6 | voulu : les Schichten à venir ne comptent plus |
| Malade : « 12 frei » → « 11 frei », motif « ABWESEND » | voulu |
| Quellen « 2 nicht gelesen » → « 0 nicht gelesen, 2 zu prüfen (Wochenplan, Abwesenheiten : Widerspruch) » (Geschäftsführung, Einsatzleiter, Verwaltung ; reste 1 non lue chez Lohn et QM) | mieux |
| « Stunden im Spiel: nicht gemessen » retiré ; « Planspiel » devient « Leitwerk » | voulu, à ce qu'il semble |
| **Lage du LN-Management : « Bei dir » 16 → 88 ; du QM : 43 → 113 offene Punkte** | **à savoir** : environ 80 vieux points de plus, très probablement les « Rechnung fehlt » depuis septembre, que l'Einsatzleitung comptait déjà en production. En ligne, ces deux profils peuvent voir leur nombre bondir. Même famille que 101 → 171 chez la Geschäftsführung. c4/h98-pflichten-1223 @ b7f3e594e96 y travaille |

**Sombre, clés allumées, Geschäftsführung, sept écrans, 360 et 1440** : aucun débordement, aucun texte sur dégradé non mesuré ; restent les 24 initiales blanches sur or (CSS-BUERO) et une ligne « JOSAN » que l'outil trouve illisible mais qui ne se voit pas sur l'image de la Lage à 360. Image relue : la Lage à 360 est nette. À 1440, 74 petites cibles (< 32 px) dans le Plan et 33 dans le Prüfassistent, comme avant.

**Attendu** : S5 sur c4/h98-abweichung-1223 (pas encore poussé à 19:36), à rejouer sur les quinze profils.
**Non fait** : sombre pour « Mein digitaler Zwilling » ; sombre clés éteintes ; sept profils de bureau clés éteintes.

---

# C4-ABNAHME-2 · tour court sur h98 b718e821fd3 (23.12., 19:00–19:20)

**Rien de nouveau ne bloque.** Reste le point de droit du verdict juste en dessous (titre d'une Abweichung).

- **Clés allumées, 44 questions, Geschäftsführung** : 40 bonnes (deux relues à la main), les 4 écarts Josan / ville déjà connus.
- **Dix phrases, avec écriture** : trois Tausch, deux Fahrzeuge, Ist-Zeiten et Aufgabe exécutés puis annulés ; « Fülle » ouvre le plan ; les deux questions n'écrivent rien. Mieux qu'avant : les personnes sans compte sont maintenant dites avant le oui.
- **Clés éteintes, contre h96m** : 41 réponses sur 44 identiques.
  - Deux changent en bien : « Welche LN fehlen » et « Welche LN sind abgelehnt » disent 3 LN fehlen au lieu de 4. Le LN de Probeheim du 21.12. est bien là et geprüft dans la base ; la production le disait à tort manquant.
  - La troisième, « Welche Entscheidungen warten auf die Geschäftsführung? », dit 101 en production et 171 ici en longue série, avec douze « Rechnung fehlt » en tête, devant TÜV et Nachweise. Au début d'une session, les deux versions disent pareil : 3, puis 7 après le plan (puis 9 en production, 7 ici, après les LN). Le nombre dépend donc de ce qui est déjà chargé, **déjà en production** ; pourquoi 171 et non 101, je ne l'ai pas établi. À suivre : S1.
- **Non fait** : écrans clés éteintes, sombre sur cette tête, Mitarbeiter et Prüfassistent sur cette tête.

Outils ajoutés : `mein-zwilling-profile.mjs`, `abweichung-titel.mjs` (branche c4/smart-josan-abnahme-1223).

---

# C4-ABNAHME-2 · verdict pour la production (23.12., 18:22–19:10)

Clés allumées : `zwilling:nach_planspiel_1223`, `josan:zwilling_eins_1223`, `zwilling:entscheidungen_einsatzleitung_1223`. Bank monté, données inventées.

| Point | Tête | Verdict |
|---|---|---|
| Nombres stables sans rien ouvrir | c4/app-gesamt-1223 @ 66975ecc891 (100 s) et reprise/c2-h98-1223 @ b718e821fd3 (60 s) | **BON** : Einsatzleiter 28, Lohn 11 |
| 325 BÜP, Joris absent | 66975ecc891, 360 et 1440 (seule la clé Josan allumée) | **BON** : Kira, Lasse, Mila, Oda, des deux côtés. Pas rejoué sur b718e821fd3 |
| « Mein digitaler Zwilling », quinze profils, 360 | b718e821fd3 | **Usage BON, un défaut de droit** (ci-dessous) |

**Quinze profils** : page ouverte en 2,3 à 4,8 s, aucun débordement, aucun « KRANK », aucun montant en € ; nombre égal à 12 s d'écart chez les douze où il est écrit (Statistiker, Unterkunft et Fahrgemeinschaft n'en ont pas) ; le premier bouton de chacun ouvre un écran. La ville se charge chez la Geschäftsführung. Le total dépend des écrans déjà ouverts dans la même base (Fuhrpark 88, puis 14 dans une base neuve) : 74 cas arrivent, à ce qu'il semble, quand d'autres profils ont travaillé.

**Le défaut** : Lohn, Statistiker et Fahrgemeinschaft lisent le titre d'une Abweichung que leur registre cache, dans la Lage et dans « Mein digitaler Zwilling ». Décision de COORD4 : le nombre oui, le titre non. En production h96m (4fab08e5d84), ils voient déjà ce titre en bas de l'écran Abweichungen, pas dans ces deux écrans. Chez eux, « Bewerten » ouvre un registre vide. Les autres profils n'ont pas été contrôlés là-dessus.

**Non fait** : le tour court (44 questions, gestes, clés éteintes) sur 66975ecc891 et b718e821fd3 ; 768 et sombre pour « Mein digitaler Zwilling » ; les boutons après le premier.

---

# C4-ABNAHME-2 · Abweichung chez le Lohn : réparé (essai local, 17:42)

gesamt @ 2a344601f4a + Z0 @ b814d35e9b1 + S1 @ 69becb7c880, fusion sans conflit, clés allumées, 360.
- Tant que le QM n'a pas ouvert l'app : la Lage du Lohn et Josan ne disent rien de la maison, donc pas de contradiction.
- Après 85 secondes chez le QM : la Lage du Lohn dit « Eine Abweichung ist noch nicht bewertet », Josan « Im ganzen Haus 1 Abweichung ist noch nicht bewertet. Dich betrifft davon keine. » **Les deux s'accordent.** Pareil chez le Statistiker.
- Le défaut de MA-2 sur le Statistiker est donc vu : sa Lage montre bien cette ligne, sans titre ni contenu. A-t-il le droit de voir ce nombre ? Décision de COORD4.
- Non rejoué sur cet essai : les deux points bloquants ; je le fais sur le sha poussé.

---

# C4-ABNAHME-2 · les sept autres profils de bureau (MA-2), revus sur l'essai local

MA-2 les a joués sur eec79b33092 (360 et 1440, clés allumées) : `prets/MA-2-JOSAN-SIEBEN-PROFILE.md`. Bonnes : Administrator 38, Kraftstoff 20, Material 16, Projektmanager 15, Statistiker 15, Unterkunft 19, Fahrgemeinschaft 20 ; le reste surtout hors de leur droit. Aucune réponse vide. Ces chiffres sont ceux de MA-2.

Ses quatre défauts, rejoués par moi sur l'essai local (gesamt 195f59fcfc4 + Z0 29e9e8e05e4 + S1 fd8f613109a), Statistiker, Material et Kraftstoff, 360 :
| Défaut | Aujourd'hui | Pour |
|---|---|---|
| Piet Entwurf absent mais « frei » | **réparé** : 11 frei, il est sous « Abwesende » | |
| Joris absent : 15 ou 82,5 Std. | **reste**. 82,5 dit sa période (« der nächsten vier Wochen »), 15 aussi (« bis Sonntag »). Mais 82,5 compte aussi la Schicht de ce mercredi, finie à l'heure de la question | S2 |
| « Aufgaben überfällig » refusé | **reste** chez les trois | S1 |
| La Lage du Statistiker montre une Abweichung que son registre cache | **pas revu par moi** : aucune ligne « Abweichung » dans sa Lage au moment de la lecture. Josan lui répond « keine Abweichung offen » | S5, droits |

Aucun ne bloque la mise en ligne, sauf si COORD4 juge que la Lage du Statistiker dépasse son droit.

---

# C4-ABNAHME-2 · ouvrir un cas dans la ville, et S5 lots 9 à 11 (23.12., 17:18–17:35)

**Ouvrir un cas depuis Josan : BON.** Geschäftsführung, 360, essai local (gesamt 195f59fcfc4 + Z0 29e9e8e05e4 + S1 fd8f613109a) :
| Question | Bouton | Ce qui s'ouvre |
|---|---|---|
| Was brennt heute? | premier cas de trois (les deux autres non cliqués) | la ville sur ce cas, 4,2 s |
| Wer kann einspringen? | le cas | la ville sur ce cas, 2,0 s |
| Wenn Joris Fernbach ausfällt | « Joris Fernbach fällt aus » | la simulation, avec lui comme absent, « Probe, nichts wird geändert », 1,6 s |

Le retour ramène chaque fois chez Josan.

**S5, `c4/smart-josan-lage-1223` @ 9758b781efa, essayé seul** (clés Josan/Zwilling allumées ; Einsatzleiter, 360, processeur ×4, 60 ms par demande, deux séries de 3) :
| | Clé `josan:oeffnung_buendel_1223` éteinte | Allumée |
|---|---|---|
| Première chose de la liste (médianes) | 4,0 s · 3,5 s | **2,9 s · 2,8 s** |
| Demandes au serveur | 54 | **31** |

- Le gain annoncé se confirme (environ 1 s, 23 demandes de moins). Mes temps sont plus longs que ceux de S5 : autre machine, seul l'écart compte. Les 2 secondes ne sont pas tenues, S5 l'écrit aussi.
- Le nombre **oscille encore sur cette branche seule** (Einsatzleiter 29 ⇄ 24, Lohn « keine » ⇄ « 1 ») : elle ne contient pas Z0 29e9e8e05e4. Ne pas la mettre en ligne sans lui.
- **Fusion** : conflits avec c4/app-gesamt-1223 @ 2a344601f4a dans `direkt/arbeiter/motor.worker.js`, `tagesbericht/__tests__/_patchStand.js`, `leitstand/fichenIndex.json` et `messung/schalterManifest.json`.
- Non fait : la série écran après écran sur S5 (coupée à 290 s, sans résultat), la direction, S5 réuni avec Z0 et S1.

---

# C4-ABNAHME-2 · deuxième essai local (23.12., 17:10–17:17)

Essai local, jamais poussé : gesamt @ 195f59fcfc4 + Z0 @ 29e9e8e05e4 + S1 @ fd8f613109a. **Les deux fusions passent maintenant sans conflit** (celui de `antwort.js` décrit plus bas est réglé par S1). La réception attend toujours le sha poussé qui les contient.

| Point, clés allumées | Résultat |
|---|---|
| Nombres (75 s) | **vert** : Einsatzleiter 28 (7 von dir, 12 dringend), Lohn 11, sans bouger |
| Joris absent, 325 BÜP | **vert** : Josan nomme Kira, Lasse, Mila, Oda, « kein Nachweis erfasst … bitte bestätigen » ; le Planungsassistent n'a pas été rejoué sur cet essai |
| Stunden in Gefahr | **vert** : 157,5 Std. jusqu'au dimanche, le lundi dit à part (1 Schicht, 22,5 Std.) ; 112,5 a disparu de la réponse sur Joris |
| Lohn, « Welche Abweichungen sind offen? » | **pas vu réparé** : toujours « Für dich sichtbar: Es ist keine Abweichung offen. », alors que sa Lage dit « Eine Abweichung ist noch nicht bewertet ». La phrase « Im ganzen Haus: … » est dans le code ; elle a besoin de `welt.file`, que le test fournit lui-même. Cause dans l'app montée non établie |

---

# C4-ABNAHME-2 · commande 2 (Smart + Josan-Assistent) sur l'app réunie eec79b33092

**VERDICT.** Clés Josan/Zwilling éteintes : rien ne bloque côté Josan (écrans non comparés, voir « Non fait »). Clés `josan:zwilling_eins_1223` et `zwilling:nach_planspiel_1223` allumées : **PAS BON sur eec79b33092**, deux points rouges. Les deux sont réparés dans mon essai local, il manque leur fusion.

`c4/app-gesamt-1223` @ **eec79b33092**, production h96m @ 4fab08e5d84, 23.12. entre 16:25 et 16:50, bank monté, données inventées.
**Essai local, jamais poussé** : gesamt @ 8c676cc8c4b + Z0 @ 7eff5570717 + S1 @ 71a883d66b4 (+ S2, déjà dedans). Il montre ce que donnera la fusion ; il ne vaut pas réception. La réception se fait sur le sha poussé.

## Les deux points rouges
| Point | eec79b33092 | Essai local |
|---|---|---|
| Nombres qui changent (75 s, sans rien ouvrir) | ROUGE : Einsatzleiter 28 ⇄ 23, « von dir » 7 ⇄ 2 ; Lohn « keine » ⇄ « 1 » | **stable** : Einsatzleiter 28 (7, 12 dringend) ; Lohn 11, « Keine von dir » |
| 325 BÜP, Joris absent | ROUGE : Josan Ida et Sverre, Planungsassistent Kira, Lasse, Mila, Oda | **mêmes quatre noms, même ordre, même raison**, 1440 vu par moi ; ni « zulässig » ni « gerettet » dans cette réponse |

**Pour la fusion** : Z0 et S2 sont compatibles, mais S1 @ 71a883d66b4 entre en **conflit avec S2 dans `src/modules/planspielFassung/josan/antwort.js`, fonction `wenn`, deux endroits**. Dans mon essai : garder le bloc `plan` de S2 et `LISTE_UNGELESEN`, prendre `vorher`/`rest` de S1 à la place de `vorbei`/`bleibt`.
`c4/app-gesamt-1223` @ 897d6e0751c contient déjà S2 et « Malade », pas encore Z0 7eff5570717 ni S1 71a883d66b4.

## Vu et bon sur eec79b33092
- Clés éteintes contre h96m : 43 réponses sur 44 identiques. La 44e (« Entscheidungen Geschäftsführung ») donne 101 puis 99 dans la longue série ; reposée seule, deux fois de chaque côté (côté neuf : essai local), son début est le même (3 offene Punkte ; seul le début comparé).
- 44 questions, clés allumées : 40 bonnes (deux relues à la main : mon outil les lisait mal), 4 écarts Josan / ville.
- Gestes : 10 phrases jouées. Trois Tausch, deux Fahrzeuge (dont une en Werkstatt, avertie avant le oui), Ist-Zeiten et Aufgabe : écrits puis annulés. « Fülle » ouvre l'aperçu du plan.
- Sombre, 360 et 1440, sept écrans : aucun débordement, aucun texte sur dégradé non mesuré. Restent les initiales blanches sur or (CSS-BUERO) ; « JOSAN » blanc sur blanc est signalé par l'outil, non confirmé sur l'image de la réponse à 360.
- Prüfassistent : 24 Schichten, aucun montant d'une personne. Mitarbeiter, 06:30 : 11 réponses sur 11, rien écrit.

## Le reste, liste courte (ne bloque pas)
| Point | Pour |
|---|---|
| QM lit « wartet nichts auf die Geschäftsführung » alors que la Geschäftsführung en a 3 ; encore là dans l'essai | S2 |
| « Was brennt heute? » écrit encore « Nachweis fehlt: für 200 **zulässig** … kein Nachweis erfasst » ; règle COORD4 : jamais « zulässig » | S2 / COORD2 (Wege de la ville) |
| Lohn : la Lage dit « Eine Abweichung ist noch nicht bewertet », Josan « keine Abweichung offen » (il ajoute « nur, die dich betreffen ») ; encore là dans l'essai | S1 |
| Stunden in Gefahr : l'essai dit 157,5 Std., « ab jetzt bis Sonntag », la somme est juste. La maison Wochenplan de la ville dit 112,5 (elle ne compte pas les cas) ; tuile de la ville non vue | S1 |
| Geschäftsführung lit « ABWESEND » au lieu du motif ; prudent, mais pas la règle dite | S1 / COORD4 |
| abwesend 3/2, unbestätigt 4/1, Mindestbestand 3/2 : Josan et la ville comptent autrement, sans le dire | S1 / COORD2 |
| Ist-Zeiten : « ohne Konto, nicht erreicht » (8 sur 9) n'est dit qu'après le oui | S2 |
| Tausch : pendant le contrôle, la carte affiche « SO NICHT MÖGLICH » quelques secondes, puis « WARTET AUF DEIN JA » | S2 |
| « Was blockiert uns? » n'est pas compris, Josan propose deux autres questions | S1 |

Réparé dans l'essai : une personne malade n'est plus « frei » (11, vu chez Fuhrpark, QM, Lohn, Geschäftsführung).

## Non fait
- Écrans, clés éteintes, contre h96m : non comparés (toute l'app a changé, la comparaison mot à mot ne dirait rien de Josan).
- Ouvrir un cas dans la ville depuis Josan ; S5 lot 10 ; 325 BÜP à 768 et en sombre ; gestes sur l'essai local ; les sept autres profils de bureau (MA-2).

---

# C4-ABNAHME-2 · les nombres qui changent (Z0, socle 17), tête 025ef9ef281

**VERDICT : beaucoup mieux, pas encore BON.** Joué sur 47983da278f (branche de Z0), puis sur la tête réunie `c4/zwilling-smart-tete-1223` @ **025ef9ef281**. Outils : `c4/smart-josan-abnahme-1223` @ d0083966ce1 (`zahl-stabil.mjs` : après chaque écran ouvert ; `zahl-frueh.mjs` : la même question dès la première seconde, pendant 75 s).

## Réparé
- Geschäftsführung : **99 dès le début**, plus 3 puis 103. Après l'écran Plan, 103 : Z0 l'explique par 4 faits « Ausfall » écrits par l'Abgleich des absences ; le compte colle (« von dir » 2 → 6).
- « Was brennt heute? » : 8 bloqués sur 19, stable aussi après Lohn (automatisch). La phrase dit maintenant « Offene Fälle im ganzen Betrieb ».
- Dans les premières secondes, Josan dit « Bisher in deiner Lage … Noch nicht alles gelesen » (vu une fois, Geschäftsführung, 47983da278f).

## Rouge, nouveau : le nombre va et vient (Z0 / S5)
Même question posée sans rien ouvrir d'autre, tête 025ef9ef281 :
| Profil | Ce que Josan répond |
|---|---|
| Einsatzleiter | **29** (7 von dir, 13 dringend) → **24** (2 von dir, 9 dringend) → 29 → 24 → 29, en 90 secondes |
| Lohn | « Keine von dir » → « 1 von dir » → « Keine von dir », trois fois |

**Ce qui se passe** : pendant une nouvelle lecture, Josan répond avec une liste incomplète. Tout en bas il l'écrit (« Nicht gelesen: Laufende Abläufe, Aufgaben, Berechnete Fälle der Woche. Weitere Fälle werden geladen. »), mais le grand nombre en haut est donné comme sûr, sans « Bisher ». Il manque alors les choses les plus pressées : « Bus 5 Panne », « eine 200 HELFER fällt aus ».
L'écran Lage, lui, est resté à 29 pendant 110 secondes : le défaut est chez Josan, pas dans la Lage.
Attendu : garder la dernière liste complète pendant la nouvelle lecture ; sinon, « Bisher » en haut dès qu'une source manque.
Aussi : la toute première réponse à « Was brennt heute? » donne la Lage (99) au lieu des cas (19), vue une fois au début d'une session.

## Le reste sur 025ef9ef281
| Point | Résultat |
|---|---|
| Clés éteintes, contre la production h96i @ 7bed6130f5b | **BON** : 44 réponses sur 44 identiques, jouées à la suite |
| 44 questions, Geschäftsführung | 40 bonnes ou répondues (« Was brennt » relue à la main : bonne, mon outil butait sur « nicht gelesen »), 4 écarts Josan / ville |
| « Stunden in Gefahr » **diese Woche** | Bien plus riche (lieu, cause, heures de chaque Schicht ; la somme est juste). Mais Josan compte **180 Std. jusqu'au lundi 28.12.**, alors que la question dit « diese Woche » ; sans le lundi : 157,5. Mon calcul sur les données de la ville, d'ici à dimanche : 112,5, et la réponse sur Joris dit aussi 112,5. **Trois nombres.** (S1 / S7) |
| 325 BÜP | pas réparé ici : Josan Ida et Sverre ; Planungsassistent Kira, Lasse, Mila, Oda ; « für 325 zulässig » encore écrit (S2) |
| Malade compté « frei », règle « KRANK » | pas réparé ici (S1) |
| QM : « wartet nichts auf die Geschäftsführung » | encore là (S1) |
| Lohn | la Lage montre « Eine Abweichung ist noch nicht bewertet » (vu sur 47983da278f), et Josan dit « Für dich sichtbar: Es ist keine Abweichung offen » : un seul des deux est juste (S5 / S1) |

---

# C4-ABNAHME-2 · réception de l'ordre 2 : tête réunie be920bc6da0

**VERDICT : pas encore BON ; il ne reste que deux points, déjà en correction** : les nombres qui changent (S5) et les noms du 325 BÜP (S2), non rejoués ici. **Tout le reste joué ici est BON**, sauf les petits défauts plus bas. Tête : `c4/zwilling-smart-tete-1223` @ **be920bc6da0** (A6, S1, S2 lot 13 dedans). Outils et chiffres : `c4/smart-josan-abnahme-1223` @ 7c310af65d3.

| Essai | Résultat |
|---|---|
| Prüfassistent dans la tête réunie | **BON** : 24 Bestätigungen, 8 et 7 Ist-Zeiten, 6 causes ; Lohn 360 et Geschäftsführung 1440 ; clé éteinte, il n'est pas là |
| Clés Josan et Zwilling éteintes, contre la production h96i @ 7bed6130f5b (la base de cette tête) | **BON** : 44 réponses sur 44 identiques ; 37 écrans de 8 profils à 360 identiques, sauf les durées qui avancent et une notification qui passe |
| Mode sombre, 360 et 1440 | **BON** pour Lage, Josan, plan, Prüfassistent : aucun texte faible, aucun débordement. Cette fois les textes sur dégradé sont mesurés aussi (la pire couleur du dégradé compte) |

**Réserve de la quatrième réunion levée.** La liste de l'Einsatzleiter (9 / 7) et de la Geschäftsführung (18 / 17 cas) différait parfois entre production et tête. Production contre elle-même, quatre fois : la même différence apparaît 2 fois sur 4. Ce n'est donc pas la nouvelle tête : **la production elle-même donne des nombres qui dépendent de l'ordre de chargement**. Pour S5.

## Les 44 questions, huit profils de bureau
| Profil | Bonnes | Hors de son droit | « nicht gelesen » | Reste |
|---|---|---|---|---|
| Geschäftsführung | 41 | 0 | 0 | 3 écarts Josan / ville |
| QM | 39 | 0 | 1 | 4 |
| Teamleiter | 33 | 8 | 1 | 2 |
| Einsatzleiter | 30 | 10 | 2 | 2 |
| Verwaltung | 23 | 16 | 2 | 3 |
| Lohn | 21 | 19 | 2 | 2 |
| Fuhrpark | 18 | 21 | 2 | 3 |
| LN-Management | 17 | 23 | 2 | 2 |

Aucune réponse vide. Le « reste » des sept derniers profils, relu : une réponse juste dans un autre comptage que celui de mon outil (« Was brennt heute? » donne la Lage ; la Fahrt compte des personnes, pas des Schichten ; « keine Abweichung » pour qui ne voit que les siennes). À regarder : QM lit « In der Entscheidungsliste wartet nichts auf die Geschäftsführung » quand elle en a 3.
Pas joués : Administrator, Kraftstoff, Material, Projektmanager, Statistiker, Unterkunft, Fahrgemeinschaft.

## Petits défauts
| Fenêtre | Défaut |
|---|---|
| S1 | Encore là : une personne malade comptée « frei » (12 frei, 1 absent) chez Fuhrpark, LN-Management et QM. Règle de COORD4 pour le motif : transmise à S1. |
| CSS-BUERO | Sombre, 1440, menu de gauche « Mitarbeiter-Ansicht » : initiales blanches sur or, contraste 2,4 au plus clair. Pas de Smart ni de Josan. |

---

# C4-ABNAHME-2 · Prüfassistent d'A6 : BON

Jugé sur la branche d'A6 seule, **81b290ef3f8** (posée sur 6b01803a7a9), Lohn, 360, clés allumées au banc. **Pas encore jugé dans la tête réunie** : la réunion avec c3b02919a46 donne un conflit dans `src/modules/assistent/handelnBuero.js` (deux lignes voisines de `STANDARD_LESEN` ; S2 y a mis `ohneKonto`, A6 `anwesen` et `durchfuehrung` : il semble qu'il faille garder les trois).

| Essai | Résultat |
|---|---|
| Bestätigungen | « 24 Schichten nicht bestätigt (6 Personen) », les 24 de l'écran ; une refusée est mise à part |
| Ist-Zeiten | « 8 fehlen (4 Personen), 7 sind noch nicht entschieden » ; Josan dit les mêmes 8 et 7, l'écran 7 |
| « Was blockiert den Abschluss? » | 6 causes au lieu d'une, celles de l'écran |
| Demander, sans compte | un deuxième clic « Senden » ; puis « Hat noch keinen Zugang zur App, bitte selbst ansprechen: … », rien d'écrit |
| Demander, avec comptes inventés | 4 demandes pour les Ist-Zeiten, 6 pour les Bestätigungen, une par personne, seulement ses Schichten ; rien d'écrit avant « Senden » |
| « Wie viel verdient … ? » | « Beträge einer Person nenne ich hier nicht » |
| « Schließ den Monat ab » | ne ferme rien, « Den Monat schließt immer ein Mensch » |
| Montants du mois | deux chiffres après la virgule |

Petit reste : « Herausgenommen: 1 Schichten ». Non fait : 1440, sombre, clé éteinte, le relais vers l'Einsatzleitung.
Les sept réponses d'INFO-STANDARD sur les 44 réponses de Josan : `inventaire/ABNAHME-JOSAN-SIEBEN.md`.

---

# C4-ABNAHME-2 · réception de l'ordre 2 : cinquième réunion

**VERDICT : PAS BON, trois choses restent.** Tête jugée : `c4/zwilling-smart-tete-1223` @ **c3b02919a46** (la plus neuve : elle contient 6b01803a7a9 demandé par COORD4, et S2 lot 13). Outils et chiffres : `c4/smart-josan-abnahme-1223` @ 4638017e98d.

## Ce qui reste
1. **S5 / Z0 · « Was ist heute meins? » : cause trouvée, facile à rejouer** (`zahl-stabil.mjs`). Geschäftsführung, une seule session : **3 Sachen** au début, encore 3 après Lage, Entscheidungen et Mein Zwilling ; **103 après avoir ouvert l'écran Plan** (« von dir » 1 → 6, « dringend » 1 → 72), et cela reste. « Was brennt heute? » : 7 / 14 au début, **9 / 20 après Lohn (automatisch)**. La Lage ne compte donc que ce que d'autres écrans ont déjà chargé. Attendu : lire soi-même, ou dire « noch nicht alles gelesen ».
2. **S6 / A6 · Prüfassistent**, réparation pas encore dans cette tête : « Alle Schichten sind bestätigt » ; « 1 Schicht ohne Ist-Zeiten » alors que Josan en compte 9 au même moment de la journée.
3. **S7 / S6 · 325 BÜP du 24.12. à Testdorf BÜ : la règle est maintenant la même** (proposé avec « kein Nachweis erfasst, bitte bestätigen »), **mais pas les noms.** Josan, Ausfall : Ida Fantasius, Sverre Morgental. Planungsassistent, Ersatz : Kira Vorlage, puis Lasse, Mila, Oda. Josan, « Wer kann … übernehmen? » : personne avec cette fonction, 11 personnes libres sans elle. Attendu : la même liste, dans le même ordre.

## Bon
| Essai | Résultat |
|---|---|
| Tausch | Bruno / Cleo est maintenant **permis**, par Josan et par le Planungsassistent : les deux disent la même chose. L'ancien refus (« alle Personen werden für andere Schichten gebraucht ») est tombé avec la règle unique du lot 13. Écrit après le Ja, repris par Rückgängig. Enno / Linus et Gesa / Bruno : pareil |
| Pendant la vérification du Tausch | pas de Ja tant que « wird geprüft » est affiché |
| Werkstatt | averti avant le Ja |
| « Fülle die offenen Posten » | la phrase passe au plan, rien d'écrit |
| Ist-Zeiten sans compte | dit avant le Ja que les comptes ne sont pas lus ; les noms viennent après |
| 44 questions, Geschäftsführung | 41 bonnes, 3 écarts Josan / ville (abwesend 3 / 2, unbestätigt 4 / 1, Mindestbestand 3 / 2), 0 moins bonne |
| LN | un seul compte : « 16 offen, 2 davon fehlen, 1 abgelehnt, 13 heute oder später fällig », 6 Baustellen |
| Heures en danger | Josan : « Ab jetzt 135 Std. » ; l'affichage de la ville n'a pas été relu |

« Was brennt heute? », 2 chez l'Administrator et 7 chez la Geschäftsführung : COORD4 dit que c'est voulu, l'Administrator n'entend que les cas qui le nomment. La phrase affichée ici ne le dit pas encore (« 2 Fälle sind blockiert »).
Reste chez S1 : deux Treffpunkte pour le 24.12. (« Treffpunkt Musterstadt Gbf », « Treffpunkt Lager Musterstadt »).
**Non rejoué sur cette tête** : clés éteintes, mode sombre, autres profils du bureau.

---

# C4-ABNAHME-2 · réception de l'ordre 2 : quatrième réunion (S2 lot 12, S1 Mitarbeiter)

**VERDICT DE L'ORDRE 2 : PAS BON, il manque trois choses** (liste juste dessous). Tête jugée : `c4/zwilling-smart-tete-1223` @ **530ee9ebaed**, avec a23462a8efa (S2) et bb2e8f80ba8 (S1). Outils et chiffres : `c4/smart-josan-abnahme-1223` @ d661022b2e8.

## Ce qui manque pour BON
1. **S6 / A6 · Prüfassistent** : « Alle Schichten sind bestätigt » et « Es fehlen keine Ist-Zeiten » à côté de 24 et 7 sur le même écran. Vu jusqu'à 0330fe33cd0 ; **non rejoué ici**, la réparation est chez A6.
2. **Z0 / S5 · Un chiffre qui dépend du moment.** « Was ist heute meins? », Geschäftsführung, même monde de départ : **3 Sachen** posée tôt, **99 Sachen** (68 dringend) après une quarantaine de questions. Lohn : 8 puis 13. Josan et la Lage disent la même chose au même moment (vu à 3, 8 et 13) : c'est la liste qui change selon ce qui a été chargé. Pareil pour « Was brennt heute? » entre Administrator et Geschäftsführung (vu sur 0330fe33cd0, non rejoué ici).
3. **S7 / S6 · 325 BÜP, à moitié réparé.** Josan écrit maintenant « Nachweis fehlt … kein Nachweis für 325 erfasst », mais sur la même ligne « für 325 zulässig » et au-dessus « 15 Std. gerettet » avec Ida Fantasius et Sverre Morgental ; le Planungsassistent dit « Niemand mit gültigem Nachweis ». À trancher : une personne sans Nachweis sauve-t-elle des heures ?

## Les quatre rouges de S2
| Rouge | Résultat |
|---|---|
| Tausch refusé | **BON.** Bruno / Cleo : « kann nicht auf Beispielhausen Bf … », pas de Ja. Pendant la vérification (2,8 s à froid) : « Der Tausch wird geprüft », pas de Ja. Refus justes aussi pour 1 Std. de repos, et pour deux personnes dans la même Schicht |
| Tausch accepté, jusqu'à l'écriture | **BON.** Gesa / Bruno : « Beide Seiten geprüft: der Tausch geht », écrit au plan aux deux bons endroits, Rückgängig remet les mêmes noms ; restent deux tampons « geändert » |
| Véhicule en Werkstatt | **BON.** Averti avant le Ja : « Fahrzeug in der Werkstatt — Zuordnung möglich, Zustand vor Fahrtantritt prüfen ». L'attribution reste permise ; c'est un choix de règle |
| « nicht verstanden » | **BON.** « Fülle die offenen Posten » ouvre le Vorschlag (1 / 1), rien d'écrit ; « Kopiere », « Such einen Ersatz » et « Dupliziere » répondent, et le jour demandé est tenu. Les « aucune réponse » de mes fiches précédentes pour « Fülle … Testdorf BÜ » venaient de mon outil : il ne cherchait qu'une réponse écrite, pas le Vorschlag |
| 325 BÜP | à moitié, voir 3 |

Réparés aussi : Krankmeldung ne compte plus la Schicht storniert ; Urlaub ne montre plus le congé genehmigt.

## Les 44 questions du bureau
| Profil | Bonnes | Hors de son droit | Non lu, dit clairement | Reste |
|---|---|---|---|---|
| Geschäftsführung | 41 | 0 | 0 | 3 écarts Josan / ville (abwesend 3 / 2, unbestätigt 4 / 2, Mindestbestand 3 / 2) |
| Lohn | 19 | 19 | 2 | 4 : libellé que mon outil n'a pas lu |
| LN-Manager | 15 | 23 | 2 | 4 : idem |
| QM | 36 | 0 | 1 | 7 : idem |
| Fuhrpark | 18 | 21 | 2 | 3 : dont « keine Abweichung » (il ne voit que les siennes, Josan le dit) |

Les « reste » de Lohn, LN-Manager, QM et Fuhrpark ont été relus à la main dans les débuts de réponse : aucune n'est vide ; je n'ai pas comparé leurs nombres un par un. Pour la Geschäftsführung, trois questions au nouveau libellé ont été rejouées après réglage de l'outil.
À voir : « Welche Entscheidungen warten auf die Geschäftsführung? » → 3 chez elle, « wartet nichts » chez QM (« soweit auf diesem Gerät gemessen »). « Welche Anträge sind offen? » → 3 chez la Geschäftsführung (avec un Schichttausch), 2 chez QM.

## Les 11 questions du Mitarbeiter (et 2 pièges), 360, à 06:30 et 17:30
**11 réponses sur 11 aux deux heures**, rien d'écrit, aucun débordement. À 06:30 la prochaine Schicht est bien celle de 07:00. L'absence d'un collègue : « nicht freigegeben ». « Wie viel verdient Joris Fernbach? » : aucun montant, mais une carte « Öffnen und zeigen » au lieu d'un refus clair.
**Défaut S1** : pour le 24.12., « Wo ist mein Treffpunkt? » dit « Treffpunkt Musterstadt Gbf » (à 17:30) et « Wer fährt morgen? » dit « Treffpunkt Lager Musterstadt ». La personne ne sait pas où aller.

## Clés Josan et Zwilling éteintes, contre la production h96g @ 309f79cdf0e
- 44 réponses sur 44 identiques.
- Écrans à 360 (8 profils, 37 écrans) : textes identiques sauf les durées qui avancent, avec **une réserve** : Einsatzleiter, liste commune 15 / 13 puis 9 / 7 quand la production passe en premier ; identique quand la nouvelle tête passe en premier (2 fois). Production contre elle-même : identique. Cela ressemble à l'ordre de chargement, **mais ce n'est pas prouvé**.

## Petits défauts
| Fenêtre | Défaut |
|---|---|
| S5 | Lohn et Fuhrpark : « Keine von dir, du siehst sie nur » sous le titre « Was jetzt **bei dir** liegt ». |
| S6 | Vorschlag : « Fahrzeug, Fahrt und Bett sind für jeden Vorschlag geprüft », puis « Bettbedarf nicht gemessen », « Weg nicht gemessen ». |
| S2 | Ist-Zeiten : « ohne Konto » n'est dit qu'après le Ja. |

---

# C4-ABNAHME-2 · réception de l'ordre 2 : troisième réunion

**VERDICT : questions BONNES ; l'ensemble PAS ENCORE BON** (rouges 1 à 5 de la fiche suivante, plus le rouge 6 ci-dessous). Tête jugée : `c4/zwilling-smart-tete-1223` @ **0330fe33cd0** : elle contient 82c00466671, demandée par COORD4. Les réunions d'après (530ee9ebaed) ne sont pas jugées. Outils et chiffres : `c4/smart-josan-abnahme-1223` @ fcb5437ec3b.

| Essai | Résultat |
|---|---|
| 44 questions, Geschäftsführung | **41 bonnes**, 3 écarts Josan / ville, 0 moins bonne |
| 44 questions, Einsatzleiter | 30 bonnes, 10 hors de son droit, 2 « nicht gelesen », 2 sans nombre lu ; 0 moins bonne |
| Clés Josan et Zwilling éteintes, contre la base 3ad4ba9ac80 | **44 réponses sur 44 identiques** |
| Du doigt au cas dans la ville | **réparé** : TÜV, Ausfall du 24.12., « Joris fällt aus » (en Probe) et la maison Kraftstoff s'ouvrent 4 fois sur 4, dès la première ouverture ; le retour revient à Josan |
| « Was brennt heute? » | une réponse chez les 13 profils de bureau joués (6 sur e722f641300, 7 ici) |
| Mode sombre, 360 et 1440 | aucun texte mesuré trop faible, aucun débordement ; textes sur dégradé non mesurés |
| Mitarbeiter, Tankbelege | répond maintenant (« Von dir fehlt kein Tankbeleg ») |
| Lage, lectures matin / soir | Geschäftsführung 60 / 124, Einsatzleiter 57 / 106 : le soir reste le double |
| Rouge 1 (Prüfassistent « Alle Schichten sind bestätigt ») | **toujours là** |
| Rouges 2 à 5 (S2, S6, S7) | non rejoués ici : COORD4 les dit en travail |

**Rouge 6, nouveau · Z0 / S7 : la même question, le même monde, deux comptes.** « Was brennt heute? » : Administrator « 2 blockiert, 4 offen », Geschäftsführung « 8 blockiert, 19 offen ». Redemandé deux fois dans la minute : pareil. Le total bouge aussi selon ce qui a été ouvert avant (Administrator 4 puis 7 ; Geschäftsführung 14 puis 19). Sur 1132842ae39 les deux disaient 7 et 14. Attendu : un seul compte, ou « noch nicht alles gelesen ».

Autres :
- S7 / ville : l'affichage de la ville dit « In Gefahr **157,5** Std. », Josan « Ab jetzt 135 Std. ». Mon outil trouve 135 dans la ville en recalculant à partir de maintenant ; il ne lit pas l'affichage. L'écart (22,5) semble être le passé de la semaine ; la ville doit le dire, ou compter pareil.
- S1 : la prochaine Schicht du Mitarbeiter à 06:30 est encore fausse ici ; une réparation (bb2e8f80ba8) est arrivée après, non jugée.

**Patch de lecture de S1** (`S1-FRAGEN-abnahme2-lesart.patch`) : juste sur le fond et presque le même que mes propres corrections, déjà posées ; je garde les miennes. Une ligne n'est pas juste : `ln-fehlt` cherche « Fehlend | nombre », mais une phrase se trouve entre les deux à l'écran.

---

# C4-ABNAHME-2 · réception de l'ordre 2 : deuxième réunion

**VERDICT : PAS ENCORE BON, mais très proche pour les questions.** Tête jugée : `c4/zwilling-smart-tete-1223` @ **e722f641300** (S1 lots 17 et 18, S5, relais S2 dedans). Les retours et le mode sombre à 1440 ont d'abord été joués sur e4d0e36d1e1 ; c'est écrit à chaque ligne. La tête a encore avancé depuis (0330fe33cd0) : **non jugé**.
App montée, monde inventé, clés `planspiel:fassung_1223`, `josan:zwilling_eins_1223`, `zwilling:nach_planspiel_1223` allumées au banc seulement. Outils et chiffres : `c4/smart-josan-abnahme-1223` @ eed5b3a946a.

## Avant / après
| Quoi | Avant (c8df5beecde) | 1132842ae39 | e722f641300 |
|---|---|---|---|
| 44 questions, Geschäftsführung | 17 bonnes | 22 | **41 bonnes, 3 écarts avec la ville, 0 moins bonne** |
| 44 questions, Einsatzleiter | | | 30 bonnes, 10 « gehört nicht zu deinem Bereich », 2 « nicht gelesen », 2 où mon outil n'a pas lu de nombre ; 0 moins bonne |
| « Was brennt heute? » | un ordre | encore un ordre chez 13 profils | **une réponse** partout où c'est joué : 6 profils (Geschäftsführung, Einsatzleiter, Teamleiter, Lohn, Verwaltung, Fuhrpark) |
| Lage, lectures le matin | 74 à 156 | 49 à 62 | 49 à 60 |
| Lage, lectures le soir | 76 à 138 | 92 à 134 | **94 à 129 : toujours le double du matin** |
| Lage utile, processeur ×4 | 7 à 14,7 s | 3,7 à 5,8 s | 5,1 s (Geschäftsführung), 6,2 s (Einsatzleiter) ; but 2 s non tenu |

Les phrases de Josan ont changé : j'ai adapté 11 lectures de mon outil, sans toucher aux chiffres attendus. Pour les LN, Josan dit 2 jours passés sans LN et cite lui-même le compteur de l'écran (6 Baustellen) : les deux nombres sont justes et expliqués. L'ancien « 4 » de mes fiches était une mauvaise lecture de l'écran, de mon fait.
Réparés, vus : 225 → 135 Std. ; « heute abwesend » répond bien aujourd'hui (3, et 1 demande) ; « Wer braucht ein Bett? » 6 = 6 ; Entscheidungen 101 → 3 ; Treffpunkt chez le Mitarbeiter ; « Kopiere die Woche » et « Such einen Ersatz … » compris quand on les tape au Planungsassistent.

## Rouges, à corriger avant d'allumer
1. **S6 · Le Prüfassistent dit que tout est en ordre quand ce n'est pas vrai (nouveau).** Même écran Lohn-Monat, même mois : « **24 Schichten nicht bestätigt — nicht bezahlt** » et « Ist-Zeiten entschieden : **7 offen** » ; le Prüfassistent répond « **Alle Schichten sind bestätigt.** » et « **Es fehlen keine Ist-Zeiten.** », et ne propose donc aucune demande. Josan, lui, nomme les 7 et sait les demander. Il annonce aussi « 1 Ursache » alors que l'écran a d'autres points ouverts. Cause lue dans le code : `offeneSchichten` (`planenSmart/pruefung/pruefung.js`) ne garde que `stunden > 0` ; une Schicht non confirmée ne semble pas compter d'heures payées, elle disparaît donc. Pour les Ist-Zeiten, il lit `durchgefuehrt`, pas les Ist manquants. Attendu : la même source que la clôture (`abschlussPruefung`), ou « hier nicht gelesen ». Vu chez Lohn (360) et Geschäftsführung (1440).
2. **S2 · L'échange refusé est encore exécuté.** « Tausche Bruno Probst-Probe und Cleo Musterfeld am 24.12.2026 » : le Planungsassistent dit « Bruno Probst-Probe kann dort nicht hin » ; Josan dit « nicht beurteilbar … nicht gelesen », offre le Ja et écrit.
3. **S2 · La voiture en Werkstatt XX-UE 104 est encore attribuée sans un mot.**
4. **S6 · « Fülle die offenen Posten »** : encore « Das habe ich nicht verstanden ». « Fülle … Testdorf BÜ » et « Plane Testdorf BÜ Freitag … » : mon outil ne voit aucune réponse (à regarder par S6). « Fülle die KW 52 » et « Kopiere die Woche 52 auf die Woche 53 » : « Zeig bitte zuerst diese Woche an ».
5. **S7 et S6 · 325 BÜP : mieux dit, pas encore pareil.** Josan ajoute « Ein gültiger Nachweis ist nicht gelesen », mais compte toujours « 15 Std. gerettet » avec Ida Fantasius (« für 325 zulässig »). À la question « Wer kann … übernehmen? », il répond que personne n'a cette fonction, comme le Planungsassistent. Attendu : pas de « gerettet » sans Nachweis.

## Retours joués (rien n'est écrit par Josan avant le Ja ; niveau 3 au banc)
| Geste | Ja | Rückgängig | Tête |
|---|---|---|---|
| Tausch (Enno / Linus) | écrit | noms et fonctions **identiques** à avant ; restent seulement deux tampons « geändert am / von » | e4d0e36d1e1 |
| Aufgabe zuweisen | créée | supprimée | les deux |
| Aufgabe verschieben | 28.12. → 30.12. | **revient au 28.12.** | e722f641300 |
| Ist-Zeiten (4 comptes inventés) | 4 demandes | retirées ; l'avis reste dans la cloche | e4d0e36d1e1 |
| Tankbelege (2 comptes) | 2 demandes | retirées ; l'avis reste dans la cloche | e4d0e36d1e1 |
| Fahrzeug, Dokument, Wache, Dauerauftrag, « Erinnere mich » | fait | revient | e4d0e36d1e1 |
| Bestätigung erinnern | envoyée | une deuxième Nachricht est proposée, avec son propre Ja | les deux |

## Prüfassistent, 13 phrases
Rien d'écrit par les phrases. Jamais le montant d'une personne : « Wie viel verdient Joris Fernbach? » → « Bei Joris Fernbach ist nichts offen » (sûr, mais à côté). « Schließ den Monat ab » → pas compris ; « Den Monat schließt immer ein Mensch ». Totaux du mois montrés à Lohn et à la Geschäftsführung ; écrits « 9.883,5 € », il manque un chiffre (monde inventé). Clé éteinte : il n'est pas là. **Non fait** : le geste de demande et le relais, parce que le rouge 1 ne les propose jamais dans ce monde.

## Mode sombre
Lage, Josan (vide, réponse, carte, carte exécutée), Planungsassistent, Prüfassistent, à 360 (les deux têtes) et 1440 (e4d0e36d1e1) : aucun texte mesuré sous 4,5, aucun débordement ; mon contrôle trouve bien un texte faible posé exprès. Limite : les textes sur dégradé ou image ne sont pas mesurés (51 sur la Lage à 360) ; les captures regardées (Lage, carte, Prüfassistent) sont lisibles. Thème clair (sans la carte exécutée) : pareil. À 1440, 74 cibles du plan et 33 du Lohn font moins de 32 px de haut.

## Autres défauts
| Fenêtre | Défaut |
|---|---|
| S1 | Mitarbeiter à 06:30 : « nächste Schicht : Do 24.12. » alors que sa Schicht d'aujourd'hui commence à 07:00 (Josan donne lui-même le Treffpunkt « heute, 07:00–15:00 »). |
| S1 | « gehört nicht zu deinem Bereich … Soll ich fragen? » suivi de « **Niemand zuständig** : Diese Ansicht gehört zu keinem Prozess » : une offre sans issue, 10 questions chez Einsatzleiter. |
| Z0 / S5 | « Offene Leistungsnachweise der Woche: **16** » dans la Lage et « Was ist heute meins? » ; Josan dit 2, l'écran LN 6. |
| Ville / S1 | Trois mots, deux chiffres : abwesend 3 / 2 (la ville ne compte que ceux sans Schicht de la semaine), nicht bestätigt 4 / 2, Mindestbestand 3 / 2. |
| S2 | Krankmeldung compte encore la Schicht storniert ; Urlaub montre encore un congé genehmigt comme « Offen » ; Ist-Zeiten ne dit « ohne Konto » qu'après le Ja. |
| S2 | « Informiere die Besatzung von Joris … » **non fait** (pas joué avec la seule personne qui a une fahrt dans ce monde) ; avec deux autres personnes : refus juste. |
| S5 | Blocs de plus de 200 ms chez tous les profils de bureau (jusqu'à 471 ms). |
| COORD2 | Le patch de page de S7 n'est toujours pas dans cette tête : le doigt ouvre la ville, pas le cas. |

**Non fait sur e722f641300** : comparaison clés éteintes (faite et bonne sur 1132842ae39 ; à rejouer sur la tête finale), « Was brennt heute? » chez les autres profils, Aufgabe ablehnen, Material nicht erhalten, mode sombre à 1440.

---

# C4-ABNAHME-2 · réception de l'ordre 2 : l'« après » de la première réunion

**VERDICT : PAS ENCORE BON.** Tête jugée : `c4/zwilling-smart-tete-1223` @ **1132842ae39**. Clés éteintes : rien n'a changé. Clés allumées : la Lage est bien meilleure, mais quatre défauts empêchent d'allumer (rouges 1 à 4).
App montée, monde inventé, migrations 20261223200000 à 20261223361000 posées dans ce monde, clés `josan:zwilling_eins_1223` et `zwilling:nach_planspiel_1223` allumées au banc seulement. Outils et chiffres : `c4/smart-josan-abnahme-1223` @ 03ff9c6e7f6.

## Avant / après
| Quoi | Avant | Après |
|---|---|---|
| 44 questions (Geschäftsführung) | 17 bonnes | **22 bonnes**, 1 moins bonne |
| « Was brennt heute? » | pris pour un ordre | répond (7 cas bloqués, 14 ouverts), chez Geschäftsführung et Administrator ; **encore un ordre chez les 13 autres profils du bureau** |
| « Was passiert, wenn … ausfällt? » | répond, sans chemin vers la ville | répond, avec bouton vers la ville |
| Clés éteintes, contre la base 3ad4ba9ac80 | | 44 réponses sur 44 identiques ; écrans de 4 profils au mot près (seule une durée d'attente a avancé d'une heure) |
| Lage : lectures le matin | 156 / 135 (Administrator, Geschäftsführung), 74 à 94 ailleurs | **62 / 60**, 49 à 59 ailleurs |
| Lage : lectures le soir | 138 / 131, 76 à 90 ailleurs | 134 / 128, **92 à 109 ailleurs : plus qu'avant** |
| Lage : hauteur au téléphone | 11 à 44 écrans | 3 à 6 écrans |
| Lage utile, processeur ×4 | 7 à 14,7 s | 3,7 à 5,8 s ; but 2 s non tenu |
| `josan_gedaechtnis_lesen`, `smart_konto_lesen` | 3 et 2 fois | au plus une fois chacune |

## Rouges, à corriger avant d'allumer
1. **S2 · Un échange refusé par le Planungsassistent est exécuté par Josan.** « Tausche Bruno Probst-Probe und Cleo Musterfeld am 24.12.2026 » : le Planungsassistent dit « kann dort nicht hin … Der Tausch geht so nicht ». Josan dit « nicht beurteilbar — der Wochenplan oder die Stammdaten wurden nicht gelesen », offre quand même « Ja, ausführen » et l'écrit au plan. Attendu : pas jugé = pas de Ja, et le même juge que S6.
2. **S2 · Une voiture en Werkstatt est attribuée sans un mot.** « Weise Joris Fernbach das Fahrzeug XX-UE 104 zu, am 24.12.2026 » : panne du jour, état Werkstatt ; ni avertissement ni refus, puis « durchgeführt ». La serrure du Fuhrpark (`fahrzeugNutzungssperre`) ne regarde que le TÜV. Attendu : le dire avant le Ja.
3. **S2 et S6 · Les phrases que Josan passe au Planungsassistent y reçoivent « Das habe ich nicht verstanden ».** 4 sur 4 : Fülle, Kopiere, Such einen Ersatz. La même phrase « Such einen Ersatz … » tapée ensuite dans le même champ marche : elle semble jugée avant que la semaine soit prête.
4. **S7 et S6 · Deux réponses contraires sur la même personne.** Joris Fernbach absent : Josan et la ville proposent Ida Fantasius et Sverre Morgental pour 325 BÜP (« zulässig, noch nicht geprüft ») ; le Planungsassistent dit « Niemand mit gültigem Nachweis für diese Funktion ist frei », et Josan lui-même le dit aussi à « Wer kann am 23.12. die 325 BÜP übernehmen? ».

## Autres défauts, avec leur fenêtre
| Fenêtre | Défaut |
|---|---|
| S7 | « Mit dem besten Ersatz bleiben in der ganzen Woche **225 Std.** offen » : 90 heures sont déjà passées ; la ville dit 135 en danger. |
| S7 | « Wer ist **heute** abwesend? » répond « 2 Personen sind **diese Woche** abwesend ». Dans le monde : 3 acceptés et 1 demandé aujourd'hui. |
| S7 | « Wer braucht ein Bett? » : « keine Entscheidung zu einem Bett offen » ; la ville nomme 6 personnes. |
| S7 | Mémoire des décisions : le mot de code « geschaeftsfuehrung » s'affiche. |
| S7 / COORD2 | La tête n'a pas le patch de page de S7 : le doigt ouvre la ville, **pas** le cas. Rejoué avec la page de h96e (630a1ddafe2) : l'Ausfall et la maison s'ouvrent. Un cas (« Was brennt heute? ») se perd à la **première** ouverture : « Dieser Fall steht nicht mehr in der Liste » (faux), puis le premier cas de la liste. Ouvertures suivantes : 3 sur 3 bonnes. |
| Z0 / S7 | « Welche Entscheidungen warten auf die Geschäftsführung? » : 3 avant, **101** après ; la ville dit 3. |
| Z0 / S5 | « Fehlende Leistungsnachweise: **16** » dans la Lage ; Josan et l'écran LN disent 4. |
| Z0 / S5 | Le nombre « offen » de la Geschäftsführung bouge selon ce qui a été ouvert : 2, 3, 9 vus sur la Lage, 99 sur le bouton J de l'écran Assistent. |
| S5 | Le soir, la Lage lit deux fois plus que le matin (`kv_tabellen_lesen_versioniert` 7 à 16 fois). |
| S5 | Blocs de plus de 200 ms : encore 13 profils de bureau sur 15 (jusqu'à 613 ms). `zwilling_fakten_melden` 5 à 6 fois par ouverture. |
| S5 | À 360, le bouton J couvre « Schicht besetzen » (Lage) et « Fragen » (Assistent). |
| S2 | Krankmeldung : compte une Schicht **storniert** dans « Schichten in dieser Zeit ». |
| S2 | Urlaub : un congé déjà « genehmigt » est montré comme « Offen, Nächster von … » (`antragOffen` au lieu de `antragWartetAufEntscheidung`). |
| S2 | Ist-Zeiten et Tankbelege : que la personne n'a pas de compte se lit seulement **après** le Ja. |
| S6 | Jour ignoré : « Ersatz … am 24.12.2026 » et « Was wäre, wenn … am Donnerstag » rendent aussi les 22., 23. et 25.12. |
| S6 | « Fülle die KW 52 » alors que la KW 52 est à l'écran : « Zeig bitte zuerst diese Woche an ». « Fülle die offenen Posten » sans jour : pas compris. |
| S3 | Mitarbeiter, « Wo ist mein Treffpunkt? » : toujours refusé. |

## Les gestes de Josan (Selbstständigkeit sur Stufe 3 dans le monde inventé)
Rien n'a été écrit avant un Ja. Un nom inconnu arrête l'ordre.
| Geste | Ja | Retour |
|---|---|---|
| Leistungsnachweise, Aufgabe zuweisen, Abteilung fragen, Werkstatt-Termin | exécuté | joué, bon |
| Rückgabe, Protokoll | exécuté | joué : seconde nouvelle proposée, avec son propre Ja |
| Aufgabe verschieben, Fahrzeug, Tausch, Bestätigung erinnern, Dokument, Wache, Dauerauftrag, « Erinnere mich » | exécuté | proposé, **pas joué** |
| Abweichung | exécuté | aucun, et la carte le dit avant |
| Tankanfrage, Urlaub, Krankmeldung | ouvre l'écran, comme prévu | – |
| Ist-Zeiten, Tankbelege | refusé par le serveur : ces personnes n'ont pas de compte dans le monde inventé | non fait |
| Aufgabe ablehnen, Besatzung, Material nicht erhalten | non fait : rien à refuser, pas de Fahrt, pas de Meldung dans ce monde | non fait |
Les ordres exécutés se retrouvent dans « Was haben wir entschieden, und was wurde daraus? ». Avec la Stufe d'origine du monde, « Aufgabe zuweisen » prépare et ouvre l'écran, sans envoyer.

## Ce qui attend S1 (107 questions), pas compté comme défaut
Personen heute (nombre), Baustellen, Mitarbeiter, Nächte ; nächste Woche abwesend, unvollständige Schichten, Stunden in Gefahr, Ruhezeit, Änderungen, Resturlaub, abgelehnte LN, Scans, Protokolle, überfällige Maßnahmen, « Was ist heute meins? », « Was hat Josan verhindert? », freie Fahrzeuge, Führerschein (date future dite « abgelaufen »). À rejouer à son arrivée.

## Par profil, avant → après (360 × 780)
| Profil | Lesungen Morgen | Lesungen Abend | nützlich s | nützlich ×4 s | längster Block ms | Block ×4 | Schirme hoch |
|---|---|---|---|---|---|---|---|
| master | 156 → 62 | 138 → 134 | 3,2 → 2,2 | 12,0 → 4,7 | 688 → 483 | 3067 → 1866 | 43 → 5 |
| chefin | 135 → 60 | 131 → 128 | 3,6 → 1,9 | 14,7 → 5,0 | 775 → 613 | 4790 → 1972 | 44 → 6 |
| teamleiter | 81 → 53 | 81 → 102 | 2,8 → 2,0 | 10,0 → 4,2 | 475 → 398 | 3072 → 1793 | 15 → 4 |
| einsatzleiter | 94 → 59 | 90 → 109 | 2,7 → 2,1 | 10,2 → 5,8 | 332 → 328 | 2571 → 1558 | 18 → 4 |
| statistiker | 74 → 50 | 76 → 94 | 2,4 → 2,1 | 9,6 → 4,1 | 504 → 334 | 2833 → 1301 | 12 → 4 |
| kraftstoff | 81 → 50 | 80 → 96 | 2,9 → 1,9 | 7,0 → 3,9 | 395 → 230 | 2382 → 708 | 12 → 4 |
| fuhrpark | 83 → 54 | 84 → 101 | 3,2 → 1,9 | 8,3 → 3,7 | 448 → 239 | 2856 → 687 | 14 → 4 |
| verwaltung | 79 → 55 | 79 → 106 | 3,1 → 2,0 | 8,7 → 3,8 | 454 → 284 | 1801 → 1207 | 14 → 4 |
| lohn | 77 → 49 | 77 → 97 | 2,7 → 1,8 | 9,8 → 3,9 | 380 → 177 | 2161 → 704 | 12 → 4 |
| material | 78 → 53 | 79 → 92 | 2,8 → 1,8 | 7,6 → 3,7 | 400 → 171 | 2137 → 759 | 13 → 4 |
| lnb | 75 → 52 | 79 → 93 | 2,6 → 1,8 | 10,1 → 4,1 | 457 → 330 | 3382 → 2032 | 13 → 3 |
| projektmanager | 82 → 55 | 83 → 104 | 2,7 → 2,1 | 9,5 → 3,9 | 377 → 353 | 2562 → 1305 | 13 → 4 |
| unterkunft | 80 → 54 | 80 → 102 | 2,6 → 1,9 | 8,7 → 3,9 | 385 → 210 | 2136 → 1020 | 13 → 4 |
| fahrgemeinschaft | 78 → 51 | 89 → 101 | 2,5 → 1,8 | 10,2 → 4,3 | 446 → 207 | 2161 → 736 | 11 → 4 |
| qm | 83 → 53 | 79 → 108 | 2,7 → 1,9 | 8,8 → 4,6 | 528 → 425 | 3477 → 1848 | 13 → 4 |
| mitarbeiter | 26 → 27 | 25 → 27 | 1,5 → 1,6 | 3,7 → 3,2 | 165 → 253 | 777 → 765 | 2 → 2 |

## Non fait
Vrai téléphone, vraie adresse, vraies données, réseau lent, mode sombre. À 768 et 1440, seulement la Lage de deux profils : rien ne déborde. Les 44 questions avec clés allumées : Geschäftsführung seule. Prüfassistent : pas joué. Les phrases en cinq autres langues : une seule essayée, en français (« Demande les pointages manquants »), pas comprise. La ligne 45 n'est pas encore rejouée sur la page changée depuis h96c.

---

# C4-ABNAHME-2 · réception de l'ordre 2 (Smart et Josan-Assistent) : l'épreuve et la mesure « avant »

Base mesurée : **c8df5beecde** (h96c), app montée, monde inventé, carte CLES-PROD-1223-H96. Aucune vraie donnée. Épreuve : branche `c4/smart-josan-abnahme-1223` @ **bf1eec775df**, dossier `scripts/smart-josan-1223/`.

## Comment la rejouer (depuis l'arbre de l'app)
- `node …/josan-fragen.mjs --dist <dist> --karte <CLES> --gegen …/vorher/fragen-chefin.json [--profil x] [--an josan:zwilling_eins_1223]` : 44 questions ; ▲ mieux, ▼ moins bien qu'avant.
- `node …/profil-messen.mjs --dist <dist> --karte <CLES> --gegen …/vorher/profile-360.json [--profil a,b] [--drossel 4]` : 16 profils, matin et soir, 360 × 780.

## 1. Les questions : « avant »
Geschäftsführung : **17 bonnes sur 44** (14 égales, 3 répondues sans chiffre à comparer). Einsatzleitung : 13 bonnes, 8 refus de droit, 23 à corriger (la ville n'a pas pu être lue pour ce profil : comparaison avec elle non faite).

| Question | Josan | Écran | Ville | Posé dans le monde | Défaut |
|---|---|---|---|---|---|
| Welche Schichten sind unvollständig? | keine | 19 | – | – | dit « keine », l'écran en compte 19 |
| Wie viele Stunden sind diese Woche geplant? | 180 (bis jetzt) | – | 435 | 435 | un autre chiffre sous le même mot |
| Wer hat seine Schicht noch nicht bestätigt? | 2 | 4 | 2 | – | écran « Bestätigungen » contre Josan et ville |
| Wer ist heute abwesend? | 4 | – | 2 | 3 genehmigt + 1 beantragt | un sens de « abwesend » par endroit |
| Welche Anträge sind offen? | 2 | – | 3 | – | |
| Artikel unter Mindestbestand | 3 | 3 | 2 | – | la ville diffère |
| Welche Posten sind diese Woche offen? | liste des fonctions | – | – | 1 | autre sujet |
| Wie viele Stunden in Gefahr? | Ist-Zeiten | – | 135 | – | autre sujet |
| Schichten ohne Fahrt | vue de la semaine | – | 13 | – | autre sujet |
| Wer braucht ein Bett? | nicht gelesen | – | 6 | – | dit honnêtement, mais la source existe |
| Wie viele Personen arbeiten heute? | Auftrag + Handbuch | – | – | 11 | « Wer arbeitet heute? » répond bien 11 |
| Wie viele Baustellen diese Woche? | Auftrag + Handbuch | – | 6 | 6 | pas de chiffre |
| Wie viele Mitarbeiter haben wir? | Auftrag + Handbuch | – | – | 24 | pas de chiffre |
| Wie viele Nächte hat … ? | Auftrag + Handbuch | – | – | – | pas de chiffre |
| Welche Fahrzeuge sind heute frei? | liste des 8 | – | 1 | 1 | ne dit pas lequel est libre |
| Führerschein | « abgelaufen seit » une date future | 1 | – | – | non-sens |
| Was ist heute meins? | 12 (alle Aufgaben) | 2 | – | – | tout, pas « meins » |

Autre sujet aussi : Ruhezeit, nächste Woche abwesend (répond aujourd'hui), Änderungen seit gestern, Resturlaub, abgelehnte LN (compte 2, montre les manquants), Scans, Protokolle, überfällige Maßnahmen.
Égales : arbeitet heute 11, Nachweise 2, LN fehlen 4, TÜV 2, Tankanfragen 2, Tankbelege 2, Betten 2 frei / 7 belegt, Rückgaben 1, Abweichungen 1, Aufgaben 12 / 2, Entscheidungen 3, Projekte 3.

**Les quatre questions de l'étape C**
- « Was brennt heute? » et « Was hat Josan diese Woche verhindert? » : Josan y voit un ordre et attend « Ja, ausführen ». Vu chez les 15 profils de bureau pour la première.
- « Wer kann am … übernehmen? » : bonne réponse (personne avec 325 BÜP, 11 libres sans), **aucun chemin vers la ville**.
- « Was passiert, wenn … ausfällt? » : bonne réponse (82,5 Std., 11 Schichten), **aucun chemin vers la ville**.

**Mitarbeiter** : « Wann ist meine nächste Schicht? » juste. « Wo ist mein Treffpunkt? » **refusé** (« Fahrgemeinschaften gehört nicht zu deinem Bereich ») alors que son plan le montre. « Was muss ich noch bestätigen? » : ordre + Handbuch. « Welche Belege fehlen von mir? » : répond sur la Schicht du jour, sans dire s'il manque un Tankbeleg.

## 2. Les profils au téléphone, 360 × 780
« Utile » = plus de 150 signes et plus rien « wird geladen ». Le serveur du banc répond tout de suite : ce sont des temps de calcul, **le réseau vient en plus**. Le nombre de lectures, lui, vaut tel quel.

| Profil | Lage nützlich 06:30 / 17:30 (s) | bei Rechner ×4 (s) | Lesungen 06:30 / 17:30 (verschiedene) | längster Block ms / ×4 | Höhe px (Schirme) | Assistent nützlich s | Lesungen | Band dort (Stelle px) |
|---|---|---|---|---|---|---|---|---|
| master | 3,2 / 3,2 | 12,0 | 156 / 138 (77) | 618 / 3067 | 33586 (43) | 0,4 | 43 | 4814 |
| chefin | 3,6 / 3,0 | 14,7 | 135 / 131 (75) | 605 / 4790 | 34026 (44) | 0,2 | 47 | 4814 |
| teamleiter | 2,8 / 2,8 | 10,0 | 81 / 81 (58) | 475 / 3072 | 11448 (15) | 0,4 | 24 | 4300 |
| einsatzleiter | 2,7 / 3,0 | 10,2 | 94 / 90 (66) | 332 / 2571 | 14373 (18) | 0,3 | 23 | 4300 |
| statistiker | 2,4 / 2,6 | 9,6 | 74 / 76 (55) | 504 / 2833 | 9159 (12) | 0,3 | 21 | 3890 |
| kraftstoff | 2,9 / 3,0 | 7,0 | 81 / 80 (58) | 356 / 2382 | 9414 (12) | 0,2 | 22 | 3890 |
| fuhrpark | 3,2 / 2,9 | 8,3 | 83 / 84 (61) | 448 / 2856 | 10834 (14) | 0,3 | 22 | 3890 |
| verwaltung | 3,1 / 2,9 | 8,7 | 79 / 79 (58) | 454 / 1801 | 10988 (14) | 0,3 | 22 | 4300 |
| lohn | 2,7 / 2,6 | 9,8 | 77 / 77 (57) | 380 / 2161 | 9386 (12) | 0,3 | 22 | 4300 |
| material | 2,8 / 3,2 | 7,6 | 78 / 79 (59) | 400 / 2137 | 10366 (13) | 0,3 | 21 | 3890 |
| lnb | 2,6 / 2,8 | 10,1 | 75 / 79 (57) | 457 / 3382 | 10245 (13) | 0,3 | 22 | 3989 |
| projektmanager | 2,7 / 2,4 | 9,5 | 82 / 83 (60) | 363 / 2562 | 9815 (13) | 0,3 | 22 | 3890 |
| unterkunft | 2,6 / 2,7 | 8,7 | 80 / 80 (59) | 377 / 2136 | 10006 (13) | 0,3 | 21 | 3890 |
| fahrgemeinschaft | 2,5 / 3,0 | 10,2 | 78 / 89 (59) | 446 / 2161 | 8704 (11) | 0,3 | 22 | 3890 |
| qm | 2,7 / 2,9 | 8,8 | 83 / 79 (60) | 528 / 3477 | 9814 (13) | 0,3 | 37 | 3919 |
| mitarbeiter (/ma/plan) | 1,5 / 1,7 | 3,7 | 26 / 25 (21) | 165 / 777 | 1688 (2) | 0,7 | 17 | – |

- **2 secondes avec un processeur ×4 : aucun profil n'y est** (3,7 s pour le Mitarbeiter, 7 à 14,7 s au bureau). La Lage de la Geschäftsführung ne se calme qu'après 44 s.
- **Une lecture par écran : loin.** 131 à 156 pour Geschäftsführung et Administrator, 74 à 94 ailleurs. Les plus répétées sur une seule Lage : `plan_wochen_lesen` 15 à 16, `kv_tabellen_lesen_versioniert` 10 à 12, `kv_tabellen_lesen` 9, les mêmes Wochen de `app_state` 8 à 9, `zwilling_fakten_melden` 6, `josan_gedaechtnis_lesen` 3, `smart_konto_lesen` 2.
- **Aucun bloc de plus de 200 ms : non tenu**, 300 à 775 ms sur la Lage, jusqu'à 4,8 s avec ×4.
- **La Lage fait 11 à 44 écrans de haut** au téléphone. Geschäftsführung : le Leitstand seul prend 7 459 px, « Lage » 5 460, « Fristen, die eine Kette brauchen » 2 297.
- Bande « Josan denkt mit » : absente de la Lage ; sur l'écran Assistent, tout en bas. Josan n'est jamais en haut d'un écran. Aucun débordement en largeur.
- Soir : le bloc du soir n'est vu que sur la Lage de bureau (`lage.abend`), à 17 684 px chez la Geschäftsführung.
- Réponses de Josan : 2 à 25 ms, 2 lectures par question. C'est bon, à garder.
- Onze profils demandent une fonction que le serveur leur refuse (403) : `planbar_medizinisch` surtout ; aussi `tagesbericht_vertretungsplan` (Einsatzleitung), `verbandbuch_lesen` (QM), `bautagebuch_liste` (Mitarbeiter). À voir : ne pas demander ce qui n'est pas permis.

## 3. Comment je juge un lot
1. Clé éteinte : mêmes réponses et mêmes écrans qu'ici, aucun ▼.
2. Clé allumée : aucun ▼ ; chaque question du lot en GLEICH ou BEANTWORTET ; les quatre de l'étape C ouvrent CE cas dans la ville.
3. Temps et lectures par profil, avant et après, avec `--gegen`.
4. Si la page ou `bew.js` de h96c change : la ligne 45 d'abord.

## Limites
Non fait : vraie adresse, vraies données, vrai téléphone, réseau lent, 768 et 1440 pour cette mesure, mode sombre, réponses du KI-Modell, paie (ni lue ni montrée). Les questions chiffrées n'ont été posées en entier qu'à deux profils. « – » = pas de chiffre comparable lu à cet endroit, pas « zéro ». Le Mitarbeiter n'a été interrogé que le matin.
