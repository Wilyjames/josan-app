# LOT GATE-SWEEP-0 — le balayage rejoué

Branche `lot-gate-sweep-0`, posée sur `fonte-train13` = `9092c96f`.
Rendu : `RAPPORTS/lot-gate-sweep-0/RENDU.md`.

## 25.10 — rejeu fait, cause trouvée

**Le compte ne bougeait pas parce que RIEN N'APPELAIT LE REJEU** : `course.mjs` n'est cité
par aucune chaîne, ni par la skill du train, ni par un script npm (mesuré, 0 ligne). La
chaîne refabrique le registre à chaque train, mais régénérer RELIT les mêmes preuves : la
colonne Prüfstand était gelée au 23.10 pendant que les trains 12 et 13 fondaient les
correctifs. Le détecteur de péremption qui aurait dû le dire est aveugle : il n'agit que si
la ligne de preuve porte une `empreinte`, et il y en a **0 sur 483**.

**Mesure.** 28 jours joués, 0 tombé, **65 min** ; registre régénéré 38/38, code de sortie nu 0.
**89 → 49 FAIL.** Décomposé : **32 vrais verts**, **21 cellules qui ont cessé d'être jugées**
(17 RÜCKWEG — le juge dit « je ne sais pas » au lieu de « défaut d'app »), **13 nouveaux**
dont 9 enfin jouables et **4 qui étaient PASS**. Colonne CODE inchangée à **0 rot**.

**Livré :** `src/__tests__/lauf4/gs0-la-garde-ecartee-ne-juge-rien.test.js` (5/5) — une garde
appelée depuis la liste qui l'écarte ne juge rien : `dokumentAblage.korrekturAnfordern` porte
deux verts de droit au registre sur une ligne (`ablage.js:955`) que `ohneWache` neutralise
(`torwache.js:65`). Joué : un `statistiker` sans le droit `dateien` obtient l'écriture.
Remède nommé, PAS posé — il déplace une frontière de droit (propriétaire `lib` = D1).

**Aucune ligne de produit modifiée.** Artefacts du rejeu commis (corpus complet et plus frais
que le socle ; la pose les jette d'un `git checkout` si elle préfère les refabriquer).

**Demandé à la coordination :** le pas de rejeu dans la chaîne, avant le §6, dans cet ordre —
`course.mjs` puis `gate-sweep.test.js`. Coût mesuré 65 min. Et `TABELLEN`/`VERROU`
(`banc-jourjeu.test.js:53`/`:75`) devraient honorer `K2_AUS` comme leurs trois voisins, sinon
le rejeu salit le dépôt quoi qu'on fasse.

---

## 25.10, D3 ③ — les deux RÜCKWEG `unterkunft` (groupes ①×③) : décrits, pas corrigés

`src/__tests__/lauf4/gs0-d3-le-rueckweg-choisit-sa-donnee-chez-le-voisin.test.js` (6/6).
**La garde `clientRequestId` n'est pour rien dans les deux rouges**, et la preuve le dit :
le geste aller rend `clientRequestId: "lauf4:2026-11-28|…"` — la clef est frappée et elle
marche. Les deux cellules étaient **PASS le 23.10** : ce sont deux des quatre reculs du rejeu,
et les deux causes sont maintenant jouées et reproduites au motif exact.

- **`unterkunftRepository.belegen` → `freigeben`** (« Belegung nicht gefunden »).
  `beschreibungenAufloesen` résout `belegungId` AVANT l'adaptateur de la porte, et `satzWaehlen`
  met à plat les `belegungen` de TOUTES les maisons. L'indice « m05 » n'écarte que ce qui peut
  lui répondre (règle juste, écrite dans le fichier) : la Belegung du 27.11, **sans `maId` ni
  lit**, y survit et, dernière du pool, l'emporte — chez **un autre hôte**. L'appel part avec la
  maison de la recette et la Belegung du voisin. Le 23.10 la même Belegung muette était DANS
  `vt2609-uk-02`, donc le dernier candidat était le bon : **le verdict de cette cellule dépend de
  la maison où tombe un enregistrement qui ne sait pas répondre.** Vert et rouge étaient deux
  coups de dé. Clause ② tient le témoin : muette chez l'hôte de la recette, la porte accepte.
- **`unterkunftVertragRepository.anlegen` → `beenden`** (« Vertrag nicht gefunden »).
  `argumenteBauen` tombe en `modus: "objet"` et passe UN objet là où la porte déclare quatre
  positions : `beenden` reçoit l'objet comme `id`. Cause ligne à ligne : `parameterNamen` décline
  à bon droit sur l'enveloppe `sSeriell` (`(...a) =>`), et `namenAusDeklaration` rend `null`
  parce que `unterkunft/repository.js` déclare `beenden` **deux fois avec deux arités** —
  `:1272 (id, bis, akteur, grund)` pour la Zuordnung, `:1515 (…, clientRequestId = null)` pour le
  Vertrag, cinquième position **posée par GS① le 24.10 (a821eae5)**. C'est l'interaction ①×③ :
  garde juste, porte juste, lecteur de signature du banc qui ne sait plus lire deux portes sœurs
  homonymes. Clause ⑥ : aux quatre positions, le contrat se clôt (`Beendet`).

**Aucune ligne de produit modifiée**, et deux fausses réparations nommées pour qu'on ne les tente
pas : retirer `clientRequestId = null` de la ligne 1515 rouvrirait le défaut du groupe ① ;
renommer une des deux portes sœurs pour arranger l'instrument serait la même faute à l'envers.
**Propriétaire du remède : K2** (`banc/aufrufer.mjs`), classe C du §2, aux deux endroits nommés
dans l'en-tête du banc ; pour le premier, le monde a sa part (**K3** : la Belegung du 27.11 n'a
ni `maId` ni lit). La décision reste à la coordination.

## 25.10, D3 ④ — `verwaltungRepository.urlaubSpeichern` DOUBLE CLICK + IDEMPOTENCE : **vrai défaut d'app, corrigé**

`src/__tests__/lauf4/gs0-d3-un-champ-intouche-desarme-la-garde-du-double-clic.test.js` (6/6).
Témoin sur la base : **3 rouges (①③⑥), 3 verts** ; avec le correctif, 6/6. Les 13 bancs de la
maison qui jouent cette porte : **405 tests verts**, aucun recul.

La garde contre le double départ existait (train 4, D1, 17.10, BUGS-947, `repository.js:2079`)
et visait ce chiffre exact (« 30 -> 32 »). Elle ne fermait jamais, parce que les deux fonctions
lisent la même saisie autrement : `feld` la lit comme une **différence** (avec `basis`, un champ
intouché laisse passer la valeur fraîche — dessin du 03.09, juste), `zielErreicht` la lisait
comme un **absolu**. Geste du 27.11 : `genommen: 6`, `basis.genommen: 6`, compte frais à 0 →
`feld` écrit 0 (correct) et `zielErreicht` comparait 6 à 0 : jamais atteint. **Un seul champ
intouché désarmait la garde pour les trois**, et la différence des autres se ré-appliquait à
chaque départ du même formulaire : 28 → 30 → **32**, deux jours de congé par clic.

Correctif : trois lignes dans `zielErreicht` — un champ auquel personne n'a touché
(`saisie === basis`) n'a aucune cible à atteindre, il est arrivé par construction. Le dessin de
`basis` n'est pas effleuré : un champ vraiment modifié reste jugé sur la valeur fraîche
(clause ④, deux onglets). Pas de clef `clientRequestId` ici : la maison avait déjà écrit sa
réponse à ce cas (« Une repetition DELIBEREE du meme chiffre ne change rien non plus : il y est
deja ») — elle était fausse, elle devient vraie.
**Les deux cellules devraient verdir au prochain rejeu** (le joueur rejoue avec le même `basis`) ;
si elles ne verdissent pas, le joueur rafraîchit `basis` entre les deux appels et la cellule
passe à K2 — la mesure tranchera, pas moi.

## 25.10, D3 ⑤ — `aktenRepository.konsolidieren` LIVE RIGHT REMOVED : la porte a raison

`src/__tests__/lauf4/gs0-d3-un-droit-retire-apres-la-construction-ne-retire-rien.test.js` (5/5).
**Aucune ligne de produit modifiée.**

La garde existe (`projekte/repository.js:255`) et c'est l'idiome posé le 18.10 pour cette porte
même : *absent = l'ambiant, nommé = ce qui est nommé*. Mesuré dans les trois sens : surcharge
**nommée** → refus ; champ **absent** → la porte lit l'ambiant → refus ; `schreibRechte: null`
**nommé** → la porte juge la matrice d'usine (`akte` ouvert aux quinze, `roles.js:1586`) et écrit.
Et c'est le troisième chemin que le banc emprunte : le contrôle rejoue `k.built`, construit AVANT
`setSchreibRechteAktuell` (clause ④ : l'ordre des deux lignes de `pruefer.mjs`, et le champ de
session qui lit l'ambiant à la construction, `aufrufer.mjs`). **Le retrait n'atteint jamais la
porte.** Le retrait lui-même est bien formé (clause ⑤ : le reste n'est pas vide, donc pas de
repli « surcharge inexploitable »).

Remède chez **M4/K12** (`banc/pruefer.mjs` : reconstruire les arguments après le retrait, comme
WRONG ACTOR reconstruit déjà sous une autre session) ou chez **K2** (`banc/aufrufer.mjs` : lire le
champ de session paresseusement, à l'appel). **Fausse réparation nommée :** passer la porte de
`=== undefined` à `== null` rendrait inatteignable le cas « aucune surcharge posée » et effacerait
le correctif du 18.10 en croyant le prolonger. Toute porte qui reçoit `schreibRechte` comme champ
de session est exposée au même décalage — la famille se mesure au rejeu, pas par déduction.

## 25.10, D3 ⑥ — deux portes dont tout le travail de cloche est un RETRAIT

`src/__tests__/lauf4/gs0-d3-une-cloche-retiree-par-le-geste-nest-pas-une-cloche-absente.test.js`
(4/4). **Aucune ligne de produit modifiée.**

`dokumentregisterZeigerRepository.vorschlagBestaetigen` et
`durchfuehrungRepository.alleDurchgefuehrt` : « aucun avis n'est parti », colonne CODE verte.
La ligne que le balayage cite pour preuve d'avis est un `zurueckziehen` dans les deux cas
(`registerRepository.js:150`, `durchfuehrung/repository.js:65`) — « l'avis existe » et « un avis
PART » ne sont pas la même mesure, deux verdicts sous un même mot (LOI ㉖). Le contrôle lit
`neueMeldungen` (`sandkasten.mjs:370`), la différence de la boîte PAR IDENTIFIANT, en ne
parcourant que `nach` : une entrée qui DISPARAÎT n'est jamais regardée. Joué : la question est
dans la boîte, la réponse la retire, la boîte perd une entrée — et le contrôle voit `[]`.

Le retrait EST le travail de ces deux portes, et la maison l'écrit en clair : « C'est par sa
disparition que le lecteur l'apprend » (`registerRepository.js:487`) et « §11.1 : l'émetteur
RETIRE sa cloche quand le fait est réglé » (étalon n°184). Leur faire envoyer un avis pour verdir
ajouterait une cloche que personne n'a demandée et déferait deux doctrines écrites.
Troisième cas de la même famille après `verwaltungRepository.mitarbeiterEntfernt`.
Le contrôle sait déjà voir un changement sous un id connu (`wieder: true`) ; il lui manque le
signe opposé. **Propriétaire : M4/K12** (`banc/pruefer.mjs`, `banc/sandkasten.mjs`), classe C.

**État D3 : 19 des 28 cellules ont un verdict.** Restent 9 — `zeigerSetzenViele` RÜCKWEG,
`zeigerWiederOeffnen` NOTIF, `fahrgemeinschaften.durchgefuehrtSetzen` RÜCKWEG,
`fahrgemeinschaften.empfangBestaetigen` NOTIF, `koordination.entscheidungAblehnen` RÜCKWEG,
`projekteRepository.anlegen` NOTIF, `qmFreigabeRepository.freigabeErteilen` AUDIT,
`todoRepository.aufgabeErinnerungenSenden` RÜCKWEG, `unterkunftRepository.freigeben` NOTIF.

## 25.10, D3 ⑦ — deux RÜCKWEG rouges pour la trace qu'ils gardent exprès

`src/__tests__/lauf4/gs0-d3-la-trace-que-le-rueckweg-garde-expres.test.js` (4/4).
**Aucune ligne de produit modifiée** — et surtout pas ces deux-là.

`dokumentregisterZeigerRepository.zeigerSetzenViele` et
`koordinationRepository.entscheidungAblehnen` : dans les deux preuves l'inverse a **réussi**
(`mesure.ergebnis: "ok"`), et le seul écart relevé est ce que l'inverse écrit **par doctrine** —
`geschlossenAm/geschlossenVon/grund` pour la clôture d'un Zeiger (« le lien se CLÔT avec son
motif, il ne s'efface pas »), `zurueckgezogen/zurueckGrund/zurueckVon/zurueckAm` pour la reprise
d'un refus (la ligne reste lisible). Joué : l'écart mesuré est **exactement** ces champs, pas un
de plus.

Le contrôle dit lui-même que cette trace n'est pas un écart — *quand le geste déclare ses
lecteurs* : « La trace que le Rückweg garde exprès (corbeille, n°430 ; la décision reprise,
`gepruefetZurueck`) n'est pas un écart. Sans lecteur, on retombe sur le footprint du magasin, plus
strict. » Or les **deux** gestes déclarent `lesen: []`. Ce n'est donc ni la porte ni le contrôle :
c'est la **fiche** qui ne nomme pas le lecteur de son écran. **Propriétaire : M4** (le registre
des gestes / le Drehbuch) — nommer le lecteur, et les deux cellules se jugeront « comme l'écran le
relit ». Effacer la trace pour verdir serait éteindre une clause pour verdir.

**État D3 : 21 des 28 cellules ont un verdict.** Restent 7 — `zeigerWiederOeffnen` NOTIF,
`fahrgemeinschaften.durchgefuehrtSetzen` RÜCKWEG, `fahrgemeinschaften.empfangBestaetigen` NOTIF,
`projekteRepository.anlegen` NOTIF, `qmFreigabeRepository.freigabeErteilen` AUDIT,
`todoRepository.aufgabeErinnerungenSenden` RÜCKWEG, `unterkunftRepository.freigeben` NOTIF.

## 25.10, D3 ⑧ — trois boîtes silencieuses, trois raisons, aucun défaut de produit

`src/__tests__/lauf4/gs0-d3-trois-boites-silencieuses-trois-raisons.test.js` (4/4).
**Aucune ligne de produit modifiée.**

- **`unterkunftRepository.freigeben`** (12-02:77) : l'avis de sortie est adressé `ma:<maId>` et
  la porte le garde derrière `if (b.maId)`. La preuve nomme la Belegung jouée —
  `aufruf.objekt.belegungId = "0cff3e52…"`, **la Belegung du 27.11 sans `maId` ni lit**, celle-là
  même que le banc D3 ③ a trouvée au cœur du RÜCKWEG de `belegen`. **Les deux cellules ont une
  seule racine** : l'adaptateur résout la phrase sur la collection mise à plat de toutes les
  maisons et tombe sur l'enregistrement qui ne répond à aucun indice. Témoin joué : la même porte,
  une Belegung AVEC son homme → l'avis part chez lui. Propriétaire **K2** (+ **K3** pour le monde).
- **`fahrgemeinschaften.empfangBestaetigen`** (12-09:44) : garde `fg.fahrer.maId !== maId` — on ne
  se sonne pas soi-même. Joué dans les deux sens : le conducteur pour lui-même ne sonne personne,
  un passager sonne le conducteur. Le contrôle sait déjà rendre « rien d'éprouvé » quand les avis
  déclarés sont tous CONDITIONNELS ; il faut que la fiche déclare la condition. Propriétaire **M4**.
- **`projekteRepository.anlegen`** (11-27:295) : son corps (l.321-373) ne porte **aucun** appel
  d'avis ; la cellule NOTIFICATION du registre cite `zeile: 532`, qui est dans `varianteAnnehmen`
  (l.507+). Le vert de la colonne CODE est une **misattribution** — la cellule aurait dû être N0,
  donc PASS. Propriétaire : le balayage (`scripts/v10/gardes/gate-sweep.mjs`, colonne CODE de
  NOTIFICATION), hors §3 : **à signer par la coordination, je ne lui invente pas de lot.**

**État D3 : 24 des 28 cellules ont un verdict.** Restent 4 — `zeigerWiederOeffnen` NOTIF,
`fahrgemeinschaften.durchgefuehrtSetzen` RÜCKWEG, `qmFreigabeRepository.freigabeErteilen` AUDIT,
`todoRepository.aufgabeErinnerungenSenden` RÜCKWEG.

## 25.10, D3 ⑨ — `qmFreigabeRepository.freigabeErteilen` AUDIT : un rouge qui doit rester nommé

`src/__tests__/lauf4/gs0-d3-un-role-avec-un-suffixe-passe-pour-une-personne.test.js` (4/4).
**Aucune ligne de produit modifiée.**

Le juge garde ce rouge exprès (`banc/pruefer.mjs:124-128`) et il a raison ; ce banc ne le dément
pas, il en mesure les trois morceaux. ① Le geste passe `"von":"Qualitätsmanagement VT2609"`
(`kontrollen.mjs`) : le libellé du profil `qm` (`roles.js:42`) suivi du nom de la campagne — même
forme que le `"wer":"Fuhrpark-Manager"` déjà relevé. ② `akteurPerson` (`lib/verlauf.js:161-179`)
n'écarte qu'un mot de rôle **EXACT** (`ROLLEN_WORTE`) : « Qualitätsmanagement » est écarté,
« Qualitätsmanagement VT2609 » passe. Joué dans les trois cas (rôle suffixé → au journal ; mot
exact → la session ; personne → la personne). ③ Le nom ATTENDU est fabriqué par le banc —
« Le QM n'a pas de fiche dans le monde VT2609 : son nom est celui de son compte »
(`banc/akteure.mjs:46-47`). Les deux côtés sont des rôles : il n'y a pas d'homme, le QM est joué
par un **compte de rôle**.

Ce qui se décide et que je ne décide pas : faire écarter un libellé de rôle **avec suffixe**
déplacerait une frontière dans `lib/verlauf.js` (propriétaire `lib` = **D1**) et toucherait les
vingt modules qui journalisent ; et même écarté, la signature retomberait sur la session, le même
compte de rôle. **La vraie question est de produit : que signe un compte de rôle ?** La maison ne
l'a, à ma lecture, jamais écrit. Ce qui se corrige sans décision, et que je nomme sans le prendre :
que le geste cesse de passer un rôle comme auteur (**K2**), et que le monde porte une personne pour
le QM si la maison veut une signature (**K3**).

**État D3 : 25 des 28 cellules ont un verdict.** Restent 3, non encore instruites —
`dokumentregisterZeigerRepository.zeigerWiederOeffnen` NOTIF (12-04:535),
`fahrgemeinschaftenRepository.durchgefuehrtSetzen` RÜCKWEG (11-28:682, « Fahrgemeinschaft nicht
gefunden » — probablement la même résolution de phrase que D3 ③),
`todoRepository.aufgabeErinnerungenSenden` RÜCKWEG (12-08:203, « keine Erinnerung offen »).

## 25.10, D3 ⑩ — `zeigerWiederOeffnen` NOTIF : l'avis EST parti, la différence ne le voit pas

`src/__tests__/lauf4/gs0-d3-un-avis-reposes-sous-son-propre-id-est-invisible-a-la-difference.test.js`
(4/4). **Aucune ligne de produit modifiée.**

La preuve se contredit dans sa propre ligne : le motif dit « aucun avis n'est parti », et le
RETOUR du geste porte l'avis en entier — `meldung: { id: "dokumentregister_zeiger:geoeffnet:…",
an: "dispo:verwaltung", titel: "Zurückgenommene Zuordnung wurde wieder geöffnet" }`, avec
`frage: null` (juste : `zeiger.bestaetigt` est `true`, et le correctif T10 ne vise que la
proposition NON confirmée). Le contrôle ne lit que la DIFFÉRENCE de la boîte (`neueMeldungen`),
et l'id de cette cloche est **déterministe** : quand la boîte la portait déjà à l'identique, la
reposer ne change rien — « reposer deux fois ne sonne qu'une fois » (règle 19).
Joué : premier aller-retour → la différence voit la cloche ; second → la porte rend encore son
avis, la boîte le porte toujours, et la différence est **vide**. Le motif du rejeu, reproduit.

Le remède est dans l'instrument : les portes RENDENT le sort de leur avis depuis le 23.10
(« ET ELLE REND LE SORT DE L AVIS … l emetteur ne pouvait pas savoir si l avis etait parti »,
`verwaltung/repository.js:53`), et le contrôle jette le retour. **Propriétaire : M4/K12**
(`banc/pruefer.mjs`, `banc/sandkasten.mjs`), classe C. **Ne pas rendre l'id unique par appel** :
c'est lui qui empêche la boîte de s'empiler.

**État D3 : 26 des 28 cellules ont un verdict.** Restent 2 —
`fahrgemeinschaftenRepository.durchgefuehrtSetzen` RÜCKWEG (11-28:682) et
`todoRepository.aufgabeErinnerungenSenden` RÜCKWEG (12-08:203).

## 25.10, D3 ⑪ — les deux derniers RÜCKWEG : deux phrases que le résolveur ne sait pas lire

`src/__tests__/lauf4/gs0-d3-deux-phrases-que-le-resolveur-ne-sait-pas-lire.test.js` (4/4).
**Aucune ligne de produit modifiée.**

Dans les deux cas l'aller a réussi et c'est l'appel de l'INVERSE qui se fait refuser, parce que
la recette décrit sa donnée au lieu de la porter :
- **`todoRepository.aufgabeErinnerungenSenden`** — `aufgabeId: "{id de l'Aufgabe du Lohn échue le
  07.12.}"`. `listeDerTor` essaie `uebersicht` EN PREMIER, et `todo/repository.js:64` dit
  `async uebersicht() { return koordinationRepository.uebersicht(); }` : le champ `aufgabeId`
  reçoit l'identifiant d'un enregistrement de **koordination**, et la porte sœur répond à juste
  titre « keine Erinnerung offen ». C'est mot pour mot la cause que l'auteur du résolveur avait
  déjà nommée pour `unterkunftRepository.nachfassBestaetigen`.
