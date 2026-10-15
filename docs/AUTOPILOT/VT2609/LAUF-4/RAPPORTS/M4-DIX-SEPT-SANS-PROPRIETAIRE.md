# M4 · LES 17 LIGNES SANS PROPRIÉTAIRE, ATTRIBUÉES — ET QUATRE QUI SORTENT

> Déposé sur `l4c-m4-b`. **Je n'écris pas `FILE-DES-DEFAUTS.md`** : la
> coordination m'a retiré l'écriture sur `l4c-m4`, et la fenêtre vivante de M4
> la tient. Ce fichier est donc ce qu'il faut RECOPIER dans la file, pas la
> file. Chaque ligne porte sa mesure et son chemin, pour que personne n'ait à
> me croire.

## CE QUE CE RAPPORT NE CASSE PAS — d'abord, par la règle de K2

Aucune de mes attributions ne change un verdict du banc, ne corrige une porte,
ni ne retire un geste du JOUBAR. **Le compte de la file ne bouge pas** : les
2 579 gestes FAIL restent rangés, l'outil rend toujours `EXIT=0` sur le socle
`ddb4f1d77`. Ce que ce rapport change est uniquement **qui ouvre quoi**, plus
quatre lignes qui ne doivent être ouvertes par personne.

---

## 0. LA RÈGLE, ÉCRITE AVANT LES ATTRIBUTIONS

> **Une ligne va au lot dont un des douze mots du §3 nomme le MÉTIER dans
> lequel la porte écrit**, lu dans la source au `fichier:ligne` que la file
> cite — **pas** d'après le dossier où le module habite. Quand aucun des douze
> mots ne nomme ce métier, **je ne tranche pas** : j'écris une proposition et
> je la marque comme telle.

Les douze mots, du §3 : **D1** plan, Schicht, Kraftstoff, notifications ·
**D2** Lohn, Finanzen, Büro, LN, i18n · **D3** Koordination, Verwaltung,
Material, Fuhrpark, Unterkunft.

