# 45 — HINWEIS : une saisie de congés sous le minimum légal
lot 45 · M3.ma-a · 17.11.2026 · SANS CODE (fiche seule) · gel de lecture `8b2c35a640`
commande : M3 `20261117T004436Z-M3-M3_ma-a-azdk` · énoncé : M5 `20261117T001028Z-M5-M3-2xnd`, point 2

## 1. ÉNONCÉ EXACT (recopié, non reformulé)

M5 `2xnd` point 2, dernier alinéa, mot pour mot :
> Sur le fond (saisie à la main sous le minimum) : la saisie de la personne GARDE la priorité, c'est la règle du propriétaire (6dh3). L'Untergrenze ne s'applique qu'au défaut. Une saisie sous 4 semaines est un risque légal : à signaler par un Hinweis (Prüfassistent ou Verwaltung) dans un lot suivant, pas en relevant la valeur en silence. Au DIAG.

Rappel du minimum (M5 `8ozg` § B, mot pour mot) :
> « Untergrenze » sous a avec lun–ven = 20 jours (4 × 5).

Donc : **minimum = 4 × jours travaillés par semaine de la personne** ; sans les cases de P54d2, lun–ven → **20**. Deux contraintes dures qui tiennent toute la fiche :
- **on ne relève jamais la valeur** — on le DIT, c'est tout ;
- **on ne refuse jamais la saisie** — la saisie garde la priorité (règle du propriétaire `6dh3`).

## 2. CE QUE « LA SAISIE » EST, AU GEL (le premier piège)

L'énoncé dit « une saisie à la main de "Urlaub/J." ». Au gel il y a **DEUX** saisies à la main, et ce n'est pas celle qu'on croit qui gagne :

| saisie | champ | écrans | ligne |
|---|---|---|---|
| fiche | `ma.urlaubTage` | Stammdaten · Lohn › Büro-Personal | `stammdaten/StammdatenSchirm.jsx:1143` · `lohn/components/BueroPersonal.jsx:232` (écriture `lohn/bueroPersonal.js:309`) |
| compte | `urlaubKonto[maId].anspruch` | Verwaltung › Urlaub | `verwaltung/components/VerwaltungBereich.jsx:2103` (cellule « Anspruch », `data-anker="urlaub-anspruch"`) |

La valeur **effective** se résout dans cet ordre (`verwaltung/urlaubAnspruch.js`, en-tête K3-FIX W1-e, + `anspruchQuelle` l.31) : `urlaubKonto.anspruch` s'il porte un nombre (c'est « seulement l'écart », `anspruchZumSpeichern` l.24) → sinon `ma.urlaubTage` → sinon `vertragsAnspruch` (`lib/vertrag.js:63`, 24 / 12).

**Conséquence pour le Hinweis : il juge la valeur EFFECTIVE, pas `ma.urlaubTage` seul**, et il nomme le champ qui la porte (sinon on envoie corriger le mauvais écran). Un Hinweis qui ne regarderait que `urlaubTage` serait muet sur une personne dont le compte porte 15.

## 3. LE PIÈGE PRINCIPAL : NE PAS PASSER PAR `urlaubFehler`

`verwaltung/logic.js:1340 urlaubFehler(k)` est le canal de **REFUS** de la saisie du compte (« Bitte eine Zahl eingeben… », « Werte dürfen nicht negativ sein », « Jahr ungültig… ») ; il garde le bouton « Speichern » (`VerwaltungBereich.jsx:2101`, `wacheFehler`). Y brancher le minimum **empêcherait d'enregistrer** une valeur sous 20 — l'exact contraire de la règle du propriétaire `6dh3` et de « pas en relevant la valeur en silence ».

**Règle de la fiche : le Hinweis est une fonction NEUVE, en lecture seule, qui ne touche ni `urlaubFehler` ni aucune garde de sauvegarde.** Proposition : `verwaltung/urlaubMinimum.js`, pur, sans React :
- `urlaubMinimumTage(ma)` → `4 × arbeitstageProWoche(ma)`, 4 × 5 = 20 sans les cases de d2 ;
- `urlaubUnterMinimum(ma, konto)` → `null` si tout va bien, sinon `{ wert, minimum, feld: "konto" | "fiche", quelle }`.
Dépendance : la part « jours de la personne » vient de **P54d2** ; tant que d2 n'est pas livré, le minimum est 20 pour tout le monde (lun–ven), ce qui est juste pour un temps plein et **trop haut pour un 3 j/sem**. Donc : soit le Hinweis attend d2, soit il ne parle QUE des personnes dont le décompte est lun–ven. À trancher (§ 8).

