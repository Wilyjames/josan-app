# M4 · LA FAMILLE **GARDE-MANQUANTE** — 245 gestes — instruite porte par porte, dans la source

**Juge** : M4, seconde fenêtre (`session_01Nt2EGb`), branche **`l4c-m4-b`**.
**Pourquoi cette branche et pas `l4c-m4`** : la coordination a tranché que la
fenêtre `session_01UJbcGhh3efyt1xqogqyX5t` tient le lot. Ce rapport est le SEUL
travail de ma fenêtre qui n'a jamais atteint `l4c-m4` — sept constats lus dans
la source, perdus entre ma première passe et la fusion. Il ne remplace rien :
il AJOUTE, et `FILE-DES-DEFAUTS.md` reste celle de la fenêtre vivante.

**Tête** : `origin/l4c-m4` au moment de l'écriture (14.10.2026, après la fusion).
**Matière** : les 28 `BEWEIS-BANC-<jour>.jsonl` du dernier passage entier.

## CE QUE CE RAPPORT APPORTE, EN UNE TABLE

Les sept lignes ci-dessous ne sont nulle part ailleurs dans le dépôt. Chacune est
une LECTURE DE LA SOURCE, pas une déduction du journal du banc.

| ce que j'ai lu | où | ce que ça règle |
|---|---|---|
| `if (typeof pruefer !== "function") return 0;` **avant** la garde du motif | `einsatzsteuerung/repository.js:186` et `:320` | 2 des 25 cas de ⑤ : le premier argument est une FONCTION, qu'aucun adaptateur ne fabrique depuis un geste JSON |
| `if (!vonKey \|\| !nachKey \|\| !fotoId) return null;` **avant** la garde du motif | `dateien/repository.js:607` | 1 cas de ⑤ |
| `if (!darfDateien(drole)) return null;` — sortie muette sans `drole` | `dateien/repository.js:201` | 1 cas de ⑤ |
| `if (!alt) return { id, schon: true };` **avant** `monatsWache(alt.datum, …)` | `fuhrpark/repository.js:709-719` | `kfzKostenLoeschen` : le verrou du mois n'est jamais atteint quand la ligne n'existe pas |
| `if (!nr \|\| !keys.length) return { zuordnung };` **avant** `rechnungMonatVerriegelt(von)` | `ln/rechnungRepository.js:150-164` | `zeitraumZuordnen` : idem, et la porte porte une décision DATÉE sur ce point (n°465, 12.10.2026) |
| `ablehnungGrundFehler` refuse une Absage sans motif, et écrit « ist Pflicht **—** » (cadratin) | `bestaetigung/versionierung.js:77-82` | la garde EXISTE ; le Drehbuch attend « ist Pflicht **-** » (trait d'union) |
| `MA_ANSICHT_SPERRWORT` s'écrit « Nur-Ansicht **—** im Namen… » et n'est jeté par AUCUN magasin | `lib/roles.js:786` | 3 cas de ⑥ : c'est le mot d'un ÉCRAN en vue empruntée ; le Drehbuch attend « Nur-Ansicht**,** » |
| `fuehrerscheinPruefen` garde TOUT chemin de la création, et le code le date (n°151) | `fahrgemeinschaft/repository.js:127` | 1 cas de ⑥ : l'attente « Kein Fahrer … - Führerschein abgelaufen » est une phrase COMPOSÉE par le Drehbuch |

**LE RÉSULTAT DE LA FAMILLE, ET IL NE BOUGE PAS** : sur 245 gestes où le Drehbuch
attend un refus et où la porte accepte — la famille la plus grave sur le papier —
**il n'y a pas un seul défaut d'app**. Tout va chez K4 et K2.

---

# FAMILLE 1 · **GARDE-MANQUANTE** — 245 gestes — **RANGÉE, et pas un seul défaut d'app**

Le Drehbuch attend un refus (`erwartet: "refus"`), la porte a rendu « ok ».
C'est, sur le papier, la famille la plus grave : un verrou qui cède. **Elle ne
contient aucun verrou cédé**, et c'est mesuré, pas argumenté.

## ① LES 190 GESTES « droit retiré en session » — **DÉFAUT DU DREHBUCH · K4**

190 des 245 attendent le refus de la garde de rôle, mot pour mot celui de
`torWache` (`src/lib/torwache.js:84`) : « Keine Berechtigung: Rolle „X“ darf im
Bereich „Y“ nicht schreiben ». **Les 190 sont de la famille `recht-entzogen`** :
un profil dont le Master vient de retirer le droit pousse la porte.

**LA MESURE QUI TRANCHE.** Le retrait n'est pas une bascule du banc : c'est un
GESTE du Drehbuch qui précède (`kontrollen.mjs:876`, famille `rechte-entzug`,
que les 190 citent dans leur `nach`). Ce geste a été joué 47 fois, et
**47 fois sur 47 il est NICHT_SPIELBAR** :

```
47 rechte-entzug    NICHT_SPIELBAR
47 rechte-rueckgabe NICHT_SPIELBAR
motif : « rechte.schreibrechtSetzen » est définie dans un composant de l'app,
         pas dans le magasin : ce geste se joue à l'écran
```

La porte du retrait est `RECHTE_TOR = "rechte.schreibrechtSetzen"`, et K4 écrit
elle-même où elle vit : `RECHTE_HERKUNFT = "src/legacy/App.jsx:18205"`
(`scripts/v10/lauf4/kontrollen.mjs:82-84`). **C'est un geste d'ÉCRAN.** Au banc,
il ne se joue pas ; **le droit n'a donc jamais été retiré**. Les 190 gestes
suivants ont été joués par un profil qui tenait encore son droit, et la porte a
accepté — **comme elle le doit**.

**Trois mesures de plus, qui disent la même chose par trois chemins :**

| mesure | sur les 190 |
|---|---|
| la matrice nue autorise ce rôle dans le domaine que la garde juge (`darfSchreiben`, droit non retiré) | **133** |
| le fichier de la porte porte PLUSIEURS `torWache(…)`, donc `torBereich` (`banc/tore.mjs:284`) rend `null` : le banc ne sait même pas quel domaine retirer | **53** |
| la porte a sa carte `je` : le banc viserait `koordination`, la garde juge `ziele` | **2** |
| le fichier de la porte ne porte aucune garde (`todoRepository.aufgabeErinnerungenSenden`, `verlaufRepository.richtigstellen`) | **2** |

**LE SENS VOYAGE AVEC LE CHIFFRE.** Ces 190 rouges tomberont **sans que l'app
ait changé d'une ligne**. Et la phrase de la coordination — « zéro verrou
franchi dans toute la campagne » — **tient**, pour la troisième fois et pour la
même raison : la garde n'a pas cédé, **elle n'a pas été interrogée**.

**LA CORRECTION, chez son propriétaire :**
- **K4 · `scripts/v10/lauf4/kontrollen.mjs:863-905`.** Un geste de banc ne doit
  pas dépendre d'un préalable que seul l'écran peut jouer. Soit les 190 portent
  `banc: { spielbar: false, motif: "le retrait du droit se joue à l'écran
  (App.jsx:18205) ; au banc il n'y a rien à retirer" }` — et ils quittent le
  rouge par la vérité —, soit le retrait reçoit un chemin de magasin que le banc
  peut jouer, et les 190 mesurent alors vraiment la garde. **La seconde voie est
  la bonne** : c'est le seul essai de la campagne qui prouve le verrou de rôle,
  et le perdre serait perdre une mesure, pas gagner un vert.
- **K2 · `scripts/v10/lauf4/banc/tore.mjs:270-286`.** `torBereich` reste à
  corriger pour les 53 + 2 : lire la carte `je`, et rendre l'essai INJOUABLE
  avec sa phrase quand le domaine est inconnu, jamais le jouer sur un domaine
  approché. **C'est la même correction que `M4-LIVE-RIGHT-REMOVED.md` demande
  déjà** : une seule correction pour deux familles.

## ② LES 17 GABARITS NON SUBSTITUÉS — **DÉFAUT DU DREHBUCH · K4**

17 gestes attendent un refus dont le texte porte encore son gabarit :
« Kollision: **{key}** », « Kollision: **{clé}** », « Kollision: **{k}** »,
« Monat **{m}** ist geschlossen — **{was}** nicht mehr möglich »,
« Büro-Monat **{monat}** ist geschlossen. ». **Aucun message de l'app ne peut
jamais égaler ces phrases** : l'attente est inatteignable par construction, quel
que soit le comportement de la porte.

Portes touchées : `planungRepository.writeIndex`, les cinq portes de
`notificationsRepository` (`erinnern`, `sende`, `sendeAlle`, `zurueckziehen`,
`zurueckziehenAlle`), `lohnkostenRepository.hinterlegen`,
`todoRepository.aufgabeErinnerungenSenden`, les portes de
`fahrgemeinschaft` (`empfangBestaetigen`, `fahrerAusgefallen`, `fahrerZurueck`
dans ses deux magasins), `fuhrparkRepository.panneMelden`,
`bueroRepository.bearbeiten`, `bueroRepository.konditionSetzen`.

**Correction · K4** : substituer la clef, le mois et le « was » à la fabrication
du geste, ou déclarer l'attente par son NOYAU stable (« ist geschlossen ») et
non par une phrase entière. Un essai dont l'attente ne peut pas être satisfaite
n'est pas un essai.

## ③ LES 2 CODES AU LIEU D'UNE PHRASE — **DÉFAUT DU DREHBUCH · K4**

`bestaetigungRepository.zeileEntfernt` (×2) attend le refus « **ohne_grund** » —
un CODE de registre, pas une phrase d'app. Même cause que ②, même correction.

## ④ LES 4 DESCRIPTIONS FRANÇAISES — **DÉFAUT DU DREHBUCH · K4**

Quatre attentes portent une PHRASE DESCRIPTIVE en français là où il faut le
message allemand de la porte :

| porte | ce que l'attente dit |
|---|---|
| `planungRepository.writeWeekZusammengefuehrt` | « M03 est en Sicherheitsunterweisung ce jour : le plan refuse et nomme le motif » |
| `planungRepository.writeWeekZusammengefuehrt` | « le document de M06 a expiré le 02.12 : le plan refuse la cellule et nomme le document et sa date » |
| `fgVorschlagRepository.speichern` | « refus introuvable dans la source (voir le compte rendu K4) » |
| `notificationsRepository.savePushSubscription` | « Vue empruntée : la section BENACHRICHTIGUNGEN et la section Passwort ne sont pas rendues du tout » |

La troisième est la plus claire : **K4 écrit elle-même que le refus est
introuvable dans la source**, et le geste l'attend quand même. La quatrième
décrit un ÉCRAN (deux sections non rendues) : une porte de magasin ne peut pas
la dire. **Correction · K4** : donner la phrase de la porte, ou déclarer le
geste injouable au banc avec ce motif.

## ⑤ LES 25 OÙ LA GARDE EXISTE ET N'A PAS ÉTÉ ATTEINTE — **BRUIT D'INSTRUMENT · K4 et K2**

25 gestes attendent un refus **dont la phrase EXISTE mot pour mot dans la
source de l'app**. La garde est donc là. Elle n'a pas mordu, et **22 des 25 ont
été joués SANS OBJET** (`aufruf.objekt = null`). 17 des 25 sont de la famille
`ohne-grund` : l'essai veut omettre le MOTIF, et il omet aussi l'OBJET.

**Mesuré dans le code, porte par porte — chacune rend une valeur anodine AVANT
de demander son motif :**

| porte | la ligne qui sort avant la garde |
|---|---|
| `faelleRepository.entfernenWo` (`einsatzsteuerung/repository.js:186`) | `if (typeof pruefer !== "function") return 0;` — le premier argument est une FONCTION, qu'aucun adaptateur ne fabrique depuis un geste JSON |
| `distanzRepository.entfernenWo` (`einsatzsteuerung/repository.js:320`) | la même ligne, la même porte sœur |
| `dateienRepository.fotoVerschieben` (`dateien/repository.js:607`) | `if (!vonKey || !nachKey || !fotoId) return null;` |
| `dateienRepository.statusEntfernen` (`dateien/repository.js:201`) | `if (!darfDateien(drole)) return null;` — sans `drole` passé, sortie muette |
| `fuhrparkRepository.kfzKostenLoeschen` (`fuhrpark/repository.js:709`) | `if (!alt) return { id, schon: true };` **avant** `monatsWache(alt.datum, …)` |
| `rechnungRepository.zeitraumZuordnen` (`ln/rechnungRepository.js:150`) | `if (!nr || !keys.length) return { zuordnung };` **avant** `rechnungMonatVerriegelt(von)` |

Les quatre premières sont **lues dans le code d'aujourd'hui**. Les autres
(`zielLoeschen`, `berichtLoeschen`, `inventarLoeschen`, `bewegungLoeschen`,
`stellungnahmeLoeschen`, `regelnZuruecksetzen`, `unterkunftRepository.loeschen`,
`unterkunftZahlungRepository.loeschen`, `lnManagementRepository.ablehnen`) ont
la MÊME forme — un `id` positionnel, puis une recherche dans le magasin — et je
les range **PRÉSUMÉES de même cause, non lues une à une** : je le dis plutôt que
de le cacher. La mesure qui les trancherait, et que je nomme : rejouer chaque
`ohne-grund` **avec un objet réel du monde et sans motif**, et voir si la porte
refuse.

**Correction · K4** : un essai `ohne-grund` doit porter un OBJET réel. **K2** :
l'adaptateur doit refuser de jouer un geste dont il ne sait pas construire les
arguments (une fonction, un `id` absent) plutôt que d'appeler la porte à vide —
un appel à vide rend « ok » et peint un faux rouge.

## ⑥ LES 7 OÙ LA PHRASE ALLEMANDE EST ABSENTE DE LA SOURCE — **6 DREHBUCH, 1 FORME**

| porte | ce que j'ai mesuré | rangement |
|---|---|---|
| `bestaetigungRepository.antwort` | la garde **existe** : `ablehnungGrundFehler` (`bestaetigung/versionierung.js:77-82`) refuse une Absage sans motif. Elle écrit « ist Pflicht **—** » (cadratin) ; le Drehbuch attend « ist Pflicht **-** » (trait d'union). Et la porte a rendu « ok », donc la garde n'a pas été interrogée : `status` n'était pas `abgelehnt`, ou un motif a été fourni | **bruit d'instrument · K2** (l'appel fournit ce que l'essai veut omettre) + **forme · K4** (le cadratin) |
| `sonstigeAntraegeRepository.checkinBuchen`, `notificationsRepository.sende`, `abwesenheitTor.erfassen` | les trois attendent `MA_ANSICHT_SPERRWORT` (`src/lib/roles.js:786`). C'est le mot d'un ÉCRAN en vue empruntée, et il s'écrit « Nur-Ansicht **—** im Namen… » ; le Drehbuch attend « Nur-Ansicht**,** im Namen… ». Aucune porte de magasin ne lit ce mode | **défaut du Drehbuch · K4** |
| `fuhrparkRepository.kfzKostenLoeschen` | la garde du mois **existe** (`monatsWache`, `fuhrpark/repository.js:142-149`), le texte diffère d'un tiret, et le geste a été joué sans objet | **défaut du Drehbuch · K4** (voir ⑤) |
| `rechnungRepository.zeitraumZuordnen` | `rechnungMonatVerriegelt(von)` **existe** (l.164), derrière deux sorties anticipées | **bruit d'instrument · K2** (voir ⑤) |
| `fahrgemeinschaftRepository.anlegen` | `fuehrerscheinPruefen` **existe** et garde TOUT chemin — le code le dit et le datte (n°151, `fahrgemeinschaft/repository.js:127`). L'attente « Kein Fahrer mit abgelaufenem Führerschein - Führerschein abgelaufen » est une phrase COMPOSÉE de deux morceaux par le Drehbuch | **défaut du Drehbuch · K4** |

## LA RÉSERVE QUE JE NOMME, ET QUE JE NE TRANCHE PAS

`fuhrparkRepository.kfzKostenLoeschen` et `rechnungRepository.zeitraumZuordnen`
consultent le verrou du mois **après** leur sortie anticipée. Effacer une ligne
qui n'existe pas, ou reposer un lot déjà posé, répond donc « ok » dans un mois
CLOS, sans jamais demander au verrou. **Rien ne bouge dans le monde** — aucun
verrou n'est franchi, et je ne range donc pas cela en défaut. Mais l'ordre est
le même que celui qui, ailleurs, a déjà laissé fuir un verrou rétroactif
(JOSAN-P1-023, cité dans `bestaetigung/repository.js:141`). `zeitraumZuordnen`
porte d'ailleurs une décision DATÉE et motivée sur ce point (n°465, 12.10.2026) :
celle-là est voulue. Pour `kfzKostenLoeschen`, personne ne l'a écrite. **La
question est pour le propriétaire, pas pour moi.**

---