**CHEMIN DE LA MESURE** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs`
sur le socle, puis les lignes `chez == "(à attribuer)"` de son propre relevé
`BEFUNDE-M4-PART-D-APP.jsonl`. **Mesuré : 17 lignes, 53 gestes-défauts.** C'est
exactement le compte que la coordination nomme, et je ne l'ai pas cherché.

---

## 1. QUATRE LIGNES SORTENT, ET AUCUNE N'EST UN DÉFAUT D'APP

Les trois que D3 bis a mesurées fausses, reprises telles quelles, **plus une
quatrième que sa propre méthode fait tomber** :

| ligne | ce que la source dit | sort parce que |
|---|---|---|
| `fahrgemeinschaftenRepository.aktualitaetPruefen` · `fahrgemeinschaft/repository.js:1297` | mesuré par D3 bis | **elle SAUTE** |
| `zeitbefundRepository.kastenNachPlan` · `zeitbefund/repository.js:878` | mesuré par D3 bis | **elle SAUTE** |
| `zeitbefundRepository.kastenNachPlanZuruecknehmen` · `zeitbefund/repository.js:1008` | mesuré par D3 bis | **elle passe PAR DOCTRINE** (§9.3, correction tardive autorisée sous condition de motif) |
| **`zeitbefundRepository.abrechnungNachtragen`** · `zeitbefund/repository.js:787` | **trouvée ici** | **elle EXIGE le mois clos** |

**LA QUATRIÈME, ET C'EST L'INVERSE EXACT D'UN DÉFAUT.** La file lui donne
`D-MOIS-CLOS-SANS-GARDE`, « le mois est clos et l'écriture datée dans ce mois
passe ». Or la porte fait ceci, dans cet ordre :

```js
zeitbefund/repository.js:790   const rFehler = nachtragRolleFehler(rolle);            // qui a le droit
:794   if (!clean(grund)) throw new Error(NACHTRAG_OHNE_GRUND);                       // le motif est exigé
:800   const kontext = await abschlussKontext({ tag, rolle, grund });
:801   await abschlussWachePruefen(kontext);                                          // la garde du §5.2
:802   if (!kontext || !kontext.nachMonatsabschluss) throw new Error(NACHTRAG_MONAT_OFFEN);
```

**La dernière ligne refuse quand le mois est ENCORE OUVERT.** Un *Nachtrag* est
par définition l'acte tardif : écrire dans un mois clos **est son métier**, il
est gardé par un droit de rôle, par un motif obligatoire et par la garde du
§5.2. La garde existe, elle a fonctionné, et le contrôle a lu son succès comme
un manque. **Un garde bâti ici casserait la correction tardive.**

> **ET LA MÊME QUESTION RESTE OUVERTE POUR LES DOUZE AUTRES LIGNES DE
> `D-MOIS-CLOS-SANS-GARDE`**, qui ont un propriétaire et que je ne touche pas :
> huit d'entre elles sont des portes de **suppression** (`fuhrparkRepository.ereignisLoeschen`,
> `kfzKostenLoeschen`, `unterkunftRepository.zahlungLoeschen`,
> `unterkunftZahlungRepository.loeschen`, `mitarbeiterEntfernt`,
> `statistikRepository.zuordnungenZuruecksetzen`, `lnManagementRepository.neuZuordnen`,
> `rechnungRepository.zeitraumZuordnen` ×2). **D1, D2 et D3 doivent poser les
> deux questions avant d'en garder une seule** : qui, dans l'app réelle, appelle
> cette porte ainsi, et ce qui passe est-il AUTORISÉ à passer ? Sur quatre
> lignes sur seize, la réponse était « oui ». Je n'ai pas mesuré les douze.

**Reste donc à attribuer : 13 lignes, 49 gestes-défauts.**

---

## 2. CE QUE LA RÈGLE DU DOMAINE ATTRIBUE VRAIMENT : **UNE LIGNE SUR TREIZE**

C'est le résultat, et il est maigre : **des treize lignes, UNE SEULE est nommée
par un des douze mots.**

| gestes | ligne | lot | lecture |
|---|---|---|---|
| 1 | `lohnsaetze.stammdatenSchreiben` · `src/lib/lohnsaetze.js` (hors registre du Gate Sweep) | **D2** | les taux de paie : **Lohn**, mot du §3. Lecture, pas jugement. |

Les douze autres lignes **ne sont nommées par aucun des douze mots**. Le §3
nomme douze domaines ; le registre range 672 portes dans 31 modules. **M4 ne
s'attribue pas un domaine** — alors voici des PROPOSITIONS, avec leur raison,
que la coordination ratifie ou change d'un mot dans `DOMAINE`
(`outils/M4/file-des-defauts.mjs:254`) :

| gestes | ligne | défaut | proposition | raison — et c'est un JUGEMENT |
|---|---|---|---|---|
| **19** | `fahrgemeinschaftenRepository.empfangBestaetigen` · `fahrgemeinschaft/repository.js:1141` | `D-AVIS-QUI-NE-PART-PAS` | **D3** | une Fahrgemeinschaft met des hommes dans une voiture : c'est de la **Koordination**, et le véhicule est du **Fuhrpark**. Deux mots du §3 la frôlent, aucun ne la nomme. |
| **5** | `anschlaegeRepository.erstellen` · `anschlaege/repository.js:72` | `D-JOURNAL-MUET` | **D3** | un Aushang au Schwarzes Brett est un acte de **Verwaltung**. Le mot « Schwarzes Brett » n'est pas au §3. |
| **5** | `distanzRepository.setzenViele` · `einsatzsteuerung/repository.js:263` | `D-PORTE-CASSE-A-VIDE` | **D1** | la matrice des distances sert le **plan** et le **Kraftstoff**. Jugement : « Einsatzsteuerung » n'est pas un mot du §3. |
| **3** | `faelleRepository.antworten` · `einsatzsteuerung/repository.js:149` | `D-PORTE-CASSE-A-VIDE` | **D1** | même module, même raison, même réserve. |
| **4** | `baustelleCascade.verwaisteBaustellendatenBereinigen` · `lib/baustelleCascade.js:1796` | `D-PORTE-CASSE-A-VIDE` | **D3** | le ménage des données de chantier est de la **Verwaltung**. Et la porte est la plus dangereuse de la maison (« 215 chantiers RÉELS d'une seule pression ») : **son refus de droit part avant toute lecture** (`darfKaskade`, `lib/baustelleCascade.js:1801`), donc le défaut est bien un trou de robustesse et non un trou de droit. |
| **1** | `datencenterRepository.einstellungenSpeichern` · `datencenter/repository.js:102` | `D-JOURNAL-MUET` | **D3** | les réglages du centre de données : **Verwaltung**, par défaut et sans conviction. |
| **5** | `chatRepository.senden` · `chat/repository.js:705` | `D-AVIS-QUI-NE-PART-PAS` | **AUCUN LOT — K2/K4** | voir §3 : c'est le **transport**, et le registre lui demande un avis que la maison n'a jamais promis à tout fil. |
| **2** | `chatRepository.dispoSenden` · `chat/repository.js:784` | `D-PORTE-CASSE-A-VIDE` | **AUCUN LOT — K2/K4** | idem. |
| **1** | `nichtkonformitaetenRepository.sofortmassnahme` · `lib/audit/nichtkonformitaeten.js:518` | `D-AVIS-QUI-NE-PART-PAS` | **AUCUN LOT — à décider** | l'audit et le **Qualitätsmanagement** n'ont **aucun lot** au §3, et ces portes portent déjà deux questions de fond pour Wilfrid (§C de la file). Les attribuer à D1/D2/D3 serait inventer un propriétaire. |
| **1** | `nichtkonformitaetenRepository.ursacheFesthalten` · `:531` | idem | idem | idem |
| **1** | `nichtkonformitaetenRepository.massnahmeHinzufuegen` · `:548` | idem | idem | idem |
| **1** | `nichtkonformitaetenRepository.erklaerungZurueckziehen` · `:755` | idem | idem | idem |

**Récapitulé** : **D3 proposé 29** gestes-défauts (19 + 5 + 4 + 1) · **D1
proposé 8** (5 + 3) · **D2 attribué 1** · **transport, aucun lot, 7** (5 + 2) ·
**audit sans lot 4**. 29 + 8 + 1 + 7 + 4 = **49.**

> **LA VRAIE TROUVAILLE DE CE TRI N'EST PAS UNE ATTRIBUTION, C'EST UN MANQUE** :
> le §3 ne nomme **ni Fahrgemeinschaft, ni Schwarzes Brett, ni Einsatzsteuerung,
> ni chat, ni Datencenter, ni Qualitätsmanagement**. Treize modules du registre
> n'ont pas de mot. Tant que la coordination n'en donne pas un, ces lignes ne
> sont pas « en attente » : elles sont **invisibles**, et c'est la remarque de K2
> qui a raison.

---

## 3. LES 19 DE LA TÊTE : UNE HYPOTHÈSE QUE JE PUBLIE RÉFUTÉE

`fahrgemeinschaftenRepository.empfangBestaetigen` porte 19 des 53 gestes, et
c'est la tête de `D-AVIS-QUI-NE-PART-PAS`. **J'ai cru tenir l'explication qui
les innocentait**, et la source la propose elle-même :

```js
fahrgemeinschaft/repository.js:1147
// 17.09.2026 (Gate Sweep ⑦) — « ich komme » deux fois n'est pas deux
// réponses : la seconde rend la pièce telle quelle, sans trace de plus.
if (fg.empfangen && fg.empfangen[wer]) return fg;
```

Si les 19 étaient des **secondes** confirmations, la porte sautait par
construction, aucun avis ne partait, et la garde fonctionnait. **MESURÉ : c'est
FAUX.** Sur les 45 gestes de cette porte au relevé, les 19 sans avis sont tous
une **PREMIÈRE** confirmation de leur couple (pièce, homme) — 0 sur 19 sont des
répétitions, 44 clefs distinctes pour 45 gestes.

**ET LA MESURE DONNE MIEUX QU'UNE INNOCENTATION, ELLE DONNE UNE ASYMÉTRIE** :

| sur les 45 gestes de la porte | avec contrôle NOTIFICATION |
|---|---|
| **un avis est parti** | **21** |
| **aucun avis n'est parti** | **19** |

La même porte, le même jour, notifie dans 21 cas et pas dans 19. Donc ce n'est
ni « la porte ne notifie jamais » ni « le registre invente un avis » : **c'est
une condition qui sépare les deux moitiés, et personne ne l'a encore nommée.**
Elle vaut un garde si elle est dans la porte, et une correction de registre si
elle est dans l'oracle. **Je ne l'ai pas mesurée** : c'est la prochaine chose à
faire sur cette ligne, et elle décide de 19 gestes-défauts sur 49.

**Un cas voisin montre que la porte SAIT notifier** — le même `tor`, un autre
geste, `NOTIFICATION` vert : `avis = [{ an: "ma:m14", typ: "fahrgemeinschaft_empfang",
titel: "Mitfahrer bestätigt" }]`, l'acteur étant `m07`. **L'avis va à l'AUTRE
homme**, celui qui attend le passager, pas à celui qui confirme. Quiconque
instruira les 19 doit donc lire la cloche de `m14`, pas celle de `m07` : ce
geste-là échoue sur sa **relecture**, à la cloche du mauvais homme, et pas sur
son avis.

---

## 3bis. **LA CONDITION EST TROUVÉE, ET LES 19 NE SONT PAS UN DÉFAUT D'APP**

Mesuré après coup, et la séparation est **totale : 19 sur 19 d'un côté, 21 sur
21 de l'autre.** Aucun cas mêlé.

| sur les 40 gestes portant le contrôle NOTIFICATION | état du monde |
|---|---|
| **21 · un avis est parti** | **un AUTRE homme conduit** : il y a quelqu'un à prévenir |
| **19 · aucun avis n'est parti** | **LE CONFIRMANT EST LE CONDUCTEUR** |

**ET LA MAISON L'ÉCRIT EN TOUTES LETTRES**, une ligne au-dessus de la cloche :

```js
fahrgemeinschaft/repository.js:1156
// 17.09.2026 (Gate Sweep ⑩) — CELUI QUI CONDUIT DOIT L'APPRENDRE. « Je
// sais, je viens » était écrit dans la fiche et n'atteignait personne :
// le conducteur partait sans savoir qui l'attend.
fahrgemeinschaft/repository.js:1161
if (fg.fahrer && fg.fahrer.maId && fg.fahrer.maId !== maId)
  await melde({ … an: "ma:" + fg.fahrer.maId, typ: "fahrgemeinschaft_empfang" … });