- **`fahrgemeinschaftenRepository.durchgefuehrtSetzen`** — `id: "{id de la Fahrgemeinschaft
  Bestätigt VT2609-B01 Frankfurt du 2026-11-28 (m03 + m04 + m05)}"`. Des quatre indices du
  résolveur (homme, chantier, montant, nom cité), l'indice d'homme est **inerte** sur une
  Fahrgemeinschaft (GS③ a essayé de l'armer et a retiré l'essai après mesure), et la date comme
  le statut n'ont aucun lecteur. Joué : sur un parc à deux Fahrgemeinschaften du même chantier,
  le résolveur prend **l'autre**. Témoin : la porte accepte parfaitement l'identifiant décrit, et
  refuse à juste titre ce qui n'est pas une Fahrgemeinschaft.

Les deux remèdes sont chez **K2** (`banc/aufrufer.mjs`) et aucun n'est d'une ligne : choisir la
méthode de lecture d'après le CHAMP résolu (ou la déclarer en fiche) ; savoir lire une date et un
statut. Un **injouable nommé** vaudrait mieux que ces deux rouges.

---

# D3 TERMINÉ — **28 des 28 cellules ont un verdict**

**Corrections de produit (2 défauts d'app réels, bancs rouges d'abord, témoins sur la base) :**
la clef `clientRequestId` portée par l'écran sur trois composants `unterkunft` + le journal qui
nommait un rôle au lieu d'une personne (`FuhrparkBereich.jsx`, `App.jsx` 1:1) — et
`urlaubSpeichern`, où un champ intouché désarmait la garde du double clic (deux jours de congé par
clic, 405 tests de la maison verts après).
**Tout le reste est instruit et nommé, sans toucher au produit** : 26 cellules dont les causes se
répartissent entre **K2** (résolution des phrases, ordre des méthodes de lecture, gestes qui
portent un rôle comme auteur), **M4/K12** (le contrôle ⑩ aveugle au retrait et au repost ; les
arguments rejoués avant le retrait du droit ; les fiches sans `lesen` ni condition déclarée),
**K3** (le monde : une Belegung sans `maId`, pas de personne pour le QM), le **balayage lui-même**
(une cellule NOTIFICATION attribuée à la mauvaise porte) et **une décision de produit** que la
maison n'a jamais écrite (que signe un compte de rôle ?).

