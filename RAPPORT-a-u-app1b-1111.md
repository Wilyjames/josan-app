# RAPPORT — A.u-app1 (reprise) · branche a/u-app1b-1111 · 11.11.2026

Porteur du jeton `src/legacy/App.jsx`. Branche NEUVE tirée de `origin/coord/train-ecrans-5` @5f5420910f (express 31h).
L'ancienne a/u-app1-1111 @2d45e51239 n'est pas reprise ici (étape 2 : Lot C).
App.jsx = 22520 lignes à chaque commit (on remplace, on n'insère pas).

## Étape 1 — fait (un commit par faute)

| Faute | Lignes App.jsx | Commit(s) | Banc u-app1-1111/… (codes nus avant → après) |
|---|---|---|---|
| PR-dispo-c-07 MAJEUR (setMsgs, collision CAS, message perdu) | 1965 | 7af9cef7de | pr-dispo-c-07-set-msgs-kollision : 1 → 0 |
| P055-F1 MAJEUR (Vorschuss non compté) + P025-F4 MAJEUR (Tausch non compté) — part pastille | 393, 4334, 4624, 4626 | 9a72c40db8 → 4b1596f43e → eea08d8c11 → **7e0129504a** (forme finale) | p055-f1-vorschuss-gezaehlt : 1 → 0 |
| App.jsx:1748 (soupçon A.chef-lib : clés demo: du temps réel non relues) | 1665 | 1b97073dab | app1748-demo-schluessel-relesen : 1 → 0 |
| P095-F4 · P025-F6 (date ISO dans le refus) | 13362, 13457 | d78f3fee83 | p095-f4-ablehnen-datum (copie du banc 095) : 1 → 0 ; p025-f6-ablehnen-datum : 1 → 0 |
| P025-F1 · P035-3 (Hinweis Einsatzleitung) | 13502 | 7088cf1e25 | p025-f1-einsatzleiter-hinweis : 1 → 0 |
| P060-F4 MAJEUR · P060-F5 (Mein Konto) | 17774-17776 | f91f3a5794 | p060-f4-f5-mein-konto : 1 → 0 |
| PR-dispo-c-14 (WhatsApp gesendet, collision) | 1964 (13024 rendue intacte) | 003560b3b0 → révisé (gesendet épinglé par plan-als-bild:302) | pr-dispo-c-14-wa-gesendet-kollision (2 cas) : 1 → 0 |
| R29A-6 (accOf sans mailGleich) | 18752 | e0a0c9196b | r29a-6-accof-mailgleich : 1 → 0 |
| PR-tl-l-01 MAJEUR (lenteur Anträge) | 13552-13553 | 9a9ecf4bfa | pr-tl-l-01-antraege-alleinsaetze (copie du .rouge M2) : 1 → 0 |

### Décisions tranchées (PROTOCOLE §5)
- **P055-F1 sans le wagon M1.c-antraege** : `antraegeZuEntscheiden` (m1/c-antraege-1111 @5a8f506388) n'est pas au train. Je pose la formule avec les exports déjà au train (kannBearbeiten, antragOffen, useSonstigeAntraege), pour que mon wagon ne dépende pas de l'ordre des trains.
- **Sonstige comptés par `antragOffen`** (et non par antragWartetAufEntscheidung) : n°69 (antraege/logic.js l.85-102, le propriétaire « c'est une erreur ») dit qu'un Vorschuss genehmigt attend encore sa retenue et qu'un Tausch genehmigt attend son inscription. Écart signalé à M1.c-antraege (bus …2sye).
- **La pastille ne se réduit pas** (tranché M1.chef-routeurs, bus …lo28) : la part state:antraege reste au droit « voir ». On ne fait qu'AJOUTER `sonstigeOffen`. Aucun interrupteur nécessaire : rien n'est retiré.
- **openA inchangé** : épinglé mot pour mot par r32-abwesenheit-eine-wirkung et menue-pastillen-stichtag-0411 (au train). Le banc .rouge P025-F4 du parcours exige une autre forme (sonstige DANS openA) : les épingles du train priment, sa copie est retirée. La **Lage** (l.5683, épinglée par design-0311/lage-real ; le Lot C la réécrit et déplace l'épingle en d2a4ee2d95) recevra les sonstige avec le Lot C (openAEnt), à l'étape 2.
- **P095-F4** : date formatée en ligne, sans nom extérieur. Le banc 095 joue le corps de `antragAblehnen` seul.
- **PR-dispo-c-14** : `frischRejouer` (l.1964) généralise la relecture/nouvel essai pour setWaState. Une carte entière (`gesendet`, épinglé tel quel ; `mitarbeiterUmbenennen`) devient son delta (ajouts, changements, retraits) par rapport à l'état local, rejoué sur state:wa relu. setMsgs (l.1965) garde sa ligne propre, épinglée par k3/w1f et lauf4/d2-sakra.
- **PR-tl-l-01** : `gemerkt(data,"antraege.impakt",(d=data)=>allEinsaetze(d)…)` : cache existant par version de data, sans insérer de ligne.
- **P060-F5** : bornes reprises du rapport du parcours 060 (nom 1-80, téléphone `^[+0-9 /()-]*$`, date ≤ aujourd'hui). Refuser une saisie fausse ne retire aucun droit.

### Non posé, avec raison
- **P059-6** (619/14141/14185/14195) : posée en 4aa80755b2 puis REVERTÉE en b7c399dbc3. Elle rougit l'épingle du train ext08-tarif-matrix:84 (compte 5 `<TarifFeld className="inp cell lohn"`), alors que StundenlohnFeld enveloppe TarifFeld. Fiche `PATCHS-APPJSX/P059-6.md` ; FAUTE routée pour déplacer l'épingle.
- **P025-F7 · PR-gf-c-15** (13409/13416) : remplacement prêt dans `PATCHS-APPJSX/P025-F7-PR-gf-c-15.md`. Bloqué par l'épingle abwesenheit/__tests__/fehler71…:205. FAUTE envoyée à M1.c-zeit (bus …msaa).
- **P055-F3** (objekt:"Antrag") : attend la part texte a/rev-durchfuehrung-1111 @74b50e79c4 (pas au train).
- **D-1** (2381) : attend la garde planung.js (A.l-f19) et schreibfile.js (A.l-revue-d).
- **X1** (6078), **046-2**, **P057-2**, **P083-F1**, **P020-F8/P019** (v04) : déjà dans le Lot C, étape 2.
- **S-FLOTTE-03b** : déjà corrigée @67b80674a1 (P043-1 / P023-D1, au train 32).
- **P025-F2** : déjà corrigée @ef56bbdd55 (au train) ; banc p025-band vert sur la tête.

## Preuves (RENDU 1, tête 6f7f3e67bd)
- Sur origin/coord/train-ecrans-5 @50b269f5a7 : 17 devant, 11 derrière (le train a pris express 31i ; pas d'INFO reçue, donc pas de merge). `git merge-tree --write-tree` : propre. Propre aussi avec m1/hotfix-kraft-ordnen-1111 et a/hotfix-dispo-standard-1111.
- Sur origin/a/lot-c-sid-1111 @b7c9c650c9 : conflits nommés, App.jsx l.1964-1966 (setWaState/setMsgs/setLohn voisins), 4334 (openA/openAEnt), 13362 et 13457 (date du refus), 17774-17776 (saveInfo) ; docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md (conflit déjà présent entre le train et lot-c). Résolution : étape 2.
- Lecteurs d'App.jsx (tous les fichiers de test qui nomment legacy/App.jsx) sur l'ARBRE FUSIONNÉ 9b0cc65e63 (= tête 4aa80755b2 + train 50b269f5a7) : 782 fichiers, 8862 tests, 7 rouges dans 6 fichiers. Avant, sur le train 50b269f5a7 : 777 fichiers, 8848 tests, 10 rouges dans 6 fichiers. Seul neuf : ext08-tarif-matrix (dû à P059-6, revertée depuis). Verdi : parcours-059 p059-6 (idem).
- Après le revert, sur la fusion 3f0858bbf3 (= tête 6f7f3e67bd + train) : rejeu ciblé (34 fichiers : lecteurs de TarifFeld/LohnSaetze, u-app1-1111, parcours-059, ext08, les 6 rouges du train), code 1 → 10 rouges dans 6 fichiers, tous déjà rouges sur le train ; ext08 vert.
- Rouges du train (non à moi) : r3638/pult-antwort-empfaenger, wortlaut-459, wortlaut-477, diagnose/praefixliste, verwaltung/sim5-t6u-cascade-16, parcours-059 p059-6 (.rouge).
- eslint App.jsx + u-app1-1111 : 0 erreur (1 avertissement préexistant, l.4492). `npm run build` : 0. wc : App.jsx 22520 · styles.js 21440 · roles.js 1901. Co-Authored-By : 0.

## Étape 2 — Lot C (branche a/u-app1c-1111, tirée de a/u-app1b-1111 @f367267cd2)

Plan envoyé au chef (bus …uey4) avant de poser quoi que ce soit.

| Faute | Lignes | Commit | Banc (codes nus avant → après) |
|---|---|---|---|
| P025-F3 (fiche A.u-app2) | 13595 | b39d575609 | u-app2-1111/p025-f3-krank-bestaetigen-gefahr.rouge : 1 → 0 ; audit-g2/g2-logik vert |
| P040-04 (fiche A.u-prep1) | 4716 | d847ef1143 | u-prep1-1111/p040-04.rouge : 1 → 0 ; qm2, sim5-x05, p022-2 verts |

**TRANCHÉ (§5) — les 33 lignes de l'ancienne a/u-app1-1111 attendent le Lot C au train.** Mesure : un essai du groupe 6fd4ad3817 (15 lignes) sur la base du train fait 4 rouges dans ses propres bancs (lot-c-app-1111/p056, p075-2). Ces lignes ont été écrites sur le texte du Lot C (`lohnWache`, P078-F1 `await setLohn…===false`, setLohn qui rend son verdict). Les poser avant lui, ce serait livrer du code dont le contexte manque. Les poser en fusionnant a/lot-c-sid-1111 dans mon wagon, ce serait livrer le lot de M1 sous mon nom. Donc : à l'INFO « TRAIN n en prod » qui contient le Lot C, `git merge` du train, puis repose groupe par groupe (c82f0b0a41, 6fd4ad3817, 8ea65d97cf, 0d6154d056, 2d45e51239), avec leurs bancs lot-c-app-1111 repris. 13502 (P025-F1) et 17774 (P060-F5 / F-080-6) sont fusionnées avec mon étape 1. Avec le Lot C viennent aussi : la Lage (l.5683) pour P055-F1/P025-F4, P037-F3 (4713), P083-W2 part 1 (4731).
Essai annulé avant tout commit (rien de posé).

## RENDU 3 (a/u-app1c-1111, après l'INFO train 31g→31k)
- Merge du train (jamais rebase) dans a/u-app1b-1111 (92b630e573) et a/u-app1c-1111 (ec936def23) : 0 conflit ; 22520 / 21440 / 1901 ; diff App.jsx contre le train toujours là (16 et 18 lignes).
- P059-6 part App (619/14141/14185/14195) + **ligne hors App.jsx** `src/__tests__/ext08-tarif-matrix.test.js:84` (compte TarifFeld|StundenlohnFeld, toujours 5 ; tranché A.chef-uniques) @0804344a75 : parcours-059 p059-6 1 → 0 ; ext08 0.
- P025-F7 · PR-gf-c-15 (13409) @262f28b54e : porte appelée avec {vorher:a.status}, refus `ueberholt` dit sur la même ligne (C7) ; l.13416 intacte (épingle audit-0911). **Hors App.jsx** : épingle fehler71 ③ reprise à l'identique de M1.c-zeit (cherry-pick -x dba14409ee, 5672b70c67 ; a/rev-zeitbefund pas encore au train, fusion propre). Banc u-app1-1111/p025-f7 : 1 → 0 ; abwesenheit + parcours-025 + u-app1-1111 : 418/418.
- **INFO 31l** (u-app1b n°1 en prod @1889ca312d) : fusionnée dans a/u-app1c-1111, 0 conflit ; diff App.jsx contre elle = fautes u-app1c seules (619, 4716, 13409, 13595, 14141/14185/14195).
- P032-4 part App (360, 12353, 12397) @019c93d0fb : Bilanz 07 passe { dokumente, sid } à lnTagGedeckt (part lib au train) ; banc u-app1-1111/p032-4 1 → 0. Lecteurs (782) sur la tête : 6 rouges / 5 fichiers, train : 10 / 6 ; neuf : aucun ; build 0.
- P080-6 : date future, nom, téléphone déjà couverts par P060-F5 @f91f3a5794 ; double tap restant → avec 17774 au Lot C. P032-4 : FAUTE à A.chef-lib (part lib d'abord, …o0t7).
- Lecteurs d'App.jsx sur la tête (fusionnée avec le train 430312740c) : 782 fichiers · 8862 tests · 6 rouges / 5 fichiers ; train : 777 · 8848 · 10 rouges / 6 fichiers. Neuf : aucun. Verdi : parcours-059 p059-6. Build 0, eslint 0 erreur.

## POINT D'ARRÊT (11.11, ~17:20Z) — « attend le Lot C au train »
- a/u-app1b-1111 @92b630e573 (étape 1, RENDU 1) ; a/u-app1c-1111 (étape 2 + RENDU 3), tête après ce RAPPORT.
- Reste, au Lot C : les 33 lignes de l'ancienne a/u-app1-1111 (5 groupes), la Lage l.5683 (P055-F1/P025-F4), 17774 (P080-6 double tap), P037-F3 (4713), P083-W2 part 1 (4731).
- En attente d'autrui : P055-F3 (a/rev-durchfuehrung @74b50e79c4), D-1 (planung.js A.l-f19), S-INDEX-08 l.1724 (a/l-f19 @430cf931db au train), (P032-4 posée).
- À la reprise : `git merge origin/coord/train-ecrans-5` dans les deux branches, vérifier le diff App.jsx, trois wc -l.