```

**La cloche va au CONDUCTEUR, et à lui seul.** Quand le conducteur confirme sa
propre venue, **il n'y a personne d'autre à prévenir** — se sonner soi-même pour
s'annoncer à soi-même n'est pas un avis, c'est un bruit. La garde a donc
fonctionné dans les 19 cas, et c'est exactement la deuxième cause de D1 :
« le registre promet un AVIS que la maison a refusé, **ou qu'il n'y a personne
pour recevoir** ».

**CONSÉQUENCE SUR LE TRI : les 19 sortent des défauts d'app et vont au
registre** (K2/K4), avec la correction exacte à faire — l'oracle de
`fahrgemeinschaftenRepository.empfangBestaetigen` doit promettre un avis
**sous condition** (`fg.fahrer.maId` présent et différent du confirmant), pas
inconditionnellement. **La tête de `D-AVIS-QUI-NE-PART-PAS` tombe :** les
gestes-défauts sans propriétaire passent de **49 à 30**, et la proposition D3
de 29 à 10.

**CHEMIN** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/condition-de-l-avis.mjs`
— il croise les gestes de la porte avec `fg.fahrer.maId` lu dans
`SCHNAPPSCHUSS-BANC-<jour>.json`. **Réserve honnête** : l'instantané est le
monde du jour, pas l'état exact à l'instant de l'appel ; la séparation étant
totale sur 40 gestes et la condition étant écrite dans la source, je la tiens
pour établie, mais c'est un croisement et non un rejeu.