---

# D1 — 10 cellules, instruction en cours

## 25.10, D1 ① — `dokumentAblage.papierLnAnlegen` DOUBLE CLICK : un faux rouge, à un caractère près

`src/__tests__/lauf4/gs0-d1-un-caractere-de-moins-et-l-identifiant-nest-plus-un-identifiant.test.js`
(4/4). **Aucune ligne de produit modifiée.**

La preuve se contredit dans sa propre ligne : DOUBLE CLICK **FAIL** (« deux appels en vol
n'égalent pas un appel : `state:dokumente[3].wurzel : "dok-e858eug" → "dok-x0lg4mo"` ») et
IDEMPOTENCE **PASS** (« rejoué, rien ne double »), même geste, même scan, même porte. L'écart
annoncé n'est pas un doublon : ce sont **deux identifiants tirés au sort**.

Le contrôle compare l'état d'**un** appel (`k.nach`, le geste du jour) à celui de **deux** appels
rejoués depuis `k.vor` — deux EXÉCUTIONS distinctes, donc deux `"dok-" + uid()` différents par
construction. `kanonisch` est là pour neutraliser cela, et il échoue à **un caractère** :
`ID_WERT` exige au moins douze caractères, `uid()` en rend sept (`format.js:308`), donc
`"dok-" + uid()` = **onze** → non canonisé, tandis que `"dokr-" + uid()` = douze → canonisé.
Mesuré dans le banc sur `kanonisch` lui-même. Seconde sortie : `uid()` est du base-36 et peut ne
porter aucun chiffre, que `ID_WERT` exige aussi.

La porte est juste et le banc la joue : deux appels EN VOL sur le même scan déposent **un seul**
Papier-LN (`wiederholung: true` sur l'autre), l'export est sérialisé, l'empreinte SHA-256 est bien
pesée — **il n'y a pas de course à réparer**. Propriétaire : **M4/K12** (`banc/sandkasten.mjs`, le
seuil ; ou mieux, la comparaison d'un contrôle qui met en regard deux exécutions).
**Ne pas rallonger `uid()`** pour plaire à une expression régulière de l'instrument.
Toute porte qui frappe un id de moins de douze caractères est exposée au même seuil — cela se
vérifie sans rejouer, il suffit de compter.

## 25.10, D1 ② — `backup.backupWiederherstellen` GOOD ACTOR : « refusé au BON acteur »

`src/__tests__/lauf4/gs0-d1-le-droit-se-demande-a-la-porte-et-l-adaptateur-ne-le-passe-pas.test.js`
(4/4). **Aucune ligne de produit modifiée.**

Le motif se contredit tout seul : l'acteur joué EST le master et le refus dit « seul le master
peut ». La porte n'a jamais su qui l'appelait. Depuis le **17.10 (BUGS-947 · train 4, W1)**,
`lib/backup.js:1042` demande le rôle à CHAQUE appel — « Le bouton peut se cacher, le magasin doit
refuser » — et `nurMaster(rolle)` est la première ligne du corps, avec `rolle = null` par défaut.
Or l'adaptateur du banc (`aufrufer.mjs:1752`) est
`registerTor("obj", ["schnappschuss", "wer"], { sitzung: { wer: "name" }, … })` : **`rolle` n'y est
pas**. La porte reçoit `null` et refuse ; le refus est fabriqué par le banc.

Joué dans les trois sens : sans `rolle` → refus du droit ; avec `rolle: "master"` → la garde du
droit se taît et c'est la garde suivante (la photo) qui parle ; avec `rolle: "lohn"` → refus, comme
il se doit. Remède d'une ligne chez **K2** : `registerTor` traite déjà une source de session
`"drole"` (`aufrufer.mjs:605`), et `projekteRepository.varianteAnnehmen` s'en sert trente lignes
plus haut — il suffit d'ajouter `"rolle"` aux champs et `rolle: "drole"` à `sitzung`.
**Fausse réparation nommée :** remettre `rolle` à l'ambiant dans la porte referait le défaut que le
17.10 a fermé — le magasin se remettrait à croire l'écran.
Les deux portes sœurs du même fichier portent le même `nurMaster(rolle)` ; je ne les joue pas, mais
cela se vérifie sans rejouer.

## 25.10, D1 ③ — les deux cellules de `kraftstoffRepository.einreichen`

`src/__tests__/lauf4/gs0-d1-le-motif-sappelle-motiv-et-le-verrou-tuev-veut-un-fahrzeugid.test.js`
(4/4). **Aucune ligne de produit modifiée.**

- **AUDIT** (12-02:32) : la `mesure` de la cellule montre que le journal EST là
  (`anfrage_eingereicht`, `akteur: "Lukas Brandt"`, `grund: null`). Le contrôle lit
  `(k.geste.eingabe || {}).grund` **en dur** et exige ce champ dans la colonne `grund` du journal
  dès que MISSING REASON est verte — or cette colonne est verte **pour un autre champ** : son beleg
  est `const motivF = motivFehler(anfrage);`, et le motif de cette porte est **`motiv`** (liste
  fermée, clause 419 ③). Le même fichier du banc possède déjà `MOTIF_FELDER` (qui liste `motiv`) et
  s'en sert pour MISSING REASON, pas pour AUDIT. De plus le `grund` du geste est l'**étiquette du
  scénario** (« … → refus »), que la porte range comme texte libre et ne journalise pas.
  Propriétaire **M4/K12**.
- **NOTIFICATION** (12-03:33) : la preuve dit `erwartet: "refus"`, `erhalten: "ok"` — **la porte n'a
  pas refusé**, et l'avis mesuré est l'avis normal d'une demande acceptée. Le refus attendu est
  nommé par la fiche (« SB-VT 2604 · TÜV abgelaufen seit 03.12.2026 », décision n°11 de Proprietaire) et
  `tuevTor` interroge `tuevSperreVon(anfrage.fahrzeugId)`, qui sort sur `if (!fzId) return null`.
  Le geste nomme la voiture par sa **plaque**, jamais par son identifiant. Joué dans les deux sens :
  avec `fahrzeugId` la porte refuse avec le mot exact de la fiche ; avec la seule plaque elle
  accepte, et elle a raison de ne pas deviner. **L'écran passe bien l'identifiant**
  (`KraftstoffAnfrage.jsx:527`) : la production est servie. Propriétaire **K2** (l'adaptateur résout
  la plaque) ou **M4** (la fiche passe `fahrzeugId`).
  **Fausse réparation nommée :** fabriquer un interdit depuis une plaque non résolue refuserait du
  carburant sur un doute — ce que le commentaire de `tuevSperreVon` refuse explicitement.

## 25.10, D1 ④ — `writeWeekZusammengefuehrt` AUDIT : une trace conditionnelle n'est pas une trace absente

`src/__tests__/lauf4/gs0-d1-une-trace-conditionnelle-nest-pas-une-trace-absente.test.js` (4/4).
**Aucune ligne de produit modifiée.**

Le corps de la porte PORTE bien son `logEreignis({ aktion: "plan_zusammengefuehrt" })`
(`planung.js:946`) — d'où la colonne CODE verte. Mais la trace est **sous condition**, et la maison
écrit laquelle juste au-dessus : « LA TRACE, seulement quand il s'est VRAIMENT passé quelque chose
entre deux personnes : une semaine enregistrée sans que le serveur ait bougé ne raconte rien (le
journal se remplirait toutes les 400 ms de frappe). » Le banc joue UN acteur : rien ne bouge, rien
à tracer. Joué dans les deux sens : une sauvegarde seule écrit la semaine et ne trace rien ; une
**vraie fusion à deux** (ma base, le serveur qui a bougé) écrit la ligne. La porte sait tracer ; ce
qu'elle refuse, c'est de tracer un non-événement.

Le manque est dans le contrôle, et il a déjà son frère : NOTIFICATION sait rendre « rien
d'éprouvé » quand les avis déclarés d'une porte sont tous **conditionnels** ; **AUDIT n'a aucune
branche équivalente** (clause ④ : son `FAIL "aucune entrée au journal"` dès que le journal est
vide, et pas une mention de condition dans tout le corps). Il lui faut la même déclaration en
fiche et le même NICHT_SPIELBAR. Propriétaire **M4/K12**.
**Fausse réparation nommée :** tracer chaque sauvegarde noierait les vraies fusions sous la frappe.

**État D1 : 6 des 10 cellules ont un verdict** (dont les deux `korrekturAnfordern`, instruites dès
le premier banc du lot : le nom est écarté dans les DEUX gardes de `ablage.js` et la frontière de
droit reste une **décision de produit**, non prise). Restent 3 — `lohnExportRepository.hinterlegen`
IDEMPOTENCE, `dokumentAblage.nachfuehren` IDEMPOTENCE,
`nichtkonformitaetenRepository.erklaerungZurueckziehen` NOTIFICATION.

## 25.10, D1 ⑤ — `lohnExportRepository.hinterlegen` IDEMPOTENCE : une porte qui versionne, sans code pour le dire

`src/__tests__/lauf4/gs0-d1-une-porte-qui-versionne-na-pas-de-code-pour-l-idempotence.test.js`
(4/4). **Aucune ligne de produit modifiée.**

Le registre décrit la MÊME porte de deux façons dans deux colonnes voisines : DOUBLE CLICK porte
le code **D5** (« un second clic est une seconde sortie réelle, qui doit sa ligne » — et le contrôle
rend alors NICHT_SPIELBAR), tandis qu'IDEMPOTENCE est **`gruen` sans code**. La fiche, elle, décrit
le versionnement en entier. Joué : deux dépôts du même export laissent **une** pièce `aktuell` et
**une** `archiviert`, chaînées par `ersetzt`/`ersetztDurch`. Ce n'est pas un doublon : c'est la
pièce du second export, avec sa somme de contrôle, qui remplace la première **et garde la trace de
ce qu'elle remplace**.

Ce qui manque : le vocabulaire du balayage a `D5` pour DOUBLE CLICK et **rien** pour IDEMPOTENCE —
son seul code, `I0`, dit « une répétition remplace, elle n'empile rien », ce qui est faux ici. Et
le contrôle IDEMPOTENCE **n'a aucune branche de code** (clause ④ : son corps, borné à la méthode
suivante, ne porte pas un `if (s.code)` là où AUDIT et DOUBLE CLICK en ont un). Une porte qui
versionne par dessein ne peut donc pas être jugée honnêtement, quoi que la fiche déclare.
Propriétaires : le **balayage** (vocabulaire de la colonne IDEMPOTENCE) et **M4/K12** (la branche
manquante). **Fausse réparation nommée :** rendre `hinterlegen` idempotente effacerait la pièce
qu'un second export remplace, et avec elle la preuve de ce qui est parti au comptable.

Même anomalie de structure sur `dokumentAblage.nachfuehren` : code **D2** en DOUBLE CLICK, `gruen`
sans code en IDEMPOTENCE (lu au registre, clause ④). Son écart propre n'est pas reproduit : sa
cellule **reste à instruire**.

**État D1 : 7 des 10 cellules ont un verdict.** Restent 2 — `dokumentAblage.nachfuehren`
IDEMPOTENCE et `nichtkonformitaetenRepository.erklaerungZurueckziehen` NOTIFICATION.

## 25.10, D1 ⑥ — `erklaerungZurueckziehen` NOTIFICATION : la quatrième porte dont la cloche se retire

`src/__tests__/lauf4/gs0-d1-la-quatrieme-porte-dont-la-cloche-se-retire.test.js` (4/4).
**Aucune ligne de produit modifiée.**

La doctrine est dans l'en-tête de la porte : « Rien ne s'efface : la question reste au dossier,
marquée retirée, avec qui, quand et pourquoi ; **la cloche partie chez la personne est retirée.** »
Son seul geste de cloche est `notificationsRepository.zurueckziehen("nk-erklaerung:<id>")`.
Joué : la demande sonne chez la personne ; le retrait vide la boîte de cette cloche ; la question
RESTE au dossier avec `zurueckgezogenAm` et son motif ; et ce que le contrôle voit est `[]`.

**Quatrième porte de la même famille** après `mitarbeiterEntfernt`, `vorschlagBestaetigen` et
`alleDurchgefuehrt`. Le contrôle lit la différence de la boîte par identifiant en ne parcourant que
l'état d'APRÈS : une entrée qui disparaît n'est jamais regardée. Propriétaire **M4/K12** — la
différence entre « jamais émise » et « émise puis retirée par CE geste ». **Quatre portes la
demandent maintenant.**

**État D1 : 8 des 10 cellules ont un verdict.** Reste 1 à instruire —
`dokumentAblage.nachfuehren` IDEMPOTENCE (son anomalie de structure est déjà relevée en D1 ⑤ ;
son écart propre n'est pas reproduit). Les deux `korrekturAnfordern` sont instruites et **en
attente d'une décision de produit** sur la frontière de droit.

## D1 ⑦ — `dokumentAblage.nachfuehren` IDEMPOTENCE : un dossier nommé seulement en prose ne retrouve pas sa chaîne

**Banc** : `src/__tests__/lauf4/gs0-d1-un-dossier-nomme-seulement-en-prose-ne-retrouve-pas-sa-chaine.test.js` — 4/4.
**Preuve** : `BEWEIS-BANC-2026-12-11.jsonl:86`, geste 52 du drehbuch `2026-12-11.woche3.json`
(`2026-12-11|einsatzleiter|kontrollbogen-vorbereiten|B03#woche3`).

**Le rouge est vrai, et il n'est pas celui de la porte.** `nachfuehren` cherche la chaîne du dossier
par deux clefs et deux seulement (`ablage.js:521`) :

```js
.filter((d) => d.vorlage === vorlage && ((nummer && d.akte === nummer) || kaesten.has(d.baustelle)) && …)
```

Le geste du jour ne nomme ni `akte` ni `baustelle` : `letzte` est toujours `null`, chaque appel repart
à la branche « aucune chaîne » et frappe `"dok-" + uid()`. **Mesuré** : deux appels, deux dossiers,
deux versions 1. Le résultat du geste principal le disait déjà — `art: "angelegt"`, `akte: null`,
`baustelle: null`, `vorgaenger: null`.

**Et la porte EST idempotente — mesuré aussi.** Le même geste, la clef ajoutée, rend `angelegt` puis
**`unveraendert`**, un seul document au magasin. Par l'AKTE comme par le Kasten : la doctrine de la
porte prévoit les deux (« un brouillon posé avant que le dossier n'ait son numéro porte la clé du
Kasten »). Il n'y a rien à réparer au produit : la clef manque à l'**appel**.

**Pourquoi elle manque.** La recette est un clic d'écran (`rezept.schritte: [{ klick:
"kontrolle.vorbereiten" }]`, `quelle: "KontrolleVorbereiten.jsx:451"`) et son `eingabe` est ce que
l'écran AFFICHE : le numéro du dossier n'est que dans la prose de `ansicht: "Akte B03 › Kontrolle
vorbereiten"`. Il ne peut pas en sortir : `aufrufer.mjs` n'a **aucun** adaptateur pour cette porte
(zéro occurrence de `nachfuehren`), l'appel tombe au repli `modus: "objet"` — ce que la preuve
enregistre — et `beschreibungenAufloesen` ne mord que sur une phrase entre chevrons
(`BESCHREIBUNG`, `aufrufer.mjs:2797`).

