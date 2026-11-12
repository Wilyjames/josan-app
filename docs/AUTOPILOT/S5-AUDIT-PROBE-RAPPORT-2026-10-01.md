# Mission S5 — Compliance-Radar : rapport de la fenêtre 4 (01.10.2026)

Mission : `docs/AUTOPILOT/REPRISE-2026-10-01/missions/mission-s5-audit-probe-nachweis-paket.md`.
Textes qui font foi (Wortlaut 274, versions 1 seules) : `docs/KONZEPT-SMART-MITDENKEN-CONCRET-FR-2026-09-30.md` §7, `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md` §7 et §12, `docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md` R13 et R16. Déclaration due à la Deutsche Bahn le 13.10.2026.

## Branche et sha

Branche `fenetre4-preuve-270`, partie de `v2-socle` (`ae54d0b8`), jamais poussée. Six commits pour S5, après les trois du Wortlaut 270 déjà fusionnés.

## Fichiers

| Fichier | Ce qu'il est |
|---|---|
| `src/lib/audit/probe.js` | NEUF. L'Audit-Probe, pure : six points, trois états, les morceaux traduisibles, le bordereau des manques. |
| `src/lib/audit/nichtkonformitaeten.js` | NEUF. Le registre R13 : magasin `state:nichtkonformitaeten`, dix gestes, vingt refus nommés, statut dérivé. |
| `src/lib/audit/kennzahlen.js` | NEUF. Les sept indicateurs du §12, purs, sans aucune causalité. |
| `src/lib/audit/quellen.js` | NEUF. La couche qui traduit : elle appelle le registre des obligations (S1) pour la ligne des qualifications, et n'ajoute aucun jugement. |
| `src/lib/audit/__tests__/s5-die-qualifikationen-am-tag-der-leistung.test.js` | NEUF. 16 cas, deux étages. |
| `src/lib/audit/__tests__/s5-die-audit-probe.test.js` | NEUF. 27 cas, deux étages. |
| `src/lib/audit/__tests__/s5-das-nichtkonformitaetenregister.test.js` | NEUF. 22 cas, deux étages. |
| `src/lib/audit/__tests__/s5-die-kennzahlen-der-geschlossenen-schleife.test.js` | NEUF. 15 cas, deux étages. |
| `src/modules/projekte/components/AkteAnsicht.jsx` | La section « Audit-Probe » et ses deux gestes. |
| `src/modules/phasec/anker.js` | Dix ancres `akte.audit-*` et quatre lignes de recette. |
| `src/lib/roles.js` | Domaine `nichtkonformitaet`. |
| `src/lib/backup.js` | `state:nichtkonformitaeten` dans `STATE_KEYS`. |
| `src/modules/verlauf/aktionen.js` | Dix libellés d'action (k1676). |
| `src/i18n.auto.js` | 481 traductions dans les cinq langues. |
| `src/lib/__tests__/agenten-axe-r06-a1-a4-a10-a14-a15-die-matrix.test.js` | Les trois gardes du compte des domaines, de 42 à 43, avec leur motif. |

`src/legacy/App.jsx` n'est pas touché, et aucune ligne de l'hôte n'est à poser : la matrice des droits se peint par `Object.keys(SCHREIB_BEREICHE)`, donc le domaine neuf entre tout seul dans l'écran des droits.

## API

```
auditProbe({ ziel, zeitraum, quellen, erstelltVon, jetzt })
  → { art, modellVersion, ziel, zeitraum, erstelltAm, erstelltVon, zeilen, bilanz, befunde }
probeMaengel(probe) → [{ punkt, titel, art: "offen" | "nicht_bewertet", teile, ergebnis, fehlendeQuelle, gesten }]
```
`quellen` : `schichten`, `lnDeckung`, `qualifikationen`, `einweisungen`, `kontrollen`, `nichtkonformitaeten`, `verlauf`. Une clé ABSENTE veut dire « pas lue » et rend la ligne `gedeckt: null` en nommant la source ; `[]` veut dire « lue et vide » et se juge. `befunde` entre tel quel dans `nachweisPaketErstellen`.