> **ET LA MÉTHODE VAUT POUR LES 26 AUTRES GESTES DE `D-AVIS-QUI-NE-PART-PAS`**
> (45 en tout) : chacun a, ou n'a pas, une condition écrite dans sa porte. Avant
> de bâtir un garde, il faut la chercher. **Sur la tête de la famille, la
> réponse était « la garde a fonctionné ».**

---

## 4. CE QUE JE N'AI PAS MESURÉ, ET QUI RESTE À QUELQU'UN

- **Les douze lignes de `D-MOIS-CLOS-SANS-GARDE` qui ont un propriétaire** : la
  même inversion que `abrechnungNachtragen` peut en tenir plusieurs, les huit
  portes de suppression d'abord.
- **Les 5 gestes de `chatRepository.senden`** : la source dit « LE FIL D'UNE
  ABTEILUNG SONNE CHEZ ELLE, ET NULLE PART AILLEURS » (`chat/repository.js:708`).
  Si les 5 fils ne sont pas des fils d'Abteilung, l'absence d'avis est voulue et
  le défaut est au registre. **Je n'ai pas lu les 5 `konvId`.**
- **Les quatre portes de l'audit** : elles attendent un mot du §3, pas une
  mesure.

---

## 5. LES 26 AUTRES GESTES DE `D-AVIS-QUI-NE-PART-PAS`, ET UN CRITÈRE QUE JE CORRIGE

**CHEMIN** : pour chacune des 11 lignes restantes, le corps réel résolu par
`corpsDe()`, puis tout appel d'avis du corps avec sa garde. L'outil est
`outils/M4/citations-facade.mjs` pour la résolution ; le relevé des gardes est
dans ce rapport.

### 5a. **UNE RÉTRACTATION : `kraftstoffRepository.belegPruefen` EST BIEN UN DÉFAUT**

J'avais proposé de la sortir, sur la lecture de `if (delta !== 0)`
(`kraftstoff/repository.js:1574`) : « quand le contrôleur confirme le montant
sans le changer, il n'y a rien à dire à l'homme. » **D1 a mesuré l'inverse, son
correctif est posé et vert, 1 185 essais `EXIT=0`, et je retire ma proposition.**
Ce que sa mesure montre et que ma lecture ne voyait pas : la porte **ferme la
demande, fixe le montant qui compte et classe le justificatif** — il y a donc
quelque chose à dire même à delta nul — et **ses trois sœurs `annehmen`,
`ablehnen` et `revisionAnfordern` sonnent sans aucune condition.**

### 5b. **ET LE CRITÈRE DOIT ÊTRE PLUS SERRÉ QUE « ÉCRITE OU MUETTE »**

La coordination en tire : « une condition **ÉCRITE** dans la porte est une
décision ; une condition **MUETTE** que les portes sœurs n'ont pas est un
défaut. » **Je dois dire que, prise à la lettre, cette règle aurait sauvé
`belegPruefen`** — son `if (delta !== 0)` est écrit, en clair, dans la porte.
Une règle fausse se recopie plus vite qu'un chiffre faux, donc je propose la
forme serrée, celle que les quatre cas de cette nuit vérifient tous les quatre :