**Le geste frère, miroir exact.** `2026-12-11|lnb|lnw-nachfuehren|B03-dezember#woche3` (BEWEIS:8)
joue la MÊME porte le MÊME jour avec `akte: "A9001003"` et `baustelle: "VT2609-B03 Karlsruhe"` —
et **sans `vorlage`**. La porte refuse `kein_feldname`, ses trois contrôles tombent en
NICHT_SPIELBAR. Aucune des deux recettes ne compose l'appel de la porte : chacune décrit son écran,
et il leur manque chaque fois l'autre moitié.

**La production, elle, nomme toujours la chaîne.** L'écran ne touche pas la porte, il rend son
brouillon à l'hôte (`onVorbereiten`) et l'hôte nomme la clef : `PhaseCSchirme.jsx:538` passe
`akte: entwurf.akte || kontrollAkte.nummer` **et** `baustellen: kontrollKaesten`. Les **huit**
appelants de cette porte le font, sans exception. Le même hôte pose en plus un verrou en vol que le
banc ne peut pas voir (`kontrollLaeuft`, remis à `false` au `finally`, :554) : un second clic ne fait
rien du tout.

**Propriétaire du remède : K2/K4, la recette** — que le geste nomme `akte` (ou le Kasten) comme
l'hôte le fait, ou qu'un adaptateur `"dokumentAblage.nachfuehren"` tire le numéro de `ansicht`.
**Aucune ligne de produit ne change**, et surtout pas la recherche de chaîne : elle est la clause 235
elle-même (« une Baustelle a UNE Checkliste »).