```
nichtkonformitaetenRepository.liste()
  .erfassen({ herkunft, herkunftRef, ziel, titel, beschreibung, von, drole, jetzt })
  .bewerten({ id, schwere, wesentlich, begruendung, … })
  .sofortmassnahme({ id, text, … })
  .ursacheFesthalten({ id, warum: [], ergebnis, … })
  .massnahmeHinzufuegen({ id, art, text, verantwortlich, frist, aufgabeId, … })
  .korrekturMelden({ id, massnahmeId, text, … })
  .wirksamkeitPruefen({ id, wirksam, nachweis, text, … })
  .schliessen({ id, text, … })   .wiedereroeffnen({ id, grund, … })
nkStatus(n) · nkFehlendeSchritte(n) · nkFuerProbe(alle, { ziel, zeitraum })
```
Chaque geste rend `{ art, nichtkonformitaet }` ou `{ refus: { code, text } }`.

```
auditKennzahlen({ ziel, zeitraum, quellen, jetzt }) → { messungen: [sept], aussage }
tageZwischen(von, bis) → jours entiers, ou null
```

## Bancs

| Banc | Cas |
|---|---|
| `s5-die-audit-probe` | 27 |
| `s5-das-nichtkonformitaetenregister` | 22 |
| `s5-die-kennzahlen-der-geschlossenen-schleife` | 15 |
| `p2.phasec-anker` (rend l'écran, croise les deux sens) | 36 |
| `i18n.coverage`, `i18n.doublons`, `i18n.logik` | 22 |
| les deux bancs de la matrice des droits | 54 |
| les quatre bancs de la sauvegarde et de la sortie d'usine | 85 |
| `gate-sweep` | 11 |

Lint vert sur `src/lib/audit` et sur l'écran. Mémoire libre mesurée avant chaque lot (2 277, 1 749, 1 655, 1 550, 766 Mo au dernier) ; sous 900 Mo, les lots se sont arrêtés.

Les deux registres `src/diagnose/gate-sweep.json` et `seiten-abdeckung.json` ne sont PAS régénérés ici : la suite complète les écrit, et `scripts/reprise/deploy-chain.sh` les commite.

## La ligne des qualifications, branchée sur le registre des obligations

C'est la ligne que la lettre de la Deutsche Bahn cite en premier, et la seule où un manque engage la maison sur une personne nommée. Elle demande un jugement de validité à une date PASSÉE, et ce jugement existe depuis que l'agent S1 a livré `src/lib/pflichten/` : `pflichtenFuer` dit ce qui est exigé pour une fonction, `deckungVon` dit si c'est couvert à une date, avec la dominance des sept résultats du §5 écrite une seule fois. `src/lib/audit/quellen.js` ne fait que les appeler et ramener ces sept résultats aux trois états de la probe : couvert est couvert ; échu, pas encore valable et manquant sont des manques CONNUS ; à vérifier, refusé et non évalué restent des inconnus.

**La période voyage toujours avec**, et sans période la fonction rend `null` au lieu de juger : sans elle, le registre juge à l'instant présent et une pièce parfaitement valable le jour de la prestation sortirait « non évalué ». Un faux « non évalué » est aussi grave qu'un faux vert, parce que c'est une ignorance posée sur un fait.

**Ce que la maison ne sait pas, et qu'on ne cache pas.** La date de DÉPÔT d'un titre n'est enregistrée nulle part. On sait donc dire qu'un titre était VALABLE le jour de la prestation, mais pas qu'il était DÉJÀ LÀ ce jour-là — et c'est exactement ce que la lettre reproche. La ligne reste donc « non évaluée » même quand toutes les validités sont bonnes, avec son motif en clair. Le jour où la maison enregistrera le jour du dépôt, ce compte tombera à zéro tout seul. **C'est une décision pour le propriétaire : enregistrer la date d'arrivée d'une pièce.**

**Deux faits mesurés, et non supposés.** Aucune fonction de la maison n'est aujourd'hui « connue sans exigence de titre » : les treize codes de `FUNKTION_SCHEIN` couvrent tous les codes de fonction, et « 302 » est un code de combinaison que `funktionsCode` refuse de prendre pour une fonction ; toute fonction rend donc soit une exigence, soit un inconnu. Et **une personne SANS fonction disparaît de l'examen** : le registre ne peut pas dire quel titre exiger d'elle, donc il ne rend aucune obligation. Ce n'est pas un faux vert, mais c'est un silence, et un silence sur cette ligne-là se paie devant un auditeur.

## Le champ qui trompait une garde

`probe.js` et `kennzahlen.js` appelaient `titel` un champ qui porte le libellé d'un point examiné ou d'une mesure, pas un titre de notification. Le banc `n163-die-glocke-spricht-die-sprache-des-lesers` juge sur le nom et réclamait une traduction pour « Einweisung », mot qui se traduit par lui-même depuis toujours. Le champ s'appelle maintenant `bezeichnung`, dans les deux couches, leurs bancs et l'écran ; « Einweisung » n'entre dans aucune liste d'exception, parce qu'il n'a jamais été un titre de notification. C'est la troisième fois dans la même journée qu'un nom qui ne dit pas ce que la valeur est trompe un instrument qui juge sur le nom.

## Les deux portes rouges du balayage, et ce qu'elles ont appris

La fenêtre intégratrice a balayé les portes du registre après la fusion et en a trouvé deux rouges. Les deux étaient de vrais manques.

**D1, le second appui.** Entre la relecture du registre et l'écriture, rien ne refusait : un second clic sur « erfassen » ouvrait une deuxième non-conformité pour le même fait. Le nombre de non-conformités ouvertes est un chiffre que la Deutsche Bahn lira ; deux dossiers pour un seul manquement le fausseraient dans le sens qui nous accuse. `erfassen` refuse maintenant par un code nommé, `schon_erfasst`, et le refus dit quel dossier existe déjà. « Le même fait » est étroit : même origine, même référence d'origine, même objet, même titre, et dossier pas encore clos. Une récidive après clôture s'ouvre, parce que c'est un fait neuf.

**R1, le chemin de retour.** Une mesure corrective ajoutée ne pouvait plus être retirée. `massnahmeZurueckziehen` la retire avec son motif obligatoire et n'efface rien : la mesure reste au dossier avec sa date, son auteur, son responsable, son délai et sa correction déclarée, plus une marque de retrait. Une efficacité déjà vérifiée reste un fait daté. Une mesure retirée ne compte plus comme correction déclarée : le dossier retombe à l'étape d'avant et la clôture redevient impossible.

**Et une garde invisible.** La porte neuve est d'abord revenue rouge sur MISSING REASON alors qu'elle exigeait bien un motif : la garde était écrite derrière un alias local (`txt`) au lieu de la fonction de la maison (`clean`). Elle fonctionnait, mais ni un relecteur ni le balayage ne pouvaient la voir. Une garde écrite derrière un alias privé est une garde que personne ne retrouve.

Après correction : `gate-sweep.mjs` rend 572 portes, 3 495 verts, zéro rouge ; `--rot` n'imprime rien. Deux pièges mesurés en chemin : `gate-sweep.mjs --help` LANCE le balayage au lieu d'imprimer une aide, et il n'écrit pas `src/diagnose/gate-sweep.json` — le fichier sur disque peut dater d'une autre exécution.

## La preuve au navigateur

Démo locale `?dev=dispo`, rectangles mesurés, aucune capture prise pour un verdict.

- 1280 px, avant tout geste : « Noch nicht geprüft — die Audit-Probe liest nichts von selbst. » Aucune ligne verte.
- Après « Audit-Probe » : six lignes, quatre « nicht bewertet » et deux « offen », bilan `0 / 2 / 4`, chaque source manquante nommée (Zeitbefund, Qualifikationen, Einweisungsnachweise, Verlauf). Le bordereau distingue OUVERT de NON ÉVALUÉ.
- Après « Nachweis-Paket vorbereiten » : 2 documents, 9 lacunes, pastille « nicht vollständig », phrase « Ein erfolgreicher Export ist kein vollständiges Dossier ». Le mot « vollständig » n'apparaît à l'écran que dans « NICHT VOLLSTÄNDIG » et dans cette phrase. Le téléchargement a été mesuré par une sonde qui intercepte l'ancre et annule le geste : aucun fichier écrit.
- Six langues : allemand, français, polonais et turc relus à l'écran.
- 375 px : deux boutons en colonne, 334 × 44 px, le tableau défile dans son cadre, la page ne déborde pas.

## La preuve sur le sol de staging : 44 assertions sur 44

Jouée le 01.10 sur `https://josan-app-staging.josan-cockpit.workers.dev`, build `index-CH87GOqt.js`, par `scripts/v10/schirm/proben/w270-vier-punkte-und-audit.schirm.mjs`. La session est portée par le profil `profil-vt2609-master` : **aucun mot de passe n'est saisi**. Rapport : `docs/AUTOPILOT/V10/W270-STAGING-TOUR7.json`.

Ce que le sol rend, et qui n'avait été vu qu'en démonstration :

| Point | Mesure sur staging |
|---|---|
| ① onglets des LN | 13 onglets sur UNE ligne à 375 px ; 1 440 px de contenu pour 355 px de cadre ; la page ne déborde pas ; l'onglet ouvert est dans le cadre ; au bureau, wrap sans défilement |
| ② champ de fichier | le champ natif EXISTE et reste caché aux deux largeurs ; le bouton porte son texte, `flex-start` au bureau, `stretch` et 44 px à 375 px |
| ③ barre mobile | aucun point de suspension, aucun libellé au-delà de deux lignes, aucun rogné, coupure en `break-word`, barre à 58 px sous les 64 réservés, `min-width: 0` sur chaque bouton |
| ④ QM-Freigabe | état écrit (« offen ») et LU ; le bouton porte sa version 2.0 |
| ⑤ Audit-Probe | rien avant le geste ; six points après, chacun avec sa pastille et son résultat ; bilan « Gedeckt: 0 · offen: 3 · nicht bewertet: 3 » ; chaque point non évalué NOMME sa source ; jamais le mot « vollständig » |

**La ligne des qualifications est JUGÉE sur ce sol**, elle n'est pas dans les non évalués : le branchement sur le registre des obligations tient hors de la démonstration.

La sonde n'écrit rien : navigation, lecture, et un seul geste qui calcule en mémoire. Le geste complet de la QM-Freigabe (libérer puis retirer avec un motif) reste joué en démonstration locale.

### Trois faux rouges en chemin, et aucun ne venait de l'app

**Le badge qui n'est pas un chiffre.** `naviZu` ne retirait du libellé qu'un badge NUMÉRIQUE. Une entrée dont le compte n'a pas été mesuré porte un TIRET (« Berichte — ») et la navigation se déclarait « entrée absente » alors que l'écran s'ouvrait. Deux fenêtres l'ont payé le même matin. Corrigé dans `_a9-navi.mjs`, qui est un instrument partagé : il retire maintenant le tiret comme il retirait le chiffre, et aucun libellé de menu ne finit par l'un ni par l'autre.

**Le vert qui ne couvrait rien.** La sonde est d'abord passée 22/22 — dont TROIS « rien à mesurer sur ce sol ». J'allais annoncer trois écrans vides après le déploiement. La cause : l'écran disait encore « Wird geladen … » quand la sonde cherchait son bouton. Avec une attente du FAIT, les trois écrans se sont ouverts et la sonde est passée à 44 assertions. C'est la quatrième forme du même défaut dans la journée — une mesure qui devance ce qu'elle mesure — et la plus coûteuse, parce qu'un vert qui ne couvre rien ne se voit pas.

**Et le relevé qui lisait le menu.** « Ce que j'ai vu » lisait le CORPS, où le menu vient en premier dans le DOM : il rendait le menu en croyant rendre l'écran, et il a caché la vraie cause pendant un tour entier. Avec la fenêtre 2, cela fait une famille de trois pièges de lecture en un jour : `innerText` rend vide sous un ancêtre replié ; `textContent` sur le corps avale la feuille de style inline ; et le corps rend le menu avant l'écran. Chaque lecture a son piège, et la seule parade est de nommer celui qu'on évite.

## Deux défauts trouvés en regardant l'écran

1. **La période partait en objets `Date`.** `postfachDerGruppe` rend `zeitraum` en `Date` ; la probe et le manifeste comparent des jours ISO et écrivent la période dans une photographie figée. Le fichier s'appelait `…_Mon-Sep-21-2026-00-00-00-GMT-0200-Mitteleurop-ische-Sommerzeit_….json` et les comparaisons de période étaient fausses sans un mot. Corrigé par `isoDay` (heure locale).
2. **Les résultats n'étaient pas traduisibles.** Une phrase portant un nombre n'est pas une clé. Chaque résultat se compose maintenant de morceaux `{zahl, text}` ; `ergebnis` reste la phrase allemande figée pour le manifeste.

## Ce que je n'ai pas fait, et pourquoi

- **R14** (plan d'audit, rapport d'audit signé, Managementbewertung) n'est PAS dans S5. Le concept DB le place en phase G (plan et premier audit daté) et en phase H (Managementbewertung compilée). Il n'a pas de titulaire ; la fenêtre intégratrice l'a confirmé à la fenêtre 5 qui écrit la déclaration.
- **Trois sources que l'écran ne lit pas** (constats du Zeitbefund, Einweisungen, Verlauf) ne sont pas branchées : l'écran le DIT au lieu de les inventer. Les brancher demande une lecture par source, et c'est un travail à part. La quatrième, les qualifications, est branchée depuis le registre des obligations.
- **Les quatre yeux du concept Qualitätsmanager, section 11** : « celui qui a libéré un modèle n'accepte pas la correction d'un écart portant sur ce modèle » n'est PAS couvert. Ce que le registre tient est plus étroit : celui qui a déclaré une correction et vérifie ensuite lui-même son efficacité est signalé, dans le dossier et dans la cloche. Le cas du concept croise deux domaines et demande que l'écart sache à quel modèle il se rapporte, ce que son `ziel` ne dit pas aujourd'hui.
- **`zeigerBeweisend`** (un Zeiger proposé n'est pas une preuve de couverture) n'existe pas encore sur la tête ; quand la fenêtre 3 l'aura livrée, la construction des sources l'emploiera au lieu de filtrer à la main.

## Décisions qui attendent le propriétaire

1. **Qui a le droit de SAISIR une non-conformité ?** Le domaine `nichtkonformitaet` porte aujourd'hui les trois profils que le propriétaire a nommés pour le QM le 30.09 (Teamleiter, Geschäftsführung, Administrator), faute d'un ordre propre à R13. Mais le concept DB nomme aussi « le signalement d'un collaborateur » et « la réclamation d'un client » comme origines : un registre dont la saisie serait réservée à trois profils de direction perdrait deux de ses sept sources par construction.

   **La fenêtre 5 recommande, et son argument est le plus solide des deux** : un domaine de saisie large, `nichtkonformitaet_erfassen`, ouvert à tous les profils comme `akte` l'est déjà, et le domaine actuel, étroit, pour l'évaluation, l'acceptation de la correction, la vérification d'efficacité et la clôture. Le patron existe deux fois dans la matrice : `nachtrag` contre `nachtrag_entscheiden`, et `entscheidung_vorschlag` contre `entscheidung` — deux domaines pour un même objet quand les deux gestes n'engagent pas la même responsabilité. Saisir est un constat que n'importe quel témoin doit pouvoir déposer ; clôturer est un jugement. Une saisie large ne fait entrer aucun faux dossier dans le compte des manquements fermés, parce que la clôture refuse quatre fois et exige une efficacité vérifiée avec preuve. **Rien n'est inscrit dans la matrice sans le oui de le propriétaire.**
2. **Le profil Qualitätsmanager.** Tant qu'il n'est pas dans `DISPO_ALLOW`, une cloche adressée à `dispo:qm` n'atterrit chez personne, sans message d'erreur. Les cloches du registre vont donc au Teamleiter et à la Geschäftsführung. Si le profil est créé, il entre dans `NK_MELDEN_AN` et dans le domaine.
3. **L'ordre de la phase G** et **la date du Cockpit dans la déclaration du 13.10** : la mission les pose, et ils ne s'inventent pas ici.
4. **Enregistrer le jour où une pièce arrive.** Sans cette date, l'app ne peut pas établir qu'un titre était déjà là le jour de l'affectation, et c'est le reproche même de la lettre. La ligne des qualifications restera « non évaluée » tant que cette date n'existe pas, quelles que soient les validités.
5. **Qui peut lancer un Nachweis-Paket ?** Aujourd'hui, quiconque voit l'écran de l'AKTE, parce que c'est une LECTURE et qu'aucune porte d'écriture n'est en jeu. Si la maison veut que ce geste soit réservé ou tracé, c'est une décision.

## Résumé

Tout ce qui suit est mesuré sur le sol de staging, pas seulement en démonstration : 44 assertions sur 44. L'Audit-Probe existe, elle lit ce qu'on lui donne et refuse de conclure sur ce qu'elle n'a pas lu. Le registre des non-conformités existe, avec les six étapes de R13, et une correction déclarée n'y ferme rien tant que personne n'a vérifié son effet. Les sept indicateurs comptent sans rien démontrer. Les deux gestes vivent dans l'écran de l'AKTE, en six langues, et aucun d'eux ne dit jamais qu'un dossier est complet.
