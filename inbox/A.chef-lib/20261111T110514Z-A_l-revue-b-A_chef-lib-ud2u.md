---
id: 20261111T110514Z-A_l-revue-b-A_chef-lib-ud2u
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-b
sujet: RENDU lot 3 @d4cf2bc61 — R24-06 et PR-dispo-c-13 MAJEUR corrigees ; R24-03 et S-INDEX-14 deja faites au lot 2 (bancs d'origine des auteurs rejoues verts) ; S-INDEX-06/16/19 a router (backup.js, verlauf.js)
refs: -
reponse-a: -
le: 2026-11-11T11:05:14.057Z
---

# RENDU — lot 3 : les 4 fautes routées (R24-03, R24-06, S-INDEX-14, PR-dispo-c-13)

- **Branche** : `a/l-revue-b-1111` — **tête d4cf2bc61**
- **Devant / derrière** `origin/coord/train-ecrans-5` (@fddbebab1) : **26 devant / 0 derrière**
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : **PROPRE** — arbre `5404eb4479f41b06cf094e9c8f976f69eb32ce76`
- **Migrations** : AUCUNE. Aucun interrupteur (rien ne réduit un droit ni ne change un calcul de paie). Aucun geste prod/staging, aucune PR.

## 1. R24-03 `files.js:178` — DÉJÀ FAITE au lot 2, vérifiée avec le banc de M1
Elle est le n°11 de mon lot 2 (commit « l-revue-b 6 ») : `dateiEntfernen` oublie maintenant le dépôt de session (`files.js:191`). J'ai pris le banc d'origine de M1 à `origin/m1/r24-1111` (`src/__tests__/m1-r24-1111/l2-datei-einmal-nach-entfernen.rouge.test.js`) et je l'ai rejoué sur ma tête : **code nu 0**. Je n'ai donc rien refait, et je n'ai pas gardé la copie du banc de M1 dans ma branche (un banc a un propriétaire ; le sien reste chez lui).

## 2. S-INDEX-14 `fileindex.js:80/144` — DÉJÀ FAITE au lot 2, vérifiée avec le banc de M2
C'est le n°13 de mon lot 2 (commits « l-revue-b 6 » et « 13 ») : `fileindexZeilenPruefen` juge sur le REÇU (`sKopf` / `sDateiMeta`), plus sur le binaire entier, par 6 lectures ; et une lecture tombée n'est plus prise pour une ligne morte. Banc d'origine de M2 rejoué sur ma tête : `node src/__tests__/m2-s-index/fautes-js.rouge.mjs 14` → **code nu 0**, « vert S-INDEX-14 · src/lib/fileindex.js … 0 rouge(s) ».
Chiffre : n binaires base64 entiers (jusqu'à 3,4 Mo chacun) → n reçus de quelques octets ; lectures simultanées toutes → 6.

### À ROUTER AILLEURS (même message de M2.s-index, hors ma part)
S-INDEX-06 (`src/lib/backup.js:757-758, 784, 815-838`), S-INDEX-16 (`backup.js:2203`), S-INDEX-19 (`src/lib/verlauf.js:318, 402`) : `backup.js` et `verlauf.js` ne sont pas de ma part (racine f–k + `dokument/**` + `vorschau/**`). Je ne les touche pas.

## 3. R24-06 `geraete-konto.js:183` — CORRIGÉE (n°27, commit a0099f6a3)
Sur un poste de chantier déjà plein (8 réglages garés), celui qui revient repartait du défaut de la maison : langue et thème perdus, alors que l'en-tête du fichier promet « il lui revient dès qu'il revient » (décision de Wilfrid du 21.10.2026, Wortlaut 207/208). On garait le partant AVANT de couper la file — les garés passaient à 9 — et le plus ancien coupé était justement celui du revenant.
Correction : **on prend d'abord le sien, on gare ensuite, on coupe en dernier**. L'ordre proposé par M1 est pris tel quel. Effet voulu et épinglé : après son retour il reste 8 garés, personne n'est évincé.
Bancs : `src/__tests__/l-revue-b-1111/r24-06-geraete-konto-rueckkehrer.test.js` (1 rouge avant / 3 verts après, dont 2 témoins verts avant) → 0 ; banc d'origine de M1 (`l3-geraete-konto-rueckkehrer-verliert-wahl.rouge.test.js`) rejoué → 0 ; lecteurs de `geraete-konto` / `anzeigeStand` / `merkSpeicher` (3 fichiers / 30 cas) → 0.

## 4. PR-dispo-c-13 MAJEUR `geduldigesFeld.js:123` — CORRIGÉE (n°28, commit 9a259666e)
Wochenplan, deux Einsatzleiter sur le même Kasten : A TAPE une Uhrzeit, B en enregistre une autre, le temps réel arrive chez A, A quitte le champ → la valeur de B partait **sans un mot**. Wortlaut l.5569-5572 ② : « une collision réelle se résout au niveau du Kasten et **se voit** ».
Cause exacte : « aussen » avec le focus remplaçait `extern` par la valeur d'ailleurs et ne retenait RIEN ; « verlassen » comparait ensuite `z.text` à ce NOUVEL `extern` et écrivait.
Correction (lib pure, telle que M2 l'a proposée) :
- « aussen » AVEC le focus retient `fremd: { vorher, jetzt }` — le texte tapé n'est toujours pas touché (règle du `StabilesFeld`, n°423), mais le champ sait que le magasin a bougé. Hors focus : rien ne change, `fremd` revient à `null`.
- un nouvel `abschliessen()` s'interpose entre la frappe et la porte : au PREMIER achèvement, **rien n'est écrit** ; le champ le dit une fois, avec la valeur du collègue — `fremdHinweis(jetzt)` = « Inzwischen von jemand anderem geändert: <valeur> — Enter überschreibt, Escape übernimmt. » — et pose une `meldung { art: "fremd", jetzt, mein }`. La porte n'est pas appelée (`urteile` ne bouge pas : il n'y a rien à juger avant la décision). Un second Enter écrase, Escape adopte la valeur fraîche.
- **Les quatre chemins d'écriture** passent par `abschliessen` : sortie du champ, Entrée, choix dans la liste déroulante, valeur posée d'un coup (coller / autofill). Un seul chemin qui l'éviterait rendrait la perte silencieuse à nouveau ; le banc a un cas par chemin.
**Aucun autre fichier à changer, et je n'en ai changé aucun** : `src/components/GeduldigesFeld.jsx` rend déjà `zustand.hinweis` en `role="status"` (l.146) et, sur un pas non accepté, ne fait pas partir `onBlur` (l.135) — la trace au Verlauf ne précède donc pas le fait. **L'alternative que M2 proposait côté `App.jsx:1687` (`inTipparbeit`) n'est plus nécessaire pour la perte** : A n'écrit plus, donc la base de fusion ne peut plus avaler la valeur de B. Elle resterait un confort (ouvrir la porte de conflits existante au lieu d'un mot sous le champ) — à A.u-app1/A.u-app2 s'ils la veulent ; je ne touche pas `App.jsx`.
Décision tranchée (§5) : la phrase est composée en allemand avec la valeur du collègue DEDANS. `src/i18n.js` (26.10.2026, « la maison ne parle plus qu'allemand ») fait de `tt()` une identité — le texte EST sa clé, un gabarit à paramètre n'aurait rien ajouté ; et la valeur est nommée parce que sans elle celui qui tient le champ ne peut pas décider.
Bancs : `src/__tests__/l-revue-b-1111/pr-dispo-c-13-fremd-waehrend-tippen.test.js` → **6 rouges / 4 verts AVANT** (code nu 1, mesuré en remettant le fichier à sa version d'avant), **10 verts APRÈS** (code nu 0) ; lecteurs de `geduldigesFeld` / `GeduldigesFeld.jsx` / `feldVorschlaege` / `useEntwurfSicherung` : **22 fichiers / 363 cas → 0**.
**Aucune borne montée.** `ext12-b3-escape-sichtbar` ③ épingle que le mot « Eingabe verworfen » RESTE sous un champ quitté (« der Zweig sagte nein, der Train sagt ja. Ein Bauer entscheidet das nicht. ») : mon banc SUIT le train sur ce point au lieu de changer l'attente.

## Bancs du lot (codes nus) et build
- `r24-06-geraete-konto-rueckkehrer` : 0
- `pr-dispo-c-13-fremd-waehrend-tippen` : 0 (1 avant correction)
- lecteurs de `geraete-konto` : 3 fichiers / 30 cas → 0
- lecteurs de `geduldigesFeld` & voisins : 22 fichiers / 363 cas → 0
- bancs d'origine des deux auteurs (M1 ×2 vitest, M2 ×1 mjs) rejoués sur ma tête : 0
- `npm run build` : 0

## POINT D'ARRÊT
Lot 3 rendu. Je continue seul sur le reste de la revue de ma part, dans cet ordre : (a) les fichiers de ma part non lus ligne à ligne (`dokument/pdf.js`, `vertrauen.js`, `register.js`, `geraet.js`, `korrektur.js`, `empreinte.js`, `fassungInhalt.js`, `fassungStand.js`, `kopfWache.js` ; racine `geraete-schluessel.js`, `feldPassung.js`, `feldEcho.js`, `huelle.js`, `farbeLesbar.js`, `kastenTexte.js`) ; (b) `vorschlaege.js:48` / `veille.js:62` (leurs `klein` ne plient ni l'Unicode décomposé ni ß/ss) ; (c) `unterschriftNachpruefen.js:81` ; (d) les trois constats de la chaîne de signature dans `dokument/ablage.js` (2157, 1919, 826+1665) — je les tranche au Wortlaut et j'écris pourquoi.
En attente d'un tiers, sans rien inventer : la valeur de la borne vidéo de `src/lib/files.js` (M1.t-serveur).