**Un second constat, d'un autre ordre, qui appartient au balayage.** La maison écrit cette porte
**hors du champ du gate sweep**, et elle écrit pourquoi (`ablage.js:637` et `:1652`) : « le balayage
n'énumère que les objets `…Repository`, et `dokumentAblage` n'en est pas un. » Le joueur l'a pourtant
jouée. Ou le commentaire est périmé (le balayage a grandi), ou l'énumération est allée plus loin que
son périmètre écrit — **je ne tranche pas, c'est K4/la coordination**. La question vaut pour TOUTES
les cases de cet objet, les deux `korrekturAnfordern` comprises.

**Ce que ce banc ne dit pas** : si un écran peut appeler la porte sans AUCUNE des deux clefs. Les
huit appelants passent `akte` ET `baustellen` ; un `akte` nul avec une liste de Kästen vide
doublerait en production, mais je ne l'ai pas rencontré et je ne le fabrique pas.

**État D1 : 10 des 10 cellules ont un verdict. D1 TERMINÉ.**
Deux d'entre elles — les deux `dokumentAblage.korrekturAnfordern` — restent **en attente d'une
décision de produit** sur la frontière de droit, et toutes les cases de cet objet attendent en plus
l'arbitrage de périmètre ci-dessus. Prochaine étape : **D2 (10 cellules)**.

## D2 ① — quatre gestes d'argent qui exigent un motif et ne l'écrivent pas dans la colonne du motif · **DÉFAUT D'APP CORRIGÉ**

**Banc** : `src/__tests__/lauf4/gs0-d2-un-motif-obligatoire-qui-nentre-pas-dans-la-colonne-du-motif.test.js` — 4/4
(**4/4 ROUGES sur la base**, chacun exactement sur la colonne vide).
**Produit** : `src/modules/lohn/azk.js`, `src/modules/lohn/sonderfall.js` — **4 champs ajoutés**.

**Quatre cellules, un seul défaut** (AUDIT, `BEWEIS-BANC-2026-11-26.jsonl`) :

| ligne | porte | motif du contrôle |
|---|---|---|
| :427 | `azkKorrekturRepository.korrigieren` | « le motif « … Übernahme Altkonto … » n'est pas au journal » |
| :716 | `azkKorrekturRepository.zuruecknehmen` | « le motif « … Doppelt erfasst » n'est pas au journal » |
| :453 | `sonderfallRepository.setzen` | « le motif « … Kurzeinsatz vereinbart … » n'est pas au journal » |
| :740 | `sonderfallRepository.aufheben` | « le motif « … Sonderfall irrtümlich gesetzt » n'est pas au journal » |

Chaque fois la mesure montre l'entrée **bien écrite**, au bon domaine, au bon nom — et `grund: null`.

**Les quatre portes exigent le motif** et le disent en propres mots : « Le grund est OBLIGATOIRE »
(`azk.js:79`), « grund OBLIGATOIRE dans les DEUX sens » (`azk.js:24`), « c'est un geste d'ARGENT, donc
il est MOTIVÉ » (`sonderfall.js:7`). Pour `aufheben`, la revue du train 2 (22.10, G1) avait déjà
corrigé l'inverse : « la docstring promettait le motif, la porte ne l'exigeait pas ». Le banc le joue :
sans motif, les quatre refusent.

**Et elles rangeaient le motif ailleurs que dans sa colonne.** Dans `details.grund` et dans `nachher`
— la colonne `grund` de l'entrée restait vide. Or elle existe (`logEreignis`, `verlauf.js:311` en
paramètre, `...(grund ? { grund } : {})` dans l'entrée) et la maison la remplit : **mesuré au 25.10,
178 des 430 appels** de `logEreignis` la nomment au premier niveau. L'écran lui garde une place qui
restait blanche : la ligne dédiée `💬 {e.grund}` (`VerlaufView.jsx:574`) et la colonne « Grund » de
l'export CSV (`csv.js:38`, remplie par `e.grund` à `VerlaufView.jsx:396`) — pour les quatre gestes où
le motif est précisément obligatoire.

**Ce que ce banc NE dit pas, et que j'ai mesuré avant d'écrire** : le motif n'était pas **perdu**.
`verlaufSuchen` (`konsequenzen.js:187`) cherche le texte dans `nachher`, `vorher` et
`JSON.stringify(details)` — on retrouvait l'écriture en tapant son motif, et la clause ④ le joue dans
les deux mondes. Le défaut n'est donc pas une trace absente : c'est le motif rangé **ailleurs** que
là où la maison, l'écran et l'export le cherchent.

**Le correctif** : quatre champs, un par appel à `logEreignis` — `grund: eintrag.grund`,
`grund: marke.grund`, `grund: eintrag.grund`, `grund: clean(grund) || null`. Ni `nachher`, ni
`details`, ni une seule garde ne bougent. **Aucune clause n'est éteinte** : la colonne que la maison
s'est donnée est enfin remplie par les gestes qui l'exigent le plus.

**Non-régression** : `src/modules/lohn/__tests__` entier — **1895 tests, 173 fichiers, tous verts** ;
plus les 16 fichiers du Verlauf (212 tests).

**Et c'est, pour la première fois du lot, un correctif qui devrait VERDIR ses cellules** : le contrôle
lit `e.grund` du journal du geste rejoué, et le geste porte bien son `grund` dans son entrée. Je ne
le joue pas moi-même — le train le dira.

**État D2 : 4 des 10 cellules ont un verdict.**

## D2 ② — les deux portes du verrou, jugées comme si elles écrivaient dedans (CLOSED MONTH)

**Banc** : `src/__tests__/lauf4/gs0-d2-les-deux-portes-du-verrou-jugees-comme-si-elles-ecrivaient-dedans.test.js` — 4/4.
**Preuves** : `BEWEIS-BANC-2026-12-03.jsonl:413` (`bueroRepository.monatOeffnen`) et
`BEWEIS-BANC-2026-12-04.jsonl:450` (`zeitbefundRepository.abrechnungNachtragen`) — le même motif au mot
près : `erwartet: refus / erhalten: ok`, « 2026-12 clos, l'écriture datée de 2026-12 passe »,
`mesure: { monat: "2026-12", … }`.

**CLOSED MONTH pose la bonne question — pour une autre sorte de porte.** Sa doctrine, dans ses propres
mots (`kontrollen.mjs:423`) : « après la clôture de novembre, une écriture datée de novembre est
refusée ». Ces deux portes ne sont pas de celles qui écrivent DANS le mois. **Joué, dans les deux
sens** :

| porte | mois OUVERT | mois CLOS |
|---|---|---|
| `bueroRepository.monatOeffnen` | refus « Büro-Monat 2026-11 ist nicht geschlossen. » | elle écrit (`status: "offen"`) |
| `zeitbefundRepository.abrechnungNachtragen` | refus `NACHTRAG_MONAT_OFFEN` | elle écrit (`art: "abrechnung"`, 360 min) |

L'une est la **clef** du verrou, l'autre **n'existe que derrière lui** (décision 40). Écrire après la
clôture n'est pas leur défaut : c'est leur raison d'être. Le verdict juste est NICHT_SPIELBAR avec le
code que le contrôle sait déjà lire — `if (["M0", "M3"].includes(s.code))`, « la porte est le verrou,
ou le verrou appartient à la porte qui l'appelle » (`pruefer.mjs:404`).

**Et le mois jugé n'est même pas celui du geste.** `monatDes` (`pruefer.mjs:300`) ne lit qu'un champ :

```js
const monatDes = (k) => String((k.geste.eingabe && k.geste.eingabe.datum) || k.tag).slice(0, 7);
```

Les deux gestes nomment leur mois autrement — `eingabe.monat: "2026-11"` pour le Büro,
`eingabe.tag: "2026-11-26"` pour le Nachtrag — et aucun ne s'appelle `datum`. Le repli prend donc
`k.tag`, **le jour du jeu** : d'où `2026-12` dans les deux mesures. Rien ne le rattrape en amont :
`kontrollParameter` n'a que **deux** branches, RÜCKWEG (`:1256`) et LIVE RIGHT REMOVED (`:1269`) —
aucune pour CLOSED MONTH, donc `k.param("CLOSED MONTH").monat` est toujours vide.