> **UNE CONDITION SUR UN AVIS EST UNE DÉCISION QUAND DEUX CHOSES TIENNENT
> ENSEMBLE : la maison dit POURQUOI (un commentaire, une doctrine, un nom), ET
> les portes SŒURS font pareil. Il en manque une ? C'est un défaut.**

| cas | la maison dit pourquoi | les sœurs font pareil | verdict |
|---|---|---|---|
| `empfangBestaetigen` · la cloche va au conducteur | **oui** — `:1156`, « CELUI QUI CONDUIT DOIT L'APPRENDRE » ; et on ne peut pas se sonner soi-même | **oui** — `empfangZurueckziehen` sonne l'équipage, jamais le retirant | **décision** |
| `nichtkonformitaeten` · 4 portes muettes | **oui** — `aendern` ne sonne que `if (r.meldung)` (`:848`) | **oui** — **10 des 14 portes du module** ne déclarent aucun `meldung` : le silence est la norme, pas l'exception | **décision** |
| `koordinationRepository.todoSpeichern` · `if (!alt && neu.quelle === "zugewiesen" && neu.besitzerRolle)` (`:365`) | **à vérifier** | **à vérifier** | **NON TRANCHÉ** |
| `kraftstoffRepository.belegPruefen` · `if (delta !== 0)` | écrite, mais **sans raison dite** | **NON** — `annehmen`, `ablehnen`, `revisionAnfordern` sonnent sans condition | **DÉFAUT** (mesuré par D1) |

**Ce qui tranche n'est donc pas la présence d'un `if`, c'est l'ACCORD entre la
porte, sa raison et ses sœurs.** Et quand les trois ne s'accordent pas, **une
mesure bat une lecture** : c'est ce qui vient de m'arriver.

### 5c. OÙ EN SONT LES 26, ET CE QUE JE NE TRANCHE PAS

| gestes | porte | l'avis dans le corps | état |
|---|---|---|---|
| 4 | `koordinationRepository.todoSpeichern` (corps `:236`, **façade citée `:1743`**) | `:366` sous **trois** conditions : création (`!alt`), venu d'une **assignation**, et un rôle propriétaire | **à trancher par les sœurs** — le plus gros reste |
| 3 | `kraftstoffRepository.belegPruefen` (corps `:1536`, **façade citée `:2534`**) | `:1574` sous `if (delta !== 0)` | **DÉFAUT, mesuré par D1** — ne pas sortir |
| 5 | `chatRepository.senden` | **aucun appel d'avis dans le corps** `:705-783` — mais la porte **délègue** à `fassadeSenden` dès sa première ligne | **NON TRANCHÉ : il faut suivre le délégué** |
| 1 | `durchfuehrungRepository.setzen` | `:359` sous `if (maId)` ; `:441` sous `if (status === "durchgefuehrt" && maId)` | à trancher par les sœurs |
| 1 | `lnManagementRepository.ablehnen` | `:487` sous `if (maId)` ; `:498` sous `if (eskalation)` | idem |
| 1 | `verwaltungRepository.urlaubStornieren` (corps `:2479`, **façade citée `:3205`**) | `:2520` sous `if (maId)` | idem |
| 2 | `lnPostfachRepository.kwOeffnen` · `erwartungZuruecknehmen` | avis **sans garde dans les 6 lignes au-dessus** | à relire plus haut |
| 2 | `abschlussRepository.oeffnen` · `schliessen` | avis **sans garde dans les 6 lignes au-dessus** | à relire plus haut |
| 3 | `unterkunftRepository.tagSetzen` · `lnDossierRepository.phaseZuruecknehmen` · `durchfuehrungRepository.alleDurchgefuehrt` | **aucun appel d'avis dans le corps** | **NON TRANCHÉ : vérifier qu'elles ne délèguent pas** |

