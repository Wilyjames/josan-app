# C2-INFO-FAELLE · ce que le direct donne à la page pour chaque cas (session C2-STUFE4)

PRÊT, lot 1 · branche `c2/stufe4-1223` @ 91863d10559 (réunie avec h96j @ 2be00040a3f)

## Lot 1 : `lage`, sept réponses par cas

Champs : `CONTRAT-DIRECT-1223.md`, dernière section. Ni migration, ni clé, ni lecture de plus : tout vient de ce que le passage avait déjà. Rien ne se voit tant que la page ne l'affiche pas.

**Avant 134 réponses sur 182, après 170.** Compté sur une semaine inventée où chaque sorte existe (26 cas ; Lohn n'est pas compté, il est fermé). Les 12 qui restent n'existent pas dans ce monde : la Lage le dit, avec le geste qui complète.
« Avant » est compté large : un champ rempli vaut une réponse, même vague. « Zeit » demande le début ET la limite.

| Sorte | Avant (/7) | Manquait | Après (/7) | Dit « nicht eingetragen » |
|---|---|---|---|---|
| Niemand eingeteilt | 5 | wen, quelle | 7 | – |
| Stelle unbesetzt | 4 | wen, zeit, quelle | 6 | zeit |
| Stelle unbesetzt | 5 | wen, quelle | 5 | zeit, warum |
| Kein passendes Fahrzeug | 5 | wen, quelle | 6 | zeit |
| Pflicht vor dem Einsatz | 5 | folge, quelle | 7 | – |
| Zusage fehlt | 5 | folge, quelle | 7 | – |
| Zusage abgelehnt | 4 | zeit, folge, quelle | 6 | zeit |
| Absage gemeldet | 5 | folge, quelle | 7 | – |
| TÜV abgelaufen | 3 | zeit, folge, tun, quelle | 7 | – |
| Leistungsnachweis fehlt | 6 | quelle | 7 | – |
| Nachweis abgelaufen | 5 | folge, quelle | 7 | – |
| Antrag offen | 4 | warum, folge, quelle | 7 | – |
| Unterkunft | 6 | quelle | 7 | – |
| Material nicht bereit | 6 | quelle | 7 | – |
| Fahrzeug benötigt | 6 | quelle | 7 | – |
| Panne oder Schaden | 3 | wen, zeit, folge, quelle | 6 | zeit |
| Schicht nicht beendet | 6 | quelle | 7 | – |
| Leistungsnachweis zu prüfen | 6 | quelle | 7 | – |
| Planänderung | 6 | quelle | 7 | – |
| Tankbeleg fehlt | 6 | quelle | 7 | – |
| Tankanfrage offen | 6 | quelle | 7 | – |
| Rechnung fehlt | 6 | quelle | 7 | – |
| Aufgabe überfällig | 6 | quelle | 7 | – |
| Stunden ohne LV-Position | 5 | warum, quelle | 5 | zeit, warum |
| Dokument-Auffälligkeit | 5 | warum, quelle | 5 | zeit, warum |
| Rolle ohne Recht | 5 | warum, quelle | 5 | zeit, warum |

## Ce qui se perdait en route, et passe maintenant
- L'heure et la raison d'une place vide (personne retirée du plan), pour « Niemand eingeteilt » : l'historique l'avait, le cas ne le disait pas.
- La vraie date d'une demande (Antrag, Tankanfrage) : on montrait la première mesure du Zwilling.
- La date de déclaration d'un fait (`gemeldet_am`).
- La vraie limite d'un papier expiré : le début de la prochaine Schicht, pas la date déjà passée.
- Schicht en cours : dit « läuft seit », rang 1.
- Le nombre de personnes eingeteilt dans les Schichten touchées, les relances déjà parties, le meilleur remplaçant et ce qui reste à clarifier pour lui.
- La raison notée sur une tâche bloquée, et le profil qui la porte.

## Un défaut de sens corrigé pour la Lage seulement
Pour une place vide, le champ ancien `seit` prend le dernier événement de la Schicht, même sans rapport (une Zusage). La Lage n'accepte qu'un retrait ou un refus ; sinon « Beginn nicht eingetragen ». L'ancien champ n'est pas touché : **la page doit afficher `lage.seit`**.

## Ce qui n'existe nulle part
- Une Frist pour : Panne sans délai, Stunden ohne LV, Dokument, Rolle ohne Recht.
- L'heure à laquelle une absence a été inscrite au plan, quand la Schicht n'a pas d'événement.
- Pour la paie : rien, voulu.

## Preuve
- `lage.test.js` 13/13 en UTC et à Berlin : chaque sorte, deux dates dont une autre année, droits, montants, motifs, même résultat vingt minutes plus tard, panne dite.
- Temps ajouté au calcul des cas : 1,5 à 3 ms par passage (médiane de 60, avec 3 500 objets et 3 000 faits). Taille : 19 ko pour 26 cas.
- Tout le Planspiel (98 fichiers) : 1 026 tests sur 1 027, en UTC et à Berlin. Le rouge, `kern-seite.test.js`, venait de la réunion avec h96j ; avec le fichier de h97-tete il est vert, rejoué avec les cinq bancs des cas.
- Pas vérifié : les vraies données, et l'affichage (fenêtres C2-UEBERBLICK et C2-PREMIUM-GRUND).

## Lot 2 : `lage.vorort` · PRÊT · `c2/stufe4-1223` @ 90b1270f5b3

Le point de rendez-vous et l'interlocuteur du poste, que `ANSCHLUSS-1223.md` dit perdus à 100 %, arrivent dans les cas de Schicht. 258 tests sur 258 (cas, forme de la page, hôte), UTC et Berlin.

Décisions prises :
- L'Ansprechpartner est un contact du client : son nom va à la Geschäftsführung, à l'Administrator, à l'Einsatzleitung et au Leistungsnachweis-Büro. Son téléphone et son e-mail ne partent jamais vers la page.
- Les notes libres du plan ne passent **pas** : elles peuvent porter un motif privé, et rien dans la donnée ne permet de le savoir.

Hors de ce lot : les 121 postes dans les maisons de la ville (`form/haeuser.js`). Ici, seulement les cas.

## Lot 3 : contradictions, ordre, gestes · PRÊT · `c2/stufe4-1223` @ 505578108da

Liste de travail : `ABNAHME-INFO-1223.md`, section 5.
- **Lit** : des personnes distinctes ; le total de la semaine est dit à part (« Mit den anderen Baustellen dieser Woche sind es N Personen »). Fini « 2 Personen » puis « 3 Personen ».
- **Heures** : un geste ne « rettet » que les heures du cas. Celles qui étaient déjà ouvertes avant l'événement sont nommées à part (« … Std. davon waren schon vorher offen »). C'était l'origine de 51 / 80 et de 60 / 75.
- **Ordre** : `dringend`, puis les heures (plus grand d'abord), puis la limite. `rang` suit.
- **Fahrzeug fehlt** : dit s'il manque la voiture, si elle est bloquée, ou si personne n'a de permis valable.
- **Gestes** : Antrag → décider la demande ; Zusage → rappeler les personnes ; Planänderung → le geste du changement lui-même.
- **Woher** : `lage.quelle` répond dans toutes les sortes du tableau ci-dessus.
- **Mindestbestand** (constat de COORD4) : comparé à ce qui est au dépôt, plus au stock total.

Preuve : 217 tests sur 217 sur les 11 bancs concernés, UTC et Berlin. La série complète du Planspiel n'a pas été rejouée après la dernière retouche.

**À faire par qui construit la page** : relancer `scripts/planspiel-fassung/kern-bauen.mjs`. Sans cela, le calcul fait dans la page garde les anciennes heures, sans la phrase « schon vorher offen ».
Reste ailleurs dans l'app, non touché : `material/materialPostfach.js:41`, `material/repository.js:146` et le repli de `matBereiche.js:48` comparent encore le stock total au Mindestbestand.

## Lot 4 : ce que les moteurs livrent · PRÊT · `c2/stufe4-1223` @ 36f4b60d61b

**Pourquoi les Vorgänge n'avaient ni lieu ni heures.** Exprès, les écrans n'envoient au serveur qu'une référence hachée (aucun nom ne part). Personne ne la relisait. Le direct hache de nouveau ce que le lecteur a déjà sous les yeux et compare. Aucune lecture de plus, rien d'envoyé.

| Vorgang | Lieu et heures |
|---|---|
| Neuer Auftrag, Baustellenende, Aufnahme, Nachweis läuft ab, LN abgelehnt, Sperrpause d'une Schicht | retrouvés, avec les heures à venir |
| Fahrer fällt aus | les Schichten de cette personne ce jour-là, sans son nom |
| Planänderung | les Baustellen de la semaine ; heures : « Die Meldung nennt nur die Woche … » |
| Référence non reconnue | « Ort nicht eingetragen: … », rien n'est deviné |

L'ordre met la semaine en cours d'abord. Sans le droit de voir le plan : pas de lieu.

**Champs pour la page** (ajoutés à la fin, aucun indice ne bouge) :
- `RE.m.folgen.e.li[i]` : [8] début de la prochaine Schicht, [9] raison si lieu ou heures manquent, [10] signalé le.
- `RE.m.folgen.e.w[i]` : [7] lieu, [8] heures, [9] raison si heures absentes, [10] depuis.

Aussi dans ce lot :
- « Engpass: 275. » devient « Engpass: Monteur / Lokführer. », pareil pour les lignes par métier.
- Unterkunft sans aucune maison : plus jamais « erfüllt ». La condition vaut `null`, avec `hinweis` « Es ist noch keine Unterkunft angelegt. ». **La page doit afficher `hinweis`, et le kern doit être reconstruit.**
- Stunden ohne LV : Projektleitung, geste « Nachtrag erfassen ».
- Niemand eingeteilt : une personne retirée un jour, puis « Änderung übertragen » : la cause vaut pour chaque jour du même bloc.

Preuve : tout le Planspiel 1 049 sur 1 049, moteurs et recette 573 passés plus 11 échecs attendus d'avance, UTC et Berlin.
Coût : **le passage s'allonge un peu**, environ 28 ms au pire sur un plan inventé (4 semaines, 60 personnes, 45 Vorgänge), dont 18 seulement s'il y a des Nachweise.
Pas vérifié : combien des 45 vrais Vorgänge sont retrouvés, et l'affichage.

Pas fait ici :
- Lit à 400 km / 180 Min. : le code dit déjà 400 km, c'est la valeur enregistrée en production (1 500 km / 18 000 Min.) qui le remplace. À COORD2 de la changer.
- Mandat du moteur 1, crise du moteur 4 : déjà livrés (`ziel.w.ma`, `plan.p.kr`), à montrer par C2-MOTOREN-VORNE.

## Lots 5 à 8 · PRÊTS · `c2/stufe4-1223` @ bb005a2101b (contient tout)

| Lot | Sha | Contenu |
|---|---|---|
| 5 | a0a25a7fd8d | **L'adresse de compte d'une personne ne s'affiche plus**, ni dans un cas, ni dans l'historique : « durch das Büro ». Fahrzeug fehlt : la vraie raison (Werkstatt, stillgelegt, TÜV, Ausfall) |
| 6 | 05d6835803f | Point A, une cause = une ligne |
| 7 | 5450ccde0a0 | Point B, la personne visée et la taille de l'équipe |
| 8 | bb005a2101b | Point C, crise et mandat avec les sept réponses |

**Point A.** Dans les maisons Statistiker et Störungen, ce qui a la même cause, la même étape et le même état fait une ligne : `D1.o[i].m` = la liste entière `[[Name, Grund, Frist], …]`, à ouvrir par la page. Les anciens liens mènent à la ligne.
- Semaine inventée : 80 cartes de coûts identiques → 1 ligne ; une carte d'une autre cause reste seule.
- Une Meldung sans délai dit pourquoi : « Für diese Art Meldung ist keine Frist festgelegt. »
- Vrais nombres des Störungen : `prets/C2-INFO-FAELLE-zaehlen.sql` (lecture seule, essayé sur PGlite avec des données inventées), à jouer par COORD2. Les coûts ne se comptent pas en SQL, l'app les calcule.
- 66 des 117 signaux du plan n'ont pas de délai : c'est là qu'il faut en fixer, si le Chef en veut.

**Point B.** `RE.m.folgen.e.li[i]` : [11] personne visée, [12] personnes dans l'équipe. Jamais le titre du papier ni un motif. Pour une « Schicht ohne Besetzung », aucun nom : ce serait dire qui est absent.

**Point C.** `ziel.w.lage` et `plan.p.kr.lage` : was, wen, seit, bis, warum, folge, tun, wer, quelle, dringend. Pas de crise → `null`, le titre le dit.

« Dran: Materiallager (für Fuhrpark) » : ce texte vient de la suppléance du jour (DRAN). Je n'ai pas trouvé de faute de calcul ; le monde inventé donne sans doute cette suppléance. À confirmer sur la vraie lecture.

Preuve : tout le Planspiel, 1 056 sur 1 056, UTC et Berlin. Pas vérifié : vraies données et affichage.

## Lot 9 : relevé du lot 4 par C2-PLAN-ABNAHME · PRÊT · `c2/stufe4-1223` @ e3f17424119 (contient tout)

- Adresse de compte dans `versucht` : réglée au lot 5, plus aucun « @ » dans un cas (test).
- `lage` dit le métier (« 1 × Helfer »), plus le code.
- Remplaçants : quand aucun plan complet n'existe, la Lage le dit et ne compte plus « 12 möglich ». Ces 12 peuvent tenir une place, mais l'équipe ne devient pas complète. **La page devrait dire la même chose au lieu de « keine passt »** (`seite/klar.js:115`).
- Antrag : seulement les Schichten à venir pendant l'absence demandée. Avant : toute la semaine de la personne, la Schicht en cours comprise.
- Fahrzeug fehlt : les heures de toute l'équipe (c'était la durée de la Schicht, d'où 8 contre 22,5). Un geste ne « rettet » jamais plus que le cas.
- Porteur : la réglette dit que le Fuhrpark est absent et que le Material le remplace. Écrit plus clairement : « Materiallager (vertritt heute: Fuhrpark) ».

Preuve : tout le Planspiel, 1 059 sur 1 059, UTC et Berlin. Pas vérifié : vraies données et affichage.