**Les fiches l'avaient écrit, et le contrôle ne les lit pas.** Chacune porte un essai CLOSED MONTH
nommé (`f.monat`) :
- `monatOeffnen` — essai sur novembre, `motif: "Büro-Monat {monat} ist nicht geschlossen."`, et le
  `hinweis` « l'essai se joue **entre le 26.11 et le 02.12**, novembre n'étant pas encore clos ». Le
  geste a été joué le **03.12**, le lendemain de la clôture : la fenêtre est dépassée d'un jour, et
  `kontrollen.mjs:1155` l'explique — le jour de l'essai est forcé à `TAGE.monatZu`, pas pris de la fiche.
- `abrechnungNachtragen` — `motif: null`, et le `zweifel` dit pourquoi : « cette porte n'existe QUE
  pour un mois déjà clos … c'est son usage normal, donc **aucun refus « motif » à montrer ici** ». La
  fiche déclare qu'il n'y a rien à refuser ; le contrôle exige quand même un refus.

**Propriétaire du remède** : **M4/K12** pour le mois (que `monatDes` lise aussi `eingabe.monat` et
`eingabe.tag`, ou qu'une branche `kontrollParameter` nomme le mois comme pour les deux autres
contrôles) et **K2/K4** pour le code (ces deux portes appartiennent au verrou : M0/M3).
**Aucune ligne de produit ne change**, et surtout pas ces deux gardes.

**Ce que ce banc ne dit pas** : combien d'autres cellules CLOSED MONTH sont jugées sur le mois du jour
de jeu. Je n'en joue que deux. Mais la cause se compte sans rejouer — toute fiche dont l'entrée nomme
son mois autrement que `datum` est exposée, et `abschlussRepository.oeffnen` (fiche l.1624,
`eingabe.monat: "2026-10"`, `tag: "2026-11-26"`) en est une.

**État D2 : 6 des 10 cellules ont un verdict.**

## D2 ③ — `kanalRepository.senden` AUDIT : le canal signe du nom du canal

**Banc** : `src/__tests__/lauf4/gs0-d2-le-canal-signe-du-nom-du-canal.test.js` — 4/4.
**Preuve** : `BEWEIS-BANC-2026-12-16.jsonl:96` — « aucune entrée au nom de « VT2609 LN-Management ·
Carla Ihde » (vus : **Kanal**) ». L'entrée EST là, au bon domaine, à la bonne action ; elle est signée
du nom du tuyau — ni une personne, ni un rôle.

**La porte écrit** (`ln/kanalRepository.js:101`) `akteur: vonName || vonRolle || "Kanal"`, et l'entrée
du geste ne nomme personne : `{ an, baustelle, text }`, trois champs, aucun `vonName`. Le troisième
terme du repli gagne.

**Et c'est mot pour mot la cause de D1 ②.** `aufrufer.mjs` n'a aucun adaptateur pour cette porte
(l'appel tombe au repli `modus: "objet"`, ce que la preuve enregistre) et `SITZUNGSFELD` — la table
par laquelle la session se glisse dans un champ que la porte lit — connaît `akteur`, `wer`,
`bearbeiter`, `name`, `rolle`, `drole`, `clientRequestId`, `schreibRechte`… et **pas** `vonName`. La
main qui parle n'a aucun chemin jusqu'à la porte, exactement comme le `rolle` de
`backup.backupWiederherstellen`.

**Le littéral coupe la règle de la maison.** `logEreignis` a son propre repli, et il est juste :
`akteurPerson(akteur) || (AKTEUR && AKTEUR.name) || "System"` — à défaut d'auteur nommé, la personne
de la session. Mais **mesuré ici** : `akteurPerson("Kanal") === "Kanal"` (ce n'est pas un mot de rôle,
rien ne l'écarte) tandis que `akteurPerson("lnb") === null`. Le littéral passe donc pour une personne
et le repli de la maison ne joue jamais. La porte voisine du **même fichier** fait l'inverse, et c'est
l'idiome : `pinnen` (`:134`) n'écrit aucun `akteur` et laisse la session signer.

**Ce qui ne change pas ici, et pourquoi.** La production ne passe jamais par ce repli : son unique
appelant (`ln/hooks.js:1300`) calcule `vonName = (m && m.name) || DROLE_LABEL[m.drole] || "—"`, jamais
vide. Le littéral « Kanal » est du code mort côté maison ; **le retirer serait un nettoyage, pas un
correctif**, et je ne l'élargis pas au lot.

**Propriétaire du remède : K2**, `banc/aufrufer.mjs` — soit `SITZUNGSFELD` apprend
`vonName`/`vonRolle`/`vonId`, soit la porte reçoit un `registerTor` avec
`sitzung: { vonName: "name", vonRolle: "drole" }`. **Aucune ligne de produit ne change.**
**Note pour la coordination, hors de ce lot** : tant que le littéral reste, une porte qui perdrait son
`vonName` signerait « Kanal » au lieu de la personne connectée — un auteur qui n'est personne.

### FERMÉ PAR F4 (VERLAUF), 14.11.2026 — et le remède n'est pas venu d'où je l'attendais.

`m4/t42-f4-1114@a28635926c` — « le Verlauf nomme la personne : un poste et un lieu quittent la
colonne de l'acteur ». Lu dans le commit, pas rapporté : `ln/kanalRepository.js:119` passe de
`akteur: vonName || vonRolle || "Kanal"` à `akteur: vonName || null, rolle: vonRolle || null`, et
`:147` (`zuruecknehmen`) perd le même littéral, avec en plus une garde que F4 dit avoir mesurée en
écrivant son banc : le repli sur le nom PORTÉ PAR LE MESSAGE ne suffit pas, parce que `baueNachricht`
y pose le tiret de remplissage (`kanal.js:127`) et que le Verlauf inscrivait alors « — ».

**Ce que cela corrige de ma lecture.** J'avais écrit « Propriétaire du remède : K2, `banc/aufrufer.mjs`
… aucune ligne de produit ne change ». C'est le contraire qui a eu lieu, et c'est mieux : la porte a
CESSÉ DE DICTER `akteur`, donc le repli de la maison (`akteurPerson(akteur) || AKTEUR.name ||
"System"`, verlauf.js) joue enfin, et le littéral — du code mort côté maison, je l'avais mesuré — a
quitté le fichier. Ma « note pour la coordination » ci-dessus est donc SANS OBJET : le littéral ne
peut plus signer à la place de personne.

**Ce qui N'EST PAS fermé, et F4 le dit lui-même** (« ③, le chemin de la main, ne bouge pas ») :
`SITZUNGSFELD` ne connaît toujours ni `vonName` ni `vonRolle`, donc au banc la main qui parle n'a
toujours aucun chemin jusqu'à cette porte. Ce n'est plus un défaut de la colonne de l'AUDIT (la
session signe maintenant), c'est le point de K2, et il reste ouvert à part.

**Pas encore dans cet arbre** : au gel 39, `:119` et `:147` portent encore le littéral — F4 est au
train 42. Mesuré ici le 14.11 à 13:5xZ.

**État D2 : 7 des 10 cellules ont un verdict.**

## D2 ④ — `lnDossierRepository.phaseZuruecknehmen` NOTIFICATION : une annotation écrite une fois et lue par personne

**Banc** : `src/__tests__/lauf4/gs0-d2-une-annotation-ecrite-une-fois-et-lue-par-personne.test.js` — 4/4.
**Preuve** : `BEWEIS-BANC-2026-11-26.jsonl:704` — « aucun avis n'est parti », `mesure: { avis: [] }`.
C'est exact, et c'est le métier de la porte : son unique geste de cloche est
`notificationsRepository.zurueckziehen(glockenId(k))` (`ln/dossierRepository.js:213`).

**Cinquième porte de la même famille.** Après `mitarbeiterEntfernt`, `vorschlagBestaetigen`,
`alleDurchgefuehrt` (D3) et `erklaerungZurueckziehen` (D1 ⑥). La raison instrumentale est toujours la
même et elle est **jouée ici, pas déduite** : `neueMeldungen(vor, nach)` (`sandkasten.mjs:370`)
n'itère que `nach.meldungen` — une entrée qui disparaît n'est jamais parcourue. Le banc le montre
dans les deux sens : `neueMeldungen(vor, nach)` rend `[]`, `neueMeldungen(nach, vor)` rend 1.

**Mais cette cellule dit quelque chose de plus, et c'est le cœur du constat.** La fiche avait écrit le
retrait **deux fois** :
- dans `glocke[0].wirkung` : « retrait : la cloche ln-phase:<key> posée par phaseSetzen est retirée
  (zurueckziehen), **aucun nouvel avis** » ;
- dans son `zweifel` : « la reprise ne pose aucun avis … **un contrôle qui cherche une cloche arrivée
  ne la trouvera pas** ».

**Mesuré sur le registre entier** : des centaines d'entrées `glocke`, **une seule** porte une
annotation `wirkung` — celle-ci — et le mot n'existe **nulle part** dans `banc/pruefer.mjs`. L'auteur
de la fiche a nommé le piège dans un champ que personne ne lit.

**Et l'échappatoire qui aurait marché existe, largement utilisée** : `ohne.NOTIFICATION` (« N0 : aucun
avis ne part »), **266** fiches la portent. Celle-ci ne porte qu'un `ohne.RÜCKWEG`.

**Propriétaire du remède, deux portes d'entrée** :
- **K2/K4**, la fiche — un `ohne.NOTIFICATION` comme les 266 autres : la cellule devient un
  NICHT_SPIELBAR **nommé** au lieu d'un FAIL ;
- **M4/K12**, le juge — que NOTIFICATION lise `glocke[].wirkung` quand elle commence par « retrait »,
  ou que `neueMeldungen` sache dire ce qui a **disparu** : cela réglerait les **cinq** portes de la
  famille d'un coup, au lieu d'une fiche à la fois.

**Aucune ligne de produit ne change** : le retrait de la cloche est la doctrine même du chemin de
retour (`ohne.RÜCKWEG` de cette fiche : « la cloche ln-phase a disparu de dispo:lnb »), et elle est juste.

**État D2 : 8 des 10 cellules ont un verdict.**

