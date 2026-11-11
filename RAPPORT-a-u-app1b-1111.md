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
| P059-6 part App (Stundenlöhne : la saisie en attente reste affichée) | 619, 14141, 14185, 14195 | 4aa80755b2 | p059-6-stundenlohn-feld-app (copie du .rouge du parcours 059) : 1 → 0 |
| R29A-6 (accOf sans mailGleich) | 18752 | e0a0c9196b | r29a-6-accof-mailgleich : 1 → 0 |
| PR-tl-l-01 MAJEUR (lenteur Anträge) | 13552-13553 | 9a9ecf4bfa | pr-tl-l-01-antraege-alleinsaetze (copie du .rouge M2) : 1 → 0 |

### Décisions tranchées (PROTOCOLE §5)
- **P055-F1 sans le wagon M1.c-antraege** : `antraegeZuEntscheiden` (m1/c-antraege-1111 @5a8f506388) n'est pas au train. Je pose la formule avec les exports déjà au train (kannBearbeiten, antragOffen, useSonstigeAntraege), pour que mon wagon ne dépende pas de l'ordre des trains.
- **Sonstige comptés par `antragOffen`** (et non par antragWartetAufEntscheidung) : n°69 (antraege/logic.js l.85-102, Wilfrid « c'est une erreur ») dit qu'un Vorschuss genehmigt attend encore sa retenue et qu'un Tausch genehmigt attend son inscription. Écart signalé à M1.c-antraege (bus …2sye).
- **La pastille ne se réduit pas** (tranché M1.chef-routeurs, bus …lo28) : la part state:antraege reste au droit « voir ». On ne fait qu'AJOUTER `sonstigeOffen`. Aucun interrupteur nécessaire : rien n'est retiré.
- **openA inchangé** : épinglé mot pour mot par r32-abwesenheit-eine-wirkung et menue-pastillen-stichtag-0411 (au train). Le banc .rouge P025-F4 du parcours exige une autre forme (sonstige DANS openA) : les épingles du train priment, sa copie est retirée. La **Lage** (l.5683, épinglée par design-0311/lage-real ; le Lot C la réécrit et déplace l'épingle en d2a4ee2d95) recevra les sonstige avec le Lot C (openAEnt), à l'étape 2.
- **P095-F4** : date formatée en ligne, sans nom extérieur. Le banc 095 joue le corps de `antragAblehnen` seul.
- **PR-dispo-c-14** : `frischRejouer` (l.1964) généralise la relecture/nouvel essai pour setWaState. Une carte entière (`gesendet`, épinglé tel quel ; `mitarbeiterUmbenennen`) devient son delta (ajouts, changements, retraits) par rapport à l'état local, rejoué sur state:wa relu. setMsgs (l.1965) garde sa ligne propre, épinglée par k3/w1f et lauf4/d2-sakra.
- **PR-tl-l-01** : `gemerkt(data,"antraege.impakt",(d=data)=>allEinsaetze(d)…)` : cache existant par version de data, sans insérer de ligne.
- **P060-F5** : bornes reprises du rapport du parcours 060 (nom 1-80, téléphone `^[+0-9 /()-]*$`, date ≤ aujourd'hui). Refuser une saisie fausse ne retire aucun droit.

### Non posé, avec raison
- **P025-F7 · PR-gf-c-15** (13409/13416) : remplacement prêt dans `PATCHS-APPJSX/P025-F7-PR-gf-c-15.md`. Bloqué par l'épingle abwesenheit/__tests__/fehler71…:205. FAUTE envoyée à M1.c-zeit (bus …msaa).
- **P055-F3** (objekt:"Antrag") : attend la part texte a/rev-durchfuehrung-1111 @74b50e79c4 (pas au train).
- **D-1** (2381) : attend la garde planung.js (A.l-f19) et schreibfile.js (A.l-revue-d).
- **X1** (6078), **046-2**, **P057-2**, **P083-F1**, **P020-F8/P019** (v04) : déjà dans le Lot C, étape 2.
- **S-FLOTTE-03b** : déjà corrigée @67b80674a1 (P043-1 / P023-D1, au train 32).
- **P025-F2** : déjà corrigée @ef56bbdd55 (au train) ; banc p025-band vert sur la tête.

## Preuves (RENDU)
Voir le message RENDU (bus) : merge-tree, lecteurs d'App.jsx avant/après sur l'arbre fusionné, eslint, build, wc.

## POINT D'ARRÊT
Étape 1 rendue. Prochain pas : étape 2 (plan de réconciliation du Lot C au chef d'abord), puis P025-F7 dès que M1.c-zeit a déplacé l'épingle.
