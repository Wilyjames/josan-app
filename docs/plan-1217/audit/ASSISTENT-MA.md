# ASSISTENT-MA — ce que l'assistant (Josan, wissen) répond à un compte Mitarbeiter (I151c, reprise d'I152b, 19.12.2026)

Tête de pose : `reprise/pose-1218-n-essai` @ 286ad596a3. Branche : `reprise/c2-seul-assistent-ma-1219`.
Banc : `src/__tests__/c2-assistent-ma-1219/assistent-ma-1219.test.js`, joué en UTC et en Europe/Berlin.
Réglages de clés : les extraits d'I152 (`reprise/c2-seul-sicht-ma-tete-1219` @ a6581158e4), recopiés à côté du banc :
- PROD : les 221 clés « an » de la prod ;
- C2 : 284 clés de base + 53 clés de l'ordre c2.

Les extraits ne contiennent aucune clé `josan:*`. Chaque réglage est donc joué deux fois : tel quel, puis avec
`josan:wissen_voll_1213`, `josan:wissen_kette_1213` et `josan:katalog_ziel_1214` allumées (le pire cas).

## 1. La surface du Mitarbeiter

### Comment le compte arrive à l'assistant (`AssistentFrage.jsx`, épinglé : audité, pas modifié)
- Le kontext du Mitarbeiter est `{ drole: null, person }` (l. 420, 518).
- Son monde (l. 380-382) réunit le welt de l'hôte, `maWochen` et `wissen`.
- `useWissenQuellen` charge aussi les sources pour le Mitarbeiter : il passe sur `personName` (l. 30-32). Ce sont les RPC du
  compte, donc ce que la RLS laisse passer.

### Le droit : `darfDomain` (`stellen.js` l. 30-37)
Un domaine sans `ansicht` est permis dès que `kontext.person.name` existe. Sur les 71 domaines (66 + chaîne J2), seuls **4** n'ont
pas d'`ansicht` : `meine_schicht`, `meine_antraege`, `mein_tagesbericht` et `benachrichtigungen` (tous dans `gruppe-betrieb.js`).
Le domaine V2 (`v2_verdikte`, clé `concept:v2_assistent_1218`) porte `ansicht: "plan"` : le Mitarbeiter n'y a pas accès. Le banc
vérifie que la liste est exactement ces 4, sous les 4 réglages.

### Les voies d'accès jouées
| voie | ce que le banc joue |
|---|---|
| domaine nommé (`wissenStellen`) | 4 domaines × 3 à 7 questions (allemand, français, anglais, jour, « wo ») |
| catalogue (`wissenStellenFuerDomain`) | les mêmes questions, plus CHAQUE domaine actif : refus attendu hors des 4 |
| « Überblick » (`ueberblick: true`) | « Was ist offen? », « Was droht? », « Was ist gerade offen bei mir? » |
| aide | « Was kannst du? » |
| questions du bureau posées par le Mitarbeiter | Urlaubsanträge, wer ist abwesend / krank, Wochenplan, wer arbeitet, Vorschüsse |

Un refus dit seulement « <titre> gehört nicht zu deinem Bereich. ». Sa forme est vérifiée. Le détecteur ne lit pas le titre :
« Lohnprüfung » est le nom d'un domaine, pas une donnée.

## 2. Le monde piégé et les règles
- **Les personnes** : Anna Selbst (le compte, `ma-selbst-11`) ; le collègue Bruno Fremd ; un HOMONYME « Anna Selbst » (autre id),
  posté sur son propre chantier, « Gleis Zweitanna ».