**CE QUE JE NE CONCLUS PAS, ET C'EST LA LEÇON DE `belegPruefen`** :
« aucun appel d'avis dans le corps » **n'est pas** « la porte ne sonne jamais ».
Une porte qui délègue sonne par son délégué — `chatRepository.senden` appelle
`fassadeSenden` à sa première ligne. **Sur les onze lignes, j'en tranche DEUX
(les 19 du covoiturage et les 4 de l'audit, déjà sorties), j'en rends UNE à D1,
et j'en laisse HUIT ouvertes avec ce qu'il faut pour les finir.** Je préfère
huit lignes ouvertes et nommées à huit lignes closes sur une lecture.

---

## 6. LES DÉLÉGUÉS SUIVIS : **`chatRepository.senden` SORT, 5 SUR 5 MESURÉS**

J'avais refusé de conclure sur les quatre lignes « aucun appel d'avis dans le
corps », parce qu'une porte qui délègue sonne par son délégué. **J'ai suivi le
délégué de la plus grosse, et le critère du §5b est rempli deux fois sur deux.**

**LE DÉLÉGUÉ NE SONNE PAS.** `fassadeSenden` (`chat/repository.js:634`) vérifie
le droit et passe la main au backend — aucun avis. **L'avis vit dans `senden`
elle-même, et sous UNE condition :**

```js
chat/repository.js:708
// 12.09.2026 — LE FIL D'UNE ABTEILUNG SONNE CHEZ ELLE, ET NULLE PART AILLEURS.
chat/repository.js:709   if (istAbteilungFaden(konvId)) {
chat/repository.js:719     await laeuteAlle(chatNachrichtNotifs({ … }));
chat/logic.js:566        export const istAbteilungFaden = (konvId) =>
                            String(konvId || "").startsWith("a_");
```

**MESURÉ SUR LES 5 GESTES, ET C'EST 5 SUR 5** — leurs `konvId`, lus dans
`aufruf.objekt` du relevé :

```
d_s_23-11-29-11-26_b7_t3_kamil-nowak__stefan-huber
d_s_23-11-29-11-26_b7_t4_kamil-nowak__stefan-huber
d_s_23-11-29-11-26_b2_t5_camille-perrin__oliver-grant
d_s__b0_t0_camille-perrin__jonas-weber
d_s__b2_t2_camille-perrin__lukas-brandt
```

**Aucun ne commence par `a_`.** Ce sont cinq fils **directs, d'homme à homme**,
nommés par leurs deux personnes. `istAbteilungFaden` est donc **faux pour les
cinq**, et la cloche d'Abteilung ne peut pas partir : **il n'y a pas
d'Abteilung.**

**LE CRITÈRE DU §5b, LES DEUX MOITIÉS :**
- **la maison dit pourquoi** : `:708`, en capitales, « LE FIL D'UNE ABTEILUNG
  SONNE CHEZ ELLE, ET NULLE PART AILLEURS » ;
- **les sœurs font pareil** : `dispoSenden` porte la même garde
  `istAbteilungFaden` (`:828`) et sa propre règle écrite — « La cloche, elle, ne
  va qu'à l'homme : son Abteilung n'a pas à être prévenue de sa propre réponse. »

→ **DÉCISION, pas défaut. Les 5 sortent et vont au registre** : l'oracle de
`chatRepository.senden` doit promettre l'avis **sous condition de fil
d'Abteilung**, pas inconditionnellement.

### 6b. UNE SINGLETONNE QUI VAUT SA LIGNE : L'ORACLE DEMANDE LE CONTRAIRE

`lnDossierRepository.phaseZuruecknehmen` (1 geste, `ln/dossierRepository.js:164`)
**ne contient aucun envoi d'avis — son seul geste de cloche est d'en RETIRER
une** : `await notificationsRepository.zurueckziehen(glockenId(k))` (`:187`).
Et c'est juste : **reprendre une phase, c'est défaire l'annonce, pas en faire
une.** Le registre attend donc un avis **dans la direction inverse** de celle que
la porte a, délibérément, prise. → **registre**, et la correction est de sens,
pas de condition.

### 6c. L'ÉTAT DES 26, APRÈS CETTE PASSE

| | gestes |
|---|---|
| **sortis, mesurés** (`chatRepository.senden` 5, `phaseZuruecknehmen` 1) | **6** |
| **rendus à D1, défaut confirmé** (`belegPruefen`) | **3** |
| **ouverts et nommés**, avec corps réel et garde | **17** |

Le plus gros reste est `koordinationRepository.todoSpeichern` (**4 gestes**,
corps `:236`, façade citée `:1743`), dont l'avis est sous **trois** conditions
— création, assignation, rôle propriétaire. **Il se tranche par les sœurs**, et
je ne l'ai pas fait.

Et les deux dernières « aucun avis dans le corps » restent ouvertes de plein
droit : `unterkunftRepository.tagSetzen` (`:428`) ne délègue à rien qui sonne, et
`durchfuehrungRepository.alleDurchgefuehrt` (`:484`) n'appelle qu'`abschluss`.
**Pour celles-là, « la porte ne sonne jamais » devient plausible — mais
plausible n'est pas mesuré, et c'est exactement ce que `belegPruefen` m'a
appris ce soir.**

---

## 7. `koordinationRepository.todoSpeichern` — **DÉCISION, SOUS LA SEULE RÉSERVE D'UN REJEU**

Le plus gros reste (4 gestes). **Les deux moitiés du critère tiennent à la
source, et je les montre ; la troisième chose, le relevé ne me la donne pas.**

### ① LA MAISON DIT POURQUOI

```js
koordination/repository.js:363
// Wortlaut 18.07 : une NOUVELLE tâche assignée à une Abteilung → ce profil
// reçoit la notification (organiser + tenir la Frist).
koordination/repository.js:365
if (!alt && neu.quelle === "zugewiesen" && neu.besitzerRolle)
  await melde(aufgabeZugewiesenNotif(neu.besitzerRolle, { … }));
```

Trois composants, et une raison pour chacun : **NOUVELLE** (`!alt`),
**assignée** (`quelle === "zugewiesen"`), **à une Abteilung** (`besitzerRolle`).

### ② LES SŒURS FONT PAREIL — LES SEPT, SANS EXCEPTION

Toute la famille `todo*` ne sonne que s'il y a **quelqu'un à prévenir** :

| avis | garde |
|---|---|
| `:500` `todoStatus` | `if (status === "erledigt" && poseur)` |
| `:503` `todoStatus` | le porteur, s'il existe |
| `:562` `todoOrganisation` | `if (neu.zugewiesenVon)` |
| `:613` `todoOrganisationZurueckziehen` | `if (neu.besitzerRolle)` |
| `:665` `todoPruefungAufheben` | `if (t.besitzerRolle)` |
| `:697` `todoOrganisationAkzeptieren` | `if (neu.besitzerRolle)` |
| `:776` `todoLoeschen` | `if (t.zugewiesenVon)` |

**Sept avis, sept gardes, toutes de la même forme.** Aucune sœur ne sonne sans
condition : contrairement à `belegPruefen`, dont les trois sœurs sonnaient
inconditionnellement. **Le critère est rempli des deux côtés.**

### ③ ET L'ENVELOPPE DU DREHBUCH DIT LEQUEL DES TROIS COMPOSANTS PEUT MANQUER

```json
{ "clientRequestId": "r-vt2609-aufg-einsatzleiter-01",
  "besitzerRolle": "einsatzleiter", "quelle": "zugewiesen", … }
```

`quelle` et `besitzerRolle` sont **remplis**. **Seul `!alt` peut faire chuter la
garde** — c'est-à-dire : **ce n'est pas une création.** Et la porte le dit :

```js
koordination/repository.js:334-337
const clientRequestId = !t.id ? (clean(t.clientRequestId) || null) : null;
const gleicherRuf = clientRequestId
  && S.todos.find((x) => x && x.clientRequestId === clientRequestId);
if (gleicherRuf) return gleicherRuf;      // ← AVANT l'écriture ET avant la cloche
```

**Le `clientRequestId` de l'enveloppe est FIXE.** Donc **tout second appel dans
le même monde sort à `:337`, avant l'écriture et avant la cloche** — la garde
d'idempotence, celle que la maison a voulue, et le même patron que le
« ich komme deux fois » du covoiturage.

### ④ CE QUE JE NE PEUX PAS PROUVER, ET C'EST LA TROISIÈME FOIS CETTE NUIT

Il resterait à montrer que l'appel sondé par le contrôle NOTIFICATION **était**
un second appel. **Le relevé ne le dit pas** : `modus: "objet"`,
`aufruf.objekt: null` sur les quatre gestes. **Troisième manifestation de la même
dette de forme**, après `ergebnis` qui ne garde pas le retour de la porte et
l'enveloppe absente de la famille mal formée.

**DONC : décision, sous la seule réserve d'un rejeu**, et la mesure qui
trancherait est petite et nommée — rejouer les 4 gestes en relevant, à chaque
appel, si `gleicherRuf` a été trouvé. **Je ne les sors pas de la file de ma
propre autorité ; je les marque « garde d'idempotence probable, à rejouer »,
avec ce qui précède.** Mais la correction du registre, elle, ne dépend pas du
rejeu : **l'oracle promet l'avis inconditionnellement là où la porte le promet
à la création d'une tâche assignée. C'est faux dans les deux cas.**

---

## 8. `D-JOURNAL-MUET` : **LES DEUX LIGNES SE CONFIRMENT, ET LA MÉTHODE N'EST DONC PAS UN LAISSEZ-PASSER**

Six gestes sur deux lignes, passés au même critère que les avis. **Les deux
fois, le critère échoue sur la moitié « les sœurs font pareil » — donc les deux
fois, c'est un DÉFAUT.** Je le souligne parce que tout ce que j'ai instruit ce
soir sortait de la file : **le critère ne sert pas à vider la file, il sert à
ne garder que ce qui tient.**

### 8a. `anschlaegeRepository.erstellen` — **5 gestes, DÉFAUT CONFIRMÉ**

Le corps `anschlaege/repository.js:72-143` ne contient **qu'un seul**
`logEreignis`, au `:105`, et il est **sous garde** :

```js
anschlaege/repository.js:104   if (quittungen) await sSet(LESUNGEN_KEY, rest);
anschlaege/repository.js:105   await logEreignis({ domaene: "anschlaege",
                                 aktion: "verdraengt", … });   // ← dans le bloc `verdraengt`
```

Il journalise **l'éviction des vieux Aushänge quand la limite `MAX` est
atteinte** — pas la création. **Aucune ligne de journal pour l'acte
lui-même.**

**ET LES TROIS SŒURS DU MÊME FICHIER EN ÉCRIVENT UNE, TOUTES LES TROIS,
SANS CONDITION** : `aendern` (`:202`), `lesungZuruecknehmen` (`:237`),
`loeschen` (`:310`). **La maison journalise donc bien ses actes d'Aushang ; la
création est la seule qui ne le fait pas.** Pas de raison dite, sœurs
unanimes contre → **défaut, et le propre fichier de la maison est le témoin.**

### 8b. `datencenterRepository.einstellungenSpeichern` — **1 geste, DÉFAUT CONFIRMÉ, DE FORME PRÉCISE**

La porte journalise, mais **pour un seul champ du patch** :

```js
datencenter/repository.js:118
if (patch && patch.dokumente) await spure(alt.dokumente, neu.dokumente, akteur);
```

`spure` (`:84`) écrit bien un `logEreignis` de domaine `datencenter` — **donc le
module considère qu'un réglage EST journalisable.** Mais un patch qui touche
autre chose que `dokumente` — une colonne de tri, une préférence — n'écrit
rien. **Aucune raison n'est dite pour ce partage** (le commentaire du `:105`
parle d'idempotence, « RÉENREGISTRER À L'IDENTIQUE N'EST PAS ENREGISTRER », pas
du journal), et les autres portes du module journalisent leurs actes
(`dokumentSetzen` `:135`, `unterlageAnfordern` `:351`).
→ **défaut, et sa forme exacte est : le journal est écrit pour UN champ du patch
et pour aucun autre.** C'est plus précis que « journal muet », et ça désigne le
correctif.