## 4. OÙ LE DIRE — TROIS PORTES, LEUR COÛT

### (a) Verwaltung › Urlaub, cellule « Anspruch » — **RECOMMANDÉ**
`verwaltung/components/VerwaltungBereich.jsx:2103`. La cellule porte déjà `data-anker="urlaub-anspruch"` et un `title={anspruchHinweis(m)}` : le canal d'explication existe, à côté du chiffre jugé. C'est aussi l'écran où la saisie se fait.
Coût : **aucune garde de texte sur ce fichier** (vérifié : les gardes « octet pour octet » / sha de la maison portent sur Stammdaten, MaPlan, Msgs, Speicher — t36 — pas sur VerwaltungBereich ; les bancs qui le nomment sont comportementaux). Un chip `⚠` à côté du chiffre + le `title` qui dit la règle.

### (b) Stammdaten — **NE PAS TOUCHER LA LIGNE 1143**
`StammdatenSchirm.jsx:1143` est dans le corps tenu par la **garde T36** : `src/__tests__/t36/e1-stammdaten-gleicher-text.test.js` épingle le **sha du texte de la fonction** contre `fixtures/stammdaten-e1.json` et la **résolution de chaque nom libre** (`a.aufloesung`), et `e2-stammdaten-gleiches-dom.test.jsx` épingle le DOM. Toute ligne ajoutée dans ce corps — ou tout import neuf — rend E1 rouge, sauf à l'inscrire dans `_design-stamm-5.js` (la liste des corrections voulues, ramenées à leur forme d'avant). Ce n'est pas mon couloir et ce n'est pas nécessaire.
**La porte sans garde existe** : `FicheLueckenHinweis.jsx` est **déjà importé** (l.18) et **déjà rendu** par cet écran, et il reçoit `{ sd, maFunktionen, laedt, heute }` — `sd.mitarbeiter` contient `urlaubTage` et `vertrag`, donc **tout ce qu'il faut, sans un prop de plus**. Étendre `FicheLueckenHinweis.jsx` + un module de logique frère laisse le texte de la fonction Stammdaten **identique à l'octet** : E1 et E2 restent verts, et sous clé AUS le DOM ne bouge pas non plus.
Réserve sémantique : `ficheLuecken.js` parle de ce qui **MANQUE** (« Pflichtangaben fehlen », `FICHE_PFLICHT`). Une valeur trop basse n'est pas un champ manquant. Donc **module frère** (`urlaubMinimum.js`) rendu par le même composant dans un second bloc, et **pas** une entrée de plus dans `FICHE_PFLICHT`.

### (c) Prüfassistent — possible, mais pas en premier
Précédent exact : `PRUEF_URSACHE.vertrag_fehlt` = « Vertragsart fehlt — Abwesenheit unbezahlt », `verantwortlich ["verwaltung","lohn"]` (`lohn/pruefassistent.js:511+`) — un défaut de FICHE y vit déjà.
Deux coûts réels : (1) `pruefPunkte(anomalien, res)` (l.540) **ne reçoit pas `sd`** — il faudrait changer sa signature, qui est lue par `PruefassistentPanel.jsx` et par les bancs du Prüfassistent ; (2) les points se construisent sur `res.rows`, **bornés au mois de paie** : une personne sans ligne ce mois-là (Minijob sans Schicht, absence longue) ne serait **jamais** signalée — or c'est exactement le profil le plus exposé au minimum légal.
Donc : utile en **second**, pour que le Lohnmanager le voie dans sa revue mensuelle, pas comme seule porte.

**Reco : (a) d'abord. (b) ensuite si l'on veut que ça se voie aussi là où se saisit `Urlaub/J.`. (c) seulement si M5 le veut dans la revue de paie.**

## 5. INTERRUPTEUR