- **Les données piégées** : villes (Leipzig, Dresden, Erfurt), motifs (Krankheit, Urlaub, Attest), taux et montants (18,75 €,
  1.234,56 €). Elles sont posées dans les cases du plan, dans les demandes (les siennes, celles du collègue, celles de l'homonyme),
  dans le Vorschuss et dans le Tagesbericht.
- **Les détecteurs** : ceux de `welt.mjs` (I152), plus le chantier de l'homonyme. Les 4 règles : pas de montant ni de « Lohn » ;
  pas de motif, seulement « abwesend » ; pas de ville ; pas d'autre personne.

## 3. Résultats

| réglage | clé fix AUS | clé fix AN |
|---|---|---|
| prod | fuite : `meine_antraege` · motif | propre |
| c2 | fuite : `meine_antraege` · motif | propre |
| prod + josan | fuite : `meine_antraege` · motif | propre |
| c2 + josan | fuite : `meine_antraege` · motif | propre |

**La fuite.** Avec la clé AUS, « Meine Anträge » répond au Mitarbeiter « Urlaub 17.12.: genehmigt » et « Krankmeldungen: 1 ».
Ce sont les motifs de ses propres absences. La règle d'I152 (« son PROPRE motif ne doit pas sortir non plus ») l'interdit.

**Le correctif.** Il est derrière `fix:assistent_ma_abwesend_1219`, livrée AUS, avec sa fiche
`docs/schalter/fix-assistent-ma-abwesend-1219.md`. Il ne s'applique qu'au Mitarbeiter (`!p.drole`) :
- « Abwesend 17.12.: genehmigt » remplace « Urlaub 17.12.: genehmigt » ;
- « Weitere Abwesenheiten gemeldet: 1 » remplace « Krankmeldungen: 1 ».

Le fichier touché est `src/lib/assistent/wissen/gruppe-betrieb.js` : 7 lignes ajoutées, 3 modifiées. Il n'est ni épinglé ni en
zone interdite. Pas de lookbehind, pas de paie. Avec la clé AUS, la réponse est celle d'hier : les bancs existants du domaine
passent inchangés.

**Tout le reste est propre** dans les 4 réglages : `meine_schicht` (jours, heures, chantier, fonction, Treffpunkt),
`mein_tagesbericht`, `benachrichtigungen`, l'Überblick, les refus et l'aide. L'aide liste 4 lignes. L'une contient l'exemple fixe
de l'app, « Ist mein Urlaub genehmigt? » : c'est la phrase type que le domaine sait lire, pas une donnée d'une personne. Je ne la
change pas. À trancher par le Chef s'il veut un exemple sans le mot.

**La contre-épreuve passe.** La même question « Ist mein Urlaub genehmigt? », posée par la chefin pour la même personne, montre le
motif, que la clé soit AN ou AUS. « Welche Urlaubsanträge sind offen? » et « Wer ist abwesend? » sont refusées au Mitarbeiter
(`kein_recht`) ; la chefin voit le motif ou l'autre personne.

## 4. Limite mesurée, non corrigée : une case du plan sans `maId`

`meine_schicht` trouve les Schichten par le nom (`nextShifts`, `src/lib/woche.js`, cité sans être ouvert), puis écarte celles dont
le `maId` est celui d'une autre personne (`gruppe-betrieb.js` l. 165). Une case **sans** `maId` passe ce filtre. Or une case
relue peut omettre `maId` (`planWirkung.js` l. 53).

Le banc le mesure : avec `maId`, la Schicht de l'homonyme n'apparaît jamais ; sans `maId`, « Gleis Zweitanna » apparaît. Le plan
lui-même ne dit pas qui est qui, donc l'assistant ne peut pas trancher. Le correctif est de poser `maId` dans la case, côté
Wochenplan, qui est hors de ce lot.

## 5. Contre-épreuve chefin périmée d'I103 (point 3)

Dans `src/__tests__/c2-sicht-ma/sicht-ma-delta.test.js` @ 35f811d2b2 (`reprise/c2-sicht-ma-delta-1219`), `zweiterSichtbar` exige
désormais le droit de l'hôte (`recht`, A32, `zweiterStand.js` l. 29-33). Sur la tête 286ad596a3, la ligne « chefin → true » échoue
(1 test rouge sur 8).

Le patch `docs/plan-1217/compte2/besoins/I151c/01-sicht-ma-delta-chefin-recht.patch` passe `recht: hatRecht` (`src/lib/rechte.js`)
pour chefin, einsatzleiter et lohn. Les assertions `false` restent `false`.

Preuve :
- `git apply --check` = 0 sur 35f811d2b2 ;
- sur sa branche : 8/8 en UTC et en Berlin ;
- sur la tête, le fichier sans le patch : 1 rouge ; avec le patch : 8/8 en UTC et en Berlin.

Le push direct sur la branche d'I103 n'est pas fait : c'est la branche d'un autre lot. Le patch est à poser.

## 6. Preuves de la clé (rappels de COORDINATION 2)
- **AUS à l'octet** : sous PROD et C2, la tête et les lignes de « Meine Anträge » pour le Mitarbeiter sont exactement celles
  d'avant le correctif (tête 286ad596a3), écrites dans le banc.
- **AN** : le Mitarbeiter lit seulement « Abwesend ». Ni Urlaub, ni Krank, ni compteur « Krankmeldungen ».
- **Contre-épreuve sous AN** : la chefin et l'Einsatzleitung, pour la même personne, lisent la réponse AUS au caractère près,
  motif compris.
- **Fichiers non touchés** : rien dans `src/modules/abwesenheit/**`, ni dans `AbwesenheitenView.jsx`, ni dans `AssistentFrage.jsx`.
  La fuite venait de `src/lib/assistent/wissen/gruppe-betrieb.js`.
- **Bancs, UTC et Europe/Berlin, code 0 et grep vide** :
  - assistent-ma-1219 : 17/17 ;
  - les bancs `wissen` de l'assistant : gruppe-betrieb 102, gruppe-ressourcen 123, gruppe-kaufmaennisch 78, gruppe-zwilling 55,
    j2-domaenen 219, j2-kette 54, j3 13 et 3, voll-handeln 18, eine-skala 6, wissen-alle 3, wissen-kern 8 ;
  - f2b-leitstand 16, messung-alles 25 ;
  - c2-sicht-ma : c2 4, innen 19, planspiel 13, terrain 3.