---

## 9. L'ÉTAT EXACT DE LA PART « À ATTRIBUER » — **ET UNE CORRECTION DE MON PROPRE COMPTE**

**J'avais envoyé à la coordination un tableau qui mélangeait deux ensembles** :
les **53 gestes de la part « à attribuer »** (17 lignes) et les **45 gestes de la
famille `D-AVIS-QUI-NE-PART-PAS`** (18 lignes). `belegPruefen` et
`phaseZuruecknehmen` appartiennent à la seconde et **pas** à la première : je les
avais comptés dans les deux. Voici les deux comptes, séparés.

### LA PART « À ATTRIBUER » — 53 gestes, 17 lignes

| | gestes | lignes |
|---|---|---|
| **sortis, mesurés, zéro défaut d'app** | **32** | 7 |
| · `fahrgemeinschaftenRepository.empfangBestaetigen` | 19 | 1 |
| · `chatRepository.senden` | 5 | 1 |
| · les quatre portes de `nichtkonformitaeten` | 4 | 4 |
| · les quatre lignes du mois clos | 4 | 4 → *(3 de D3 bis + `abrechnungNachtragen`)* |
| **CONFIRMÉS défauts d'app** (§8) | **6** | 2 |
| · `anschlaegeRepository.erstellen` · `datencenterRepository.einstellungenSpeichern` | | |
| **ouverts**, tous `D-PORTE-CASSE-A-VIDE` | **15** | 5 |
| · `distanzRepository.setzenViele` 5 · `baustelleCascade.verwaisteBaustellendatenBereinigen` 4 · `faelleRepository.antworten` 3 · `chatRepository.dispoSenden` 2 · `lohnsaetze.stammdatenSchreiben` 1 | | |
| | **53** | **17** |