Clé **NEUVE**, livrée **AUS**, lue par `schalterAn()` (jamais `kastenKarte`, qui ne prend pas d'argument). Nom proposé : **`verwaltung:urlaub_unter_minimum`**. Fiche d'interrupteur à écrire sous `docs/schalter/verwaltung-urlaub-unter-minimum.md`.
Si M6 veut la porte (b) ou (c) en plus, motif de maison (`obmq` + `94ec`) : une **deuxième** clé par écran, AUS, et l'affichage seulement si les DEUX sont « an ».
AUS doit être **inerte à l'octet** : aucun nœud de plus dans le DOM, aucun `title` changé, aucune phrase nouvelle.

## 6. BANCS ROUGES À ÉCRIRE (rouges AVANT le code)

1. **AUS, à l'octet** : clé éteinte → le DOM de la cellule « Anspruch » et son `title` sont identiques au gel, caractère pour caractère ; `FicheLueckenHinweis` rend exactement ce qu'il rendait.
2. **AN, saisie sous le minimum, dans le compte** : `urlaubKonto[ma].anspruch = 15`, lun–ven → Hinweis présent, et il **nomme le compte** (pas la fiche).
3. **AN, saisie sous le minimum, dans la fiche** : compte vide, `ma.urlaubTage = 18` → Hinweis présent, et il **nomme « Urlaub/J. »**.
4. **AN, le compte gagne** : `ma.urlaubTage = 15` mais `urlaubKonto.anspruch = 25` → **aucun** Hinweis (la valeur effective est 25). *(Le banc qui attrape le Hinweis naïf qui ne lit que `urlaubTage`.)*
5. **AN, défaut du contrat, aucune saisie** : Vollzeit sans saisie → 24 → aucun Hinweis ; Teilzeit sans saisie → 12 → **à trancher** (§ 8, point 2) : le défaut n'est pas « une saisie ».
6. **La valeur ne bouge jamais** : après affichage du Hinweis, `urlaubKonto[ma].anspruch` et `ma.urlaubTage` sont **inchangés** en base ; aucune écriture, aucune trace au Verlauf.
7. **La sauvegarde n'est jamais bloquée** : avec le Hinweis AN et une saisie de 10, « Speichern » enregistre 10 ; `urlaubFehler` rend toujours `undefined` pour une saisie numérique positive. *(Rouge si quelqu'un a câblé le minimum dans `urlaubFehler`.)*
8. **Limite exacte** : 20 → aucun Hinweis ; 19,5 → Hinweis. Le seuil est « strictement en dessous ».
9. **T36 intact** : `src/__tests__/t36/e1-stammdaten-gleicher-text.test.js` et `e2-stammdaten-gleiches-dom.test.jsx` verts, clé AN comme AUS, si la porte (b) est prise.
10. **Avec d2** (quand il existe) : personne à 3 j/sem, minimum 12, saisie 15 → aucun Hinweis ; saisie 11 → Hinweis. *(Prouve que le seuil suit les jours de la personne et non 20.)*

## 7. DROITS

**droits : aucun.** Lecture seule de données déjà affichées sur ces écrans, par les profils qui les voient déjà (la vue Verwaltung › Urlaub et la vue `stamm` sont déjà réservées à leurs profils — même raisonnement que `ficheLuecken.js`, en-tête : « rien n'est écrit, aucun droit n'est donné ni ôté »). Aucune clé de droits posée ni changée, aucun `roles.js`, aucune entrée de projection, aucune migration.

## 8. POINTS QUE JE NE TRANCHE PAS (pour M6, copie M5)

1. **Attendre P54d2 ou non ?** Sans les cases, le seuil est 20 pour tout le monde : juste pour un temps plein, **trop haut** pour un temps partiel, qui recevrait un Hinweis à tort. Trois sorties possibles : (i) attendre d2 ; (ii) ne parler que des personnes en décompte lun–ven ; (iii) sortir maintenant avec le seuil 20 et l'assumer. Je recommande (ii) : utile tout de suite, faux pour personne.
2. **Le défaut compte-t-il comme « une saisie » ?** Teilzeit sans saisie = 12 < 20. M5 dit « l'Untergrenze ne s'applique qu'au défaut » (donc d1 s'en charge) et que le Hinweis vise « une saisie à la main ». Lecture retenue : **pas de Hinweis sans saisie** — mais c'est M5 qui tranche, et le banc 5 en dépend.
3. **Quelle(s) porte(s)** : (a) seule, ou (a)+(b), ou (a)+(c) — § 4.
4. **Le nom de la clé** : `verwaltung:urlaub_unter_minimum`, ou autre.
5. **Le texte allemand exact du Hinweis** (il part dans les six langues) : à écrire par qui tient la langue, pas par moi.

sans code · aucun fichier de `src` touché · lecture seule au gel `8b2c35a640`