## D2 ⑤ — `abschlussRepository.schliessen` DOUBLE CLICK : un tirage sans chiffre, et le groupe des artefacts se défait

**Banc** : `src/__tests__/lauf4/gs0-d2-un-tirage-sans-chiffre-et-le-groupe-des-artefacts-se-defait.test.js` — 4/4.
**Preuve** : `BEWEIS-BANC-2026-12-06.jsonl:109` — « file:doku-hiavqdv : absent → {…} ;
file:doku-qbekysg : {…} → absent », `abweichung: ["file:<ids>", "file:doku-hiavqdv",
"file:doku-qbekysg", "file:doku-qgjesgm", "file:doku-tygdbcg", "state:dokumentationen",
"state:fileindex"]`.

**La porte est gardée, et la mesure le dit elle-même** : `erste: "ok"`, `zweite: "refus"`, « Monat ist
bereits geschlossen ». Le banc le joue — deux appels EN VOL, un seul verrou, le second refusé avec le
motif exact. **Aucun doublon à réparer** : l'écart annoncé, ce sont des **noms de fichiers tirés au
sort**.

**Le groupe des artefacts existe déjà, et sa porte exige un chiffre.** Le train 4 (18.10) avait posé
le remède — les clefs frappées à l'exécution se comparent PAR GROUPE (`fussabdruck`,
`sandkasten.mjs:281`), « seule la loterie du nom s'éteint ». Mais la porte du groupe est
`istIdSchluessel` (`:193`), donc `ID_WERT`, et `ID_WERT` exige **un chiffre** (`(?=.*\d)`). Or la
maison frappe ses artefacts avec `"doku-" + uid()`, et `uid()` est du base-36 — **un tirage sur dix ne
porte aucun chiffre** (théorie `(26/36)^7 ≈ 10,3 %`, mesuré au banc sur 20 000 tirages). Les quatre
clefs de la preuve font douze caractères — **la longueur passe** — et n'ont pas un seul chiffre.

**Et une seule clef sans chiffre empoisonne la table entière.** `kanonisch` ne range une table par id
que si `keys.every(istIdSchluessel)` (`:200`). Un seul nom sans chiffre parmi vingt, et la table
entière se compare nom par nom : **joué** —
`kanonisch({"doku-4cfhgqw":1,"doku-9xk2m4q":2})` → `{"<ids>": …}`, mais
`kanonisch({"doku-4cfhgqw":1,"doku-hiavqdv":2})` → `{"<id>": …, "doku-hiavqdv": …}`. C'est pourquoi
`state:fileindex` et `state:dokumentationen` figurent aussi dans l'écart.

**Même racine que D1 ①, seconde sortie — cette fois jouée.** En D1 ① le faux rouge venait de la
LONGUEUR (`"dok-" + uid()` = onze, le seuil en exige douze) et j'avais nommé l'autre sortie sans la
jouer. La voici : autre porte, autre préfixe (`doku-`, douze caractères), autre niveau (une **clef**
de magasin, pas une valeur).

**Propriétaire du remède : M4/K12**, `banc/sandkasten.mjs` — que la porte du groupe reconnaisse un nom
d'artefact sans exiger un chiffre, ou que `kanonisch` range une table dès que la **majorité** de ses
clefs sont des ids au lieu de les exiger toutes. **Aucune ligne de produit ne change**, et surtout pas
`uid()`.

**Ce que ce banc ne dit pas** : combien de cellules DOUBLE CLICK tombent sur ce tirage. Le compte
dépend du hasard — et c'est précisément le défaut : la même porte est rouge ou verte selon le tirage.

**État D2 : 9 des 10 cellules ont un verdict.**

## D2 ⑥ — `lohnRepository.nachweisErzeugt` : l'homme nommé en prose, sous le mauvais champ

**Banc** : `src/__tests__/lauf4/gs0-d2-l-homme-nomme-en-prose-sous-le-mauvais-champ.test.js` — 4/4.
**Preuve** : `BEWEIS-BANC-2026-12-16.jsonl:35`, geste `stundenzettel-november|M14` — le geste est
refusé et les **trois** contrôles tombent ensemble en NICHT_SPIELBAR (GOOD ACTOR : « une raison qui ne
parle pas de droits : Mitarbeiter ist Pflicht » ; AUDIT et NOTIFICATION : « un acte refusé n'écrit
rien »). Trois cellules pour une seule cause, et elle n'est pas dans la porte.

**La porte veut un identifiant, le geste donne une phrase.** `nachweisErzeugt`
(`lohn/repository.js:948`) lit `mitarbeiterId` et refuse sans lui. L'entrée du drehbuch nomme
`mitarbeiter: "Stefan Huber (M14)"` — le bon homme, son matricule, dans la **prose** d'un champ qui
ne porte pas le nom que la porte attend. **Joué** : avec l'entrée du drehbuch, refus exact, rien au
journal, aucune cloche ; avec `mitarbeiterId: "m14"`, la porte écrit, le journal porte
`nachweis_erzeugt` et la cloche part à `ma:m14` — c'est **pour cet identifiant** que la porte l'exige.

**Le contraste est dans le registre lui-même.** La fiche de cette porte nomme `mitarbeiterId: "m01"`,
le champ de la porte, et toutes ses cellules de passage se jouent sans un rouge (BEWEIS 11-30:276,
11-30:650, 12-03:262, 12-04:376…). C'est le geste **narratif** du drehbuch (`herkunft: "K7 woche3"`)
qui nomme l'homme en prose. Deux écritures du même geste, deux vocabulaires.

**Et le résolveur sait déjà lire « M14 ».** `satzWaehlen` (`aufrufer.mjs:2850`) fait
`phrase.match(/\bM(\d\d)\b/i) → h.maId = "m" + nn`. La capacité existe ; elle n'est pas atteignable
ici : **aucun adaptateur** pour cette porte (zéro occurrence de `nachweisErzeugt` dans `aufrufer.mjs`)
et cet indice ne sert qu'aux phrases **entre chevrons** — « Stefan Huber (M14) » n'en est pas une.

**Propriétaire du remède : K2/K7**, la recette du drehbuch — qu'elle nomme `mitarbeiterId: "m14"`
comme la fiche le fait déjà, ou qu'un adaptateur tire le matricule de `mitarbeiter` avec la regex que
le résolveur porte déjà. **Aucune ligne de produit ne change** : la porte a raison d'exiger un
identifiant.

**Ce que ce banc ne dit pas** : combien d'autres gestes narratifs nomment leur sujet en prose sous un
champ que la porte ne lit pas. La famille est celle de D1 ⑦ (`nachfuehren`, le dossier nommé dans
`ansicht`) et le compte se lit au drehbuch.

**État D2 : 10 des 10 cellules ont un verdict. D2 TERMINÉ.**
Reste pour le lot : la cellule orpheline `abwesenheitTor.erfassen` IDEMPOTENCE (module `abwesenheit`,
sans propriétaire au §3), puis le RENDU.

---

# 25.10 — REPRISE : « D1 ⑧ ⑨ ⑩ » N'EXISTE PAS, ET VOICI LE COMPTE

**Banc** : `src/__tests__/lauf4/gs0-d1-dix-cellules-et-non-dix-entrees.test.js` — 4/4.
**Aucune ligne de produit modifiée.**

La reprise m'a demandé d'instruire « D1 ⑧, ⑨, ⑩ — c'est tout ». **Ces trois cellules n'existent
pas.** La confusion est de comptage, pas de mesure, et je la nomme parce qu'elle va se reproduire
ailleurs : **D1 porte 10 CELLULES, tenues par 7 ENTRÉES numérotées et 8 bancs.** Compter les
entrées fait croire qu'il en manque trois.

**Refait à la machine, sur le registre commis** (`src/diagnose/gate-sweep.json`, tête de cette
branche) et avec le partage signé (`PARTAGE_S3`, `k12-fail-banc-fuer-m4.mjs`), sans lire un seul
compte écrit en prose :

| | cellules FAIL |
|---|---|
| **D1** | **10** |
| **D2** | **10** |
| **D3** | **28** |
| orpheline (module hors §3) | **1** |
| **total** | **49** |

**Les 10 cellules de D1, et le banc qui porte le verdict de chacune :**

| porte | contrôle | entrée | banc |
|---|---|---|---|
| `dokumentAblage.papierLnAnlegen` | DOUBLE CLICK | D1 ① | `gs0-d1-un-caractere-de-moins-…` |
| `backup.backupWiederherstellen` | GOOD ACTOR | D1 ② | `gs0-d1-le-droit-se-demande-a-la-porte-…` |
| `kraftstoffRepository.einreichen` | AUDIT | D1 ③ | `gs0-d1-le-motif-sappelle-motiv-…` |
| `kraftstoffRepository.einreichen` | NOTIFICATION | D1 ③ | *(le même banc)* |
| `planungRepository.writeWeekZusammengefuehrt` | AUDIT | D1 ④ | `gs0-d1-une-trace-conditionnelle-…` |
| `lohnExportRepository.hinterlegen` | IDEMPOTENCE | D1 ⑤ | `gs0-d1-une-porte-qui-versionne-…` |
| `nichtkonformitaetenRepository.erklaerungZurueckziehen` | NOTIFICATION | D1 ⑥ | `gs0-d1-la-quatrieme-porte-…` |
| `dokumentAblage.nachfuehren` | IDEMPOTENCE | D1 ⑦ | `gs0-d1-un-dossier-nomme-seulement-en-prose-…` |
| `dokumentAblage.korrekturAnfordern` | WRONG ACTOR | ouverture du lot | `gs0-la-garde-ecartee-ne-juge-rien` |
| `dokumentAblage.korrekturAnfordern` | LIVE RIGHT REMOVED | ouverture du lot | *(le même banc)* |

Deux entrées en couvrent deux cellules chacune : **D1 ③** (une seule cause, `motiv` contre `grund`)
et le **banc d'ouverture** (les deux `korrekturAnfordern`, instruites avant que la numérotation D1
ne commence). 8 + 2 = 10. Le banc vérifie en plus que les huit fichiers existent sur le disque et
qu'aucune entrée ⑧, ⑨ ou ⑩ n'a jamais été ouverte dans cette page.