**Les 15 qui restent sont tous `D-PORTE-CASSE-A-VIDE`, et la file les qualifie
déjà correctement** : « **NON prouvé en production : l'écran passe toujours un
objet. Trou de robustesse d'une ligne.** » Il n'y a donc **rien d'urgent** à y
instruire : la ligne dit déjà ce qu'elle vaut.

### LA FAMILLE `D-AVIS-QUI-NE-PART-PAS` — 45 gestes, 18 lignes

| | gestes |
|---|---|
| **sortis, mesurés** (covoiturage 19, chat 5, audit 4, `phaseZuruecknehmen` 1) | **29** |
| **probable, marqué, NON sorti** (`todoSpeichern`, à rejouer) | **4** |
| **défaut CONFIRMÉ, rendu à D1** (`belegPruefen`) | **3** |
| **ouverts**, corps réel et garde en main | **9** |
| | **45** |

Les 9 ouverts : `durchfuehrungRepository.setzen`, `lnManagementRepository.ablehnen`,
`verwaltungRepository.urlaubStornieren`, `lnPostfachRepository.kwOeffnen` et
`erwartungZuruecknehmen`, `abschlussRepository.oeffnen` et `schliessen`,
`unterkunftRepository.tagSetzen`, `durchfuehrungRepository.alleDurchgefuehrt`.
**Toutes appartiennent à D1, D2 ou D3 : elles ont un propriétaire, et la méthode
est écrite.**