**D1 reste donc CLOS, à 10 des 10, depuis `500f16dc6`.** Deux de ses cellules — les deux
`korrekturAnfordern` — restent **en attente d'une décision de produit** sur la frontière de droit,
et toutes les cases de `dokumentAblage` attendent l'arbitrage de périmètre nommé en D1 ⑦ (la maison
écrit cette porte hors du champ du balayage, `ablage.js:637` et `:1652`, et le joueur l'a jouée
quand même).

## Ce qui n'est pas à moi, nommé précisément — pour le lot instrument

Les trois remèdes d'instrument que D1 a nommés, dans leur fichier et à leur ligne :

1. **Le champ `rolle` absent de l'adaptateur de porte.** `registerTor` dans
   `scripts/v10/lauf4/banc/aufrufer.mjs` ne passe pas `rolle` à la porte : le droit se demande à la
   porte, et l'adaptateur ne le lui donne pas (D1 ②, cause mot pour mot de D2 ③). **Remède d'une
   ligne, propriétaire K2.**
2. **Le contrôle AUDIT qui ne lit pas `MOTIF_FELDER`.** Le juge cherche le motif dans la seule
   colonne `grund` alors que la maison en déclare plusieurs (D1 ③ : la porte écrit `motiv`).
   **Propriétaire M4/K12.**
3. **`fahrzeugId` absent de la fiche.** Le verrou TÜV l'exige, la fiche ne le passe pas (D1 ③).
   **Propriétaire K4, la fiche.**

Et les quatre dettes de contrôle que D1 et D2 ont accumulées, toutes **M4/K12** :
la différence de boîte aux lettres aveugle au **retrait** d'un avis (quatre portes la demandent
maintenant : `mitarbeiterEntfernt`, `vorschlagBestaetigen`, `alleDurchgefuehrt`,
`erklaerungZurueckziehen`) ; la **branche de code manquante** dans IDEMPOTENCE (D1 ⑤) ; la même
branche manquante dans AUDIT pour les avis **conditionnels** (D1 ④) ; et le **vocabulaire de la
colonne IDEMPOTENCE** du balayage, qui n'a pas de code pour une porte qui versionne (D1 ⑤,
propriétaire le balayage lui-même).

**Je n'en pose aucun.** Ce sont des fichiers d'autres lots.

---

# 25.10 — LA CELLULE ORPHELINE : `abwesenheitTor.erfassen` IDEMPOTENCE — **faux rouge d'instrument**

**Banc** : `src/__tests__/lauf4/gs0-la-copie-du-rejeu-avale-l-ecrivain-de-la-porte.test.js` — 6/6.
**Preuve** : `BEWEIS-BANC-2026-12-14.jsonl:94`, geste
`2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3`.
**Aucune ligne de produit modifiée.**

C'était la **49ᵉ** cellule, la seule sans lot : le module `abwesenheit` est absent du partage du §3,
et le producteur le dit au lieu d'inventer un propriétaire (« module absent du partage du §3 —
propriétaire à signer par la coordination »).

**Le rouge n'est pas un verdict : c'est une exception.** Sur cette ligne le geste principal PASSE
(`erwartet: "ok"`, `erhalten: "ok"`), GOOD ACTOR est vert, AUDIT et NOTIFICATION tombent en
NICHT_SPIELBAR par code L — et IDEMPOTENCE est le seul rouge, avec ces mots :

> « l'essai a levé : `async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; }`
> **could not be cloned.** »

Ce que l'exception nomme n'est pas un état du monde : **c'est le code source d'un argument
d'appel.** Le filet du joueur la convertit en FAIL (`banc/spieler.mjs:360`, « Un essai qui lève
devient un FAIL nommé ») — à raison, et c'est pour ça qu'elle est lisible.

**Où elle est levée, à la ligne près.** `banc/pruefer.mjs:671`, dans le **seul** contrôle qui
recopie l'appel avant de le rejouer :

```js
const b = { ...k.built, args: tiefeKopie(k.built.args) };
```

`tiefeKopie` (`banc/sandkasten.mjs:85`) rend une fonction à `structuredClone`, **délibérément**, et
son commentaire dit pourquoi : « UNE FONCTION OU UN SYMBOLE DOIT LEVER, COMME AVANT […] un monde
qui en porterait un se serait dit tout de suite. » **La garde est juste — pour un MONDE.** Elle est
appliquée ici à des **arguments d'appel**, et c'est là qu'elle se trompe.

**Car la fonction est le CONTRAT de la porte, pas un accident.** `abwesenheitTor.erfassen` n'écrit
jamais seule : `setAntraege` reste l'unique écrivain de `state:antraege` (n°213, n°119), la porte
lui passe la liste fraîche et attend son verdict, et sans écrivain elle **refuse de partir**
(`abwesenheit/repository.js:69`, « Diese Tuer schreibt nie allein — der Schreiber fehlt »).
L'adaptateur du banc le sait et l'écrit (`aufrufer.mjs:1972`). La copie du rejeu avale donc
exactement ce que la porte exige.

**Et la porte EST idempotente — mesuré, c'est la mesure que le contrôle n'a jamais pu faire.** Le
même dépôt rejoué avec les mêmes arguments retombe sur `doppelt: true` **avant toute écriture**, et
le magasin garde **une** seule absence. L'adaptateur l'avait même annoncé : « L'id est celui du
geste — stable, donc le rejeu retombe sur `doppelt` au lieu de fabriquer une seconde absence. »

**L'asymétrie est dans l'instrument.** DOUBLE CLICK rejoue `k.built` **tel quel**
(`pruefer.mjs:629-630`) et ne lève pas. Seul IDEMPOTENCE recopie, seul IDEMPOTENCE rougit.

**Propriétaire du remède : M4/K12** (`scripts/v10/lauf4/banc/pruefer.mjs`) — la copie des
**arguments** doit partager les fonctions, là où la copie d'un **monde** doit continuer de lever.
La clause ⑤ du banc joue un remède candidat et montre qu'il ne désarme pas la garde du monde
(`tiefeKopie({ "state:antraege": () => {} })` lève toujours). **Il n'est PAS posé** : le fichier est
celui d'un autre lot.

**Fausse réparation nommée, et c'est la plus tentante** : faire que la copie **laisse tomber** la
fonction au lieu de lever. La porte dirait alors « der Schreiber fehlt » et le banc accuserait la
porte de ce que sa propre copie a retiré — un rouge fabriqué, et plus lisible du tout.

**Ce que ce banc ne dit pas** : combien d'autres cellules la même copie éteint. Mesuré dans
`aufrufer.mjs` : **2 adaptateurs** construisent une fonction dans `args`, et les deux sont du module
`abwesenheit` (`erfassen` :1985, `entscheiden` :2378). **C'est un MINORANT** — il porte sur les
adaptateurs nommés, pas sur ce que le repli peut composer. Et la cellule IDEMPOTENCE de
`entscheiden` **ne rougit pas aujourd'hui** : elle est « ohne Objekt » au registre, donc le même
piège y est **latent**, pas tiré. Le jour où un geste la rendra jouable, elle rougira pour cette
cause-ci.

**Ce que ce banc ne tranche pas** : le propriétaire de la cellule. Le module `abwesenheit` est hors
du §3 — **à signer par la coordination**, et ce n'est pas à moi de le signer.

---

# LIGNE D'ÉTAT — 25.10, FIN DU LOT GATE-SWEEP-0

- **D1 : 10 des 10 cellules ont un verdict — CLOS** (depuis `500f16dc6` ; le compte refait à la
  machine ici). Les « D1 ⑧ ⑨ ⑩ » demandés à la reprise **n'existent pas** : erreur de comptage
  entrées/cellules, démontée au banc.
- **D2 : 10 des 10 — CLOS** (`500f16dc6`). D2 ① était le seul vrai correctif d'app du lot
  (`9cbed66b5`, `grund:` à 4 entrées de journal), embarqué au train 24.
- **D3 : 28 des 28 — CLOS.**
- **Cellule orpheline : tranchée ici** — faux rouge d'instrument, propriétaire du remède M4/K12,
  propriétaire de la CELLULE à signer par la coordination.
- **49 des 49 cellules FAIL du registre commis ont un verdict.**
- **Deux bancs livrés ce tour**, 10 essais, code de sortie nu 0 :
  `gs0-d1-dix-cellules-et-non-dix-entrees.test.js` (4/4) et
  `gs0-la-copie-du-rejeu-avale-l-ecrivain-de-la-porte.test.js` (6/6).
  Les 31 bancs `gs0-*` du lot rejoués ensemble : **136/136, code de sortie nu 0.**
- **Aucune ligne de produit modifiée ce tour.** Aucun fichier d'un autre lot touché.
- **BUNDLE : je ne suis pas allé sur staging, et je ne relève donc aucun `index-*.js`.** Tout ce
  tour s'est mesuré au banc, dans le conteneur, sur le registre commis et les sources de l'arbre.
  L'avertissement du train 24 porte sur les passes qui lisent le morceau servi ; aucune des miennes
  n'en lit. Écrire un nom de morceau ici serait inventer une mesure que je n'ai pas faite.
- **Une salissure évitée, et nommée** : `k12-fail-banc-fuer-m4.mjs` rejoué pour refaire le compte
  réécrit `docs/AUTOPILOT/VT2609/LAUF-4/FAIL-BANC-K12-POUR-M4.json`. **Rendu à son état commis**
  (`git checkout`) : c'est une table fabriquée, elle naît à la pose. Mais **la version commise est
  périmée** — elle décrit les **89** rouges du 23.10, pas les **49** du rejeu du 25.10 qui est sur
  cette branche, à côté d'elle. **Deux vérités côte à côte, et c'est la file que M4 lit.** Les deux
  bancs livrés recomptent donc depuis `gate-sweep.json` + `PARTAGE_S3` au lieu de lire cette table.
  **À la pose : la refabriquer**, `node scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs` (quelques
  secondes, code de sortie nu 0).
