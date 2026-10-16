# BUGS-947 — RAPPORT DU LOT L05
## `src/lib/dokument`, `src/lib/assistent`, `src/lib/smart`, `src/modules/smart`, `src/modules/assistent`

Branche : `bugs947/l05-dokument-assistent`
Base : `origin/bugs947/base` (= `76b259d1c` = `origin/v2-socle`)

---

## 1. LE COMPTE

| | C-SUR | HIGH | MEDIUM | LOW | total |
|---|---|---|---|---|---|
| au rapport d'audit | 8 | 1 | 30 | 63 | **102** |
| CORRIGE | 8 | 1 | 30 | 62 | **101** |
| REJETE avec motif | 0 | 0 | 0 | 1 | **1** |
| NON FAIT | 0 | 0 | 0 | 0 | **0** |

**59 bancs de non-regression** neufs dans `src/__tests__/bugs947/l05/` : les
huit C-SUR, le HIGH, les trente MEDIUM, le defaut refuse (son banc EST sa
preuve), dix-huit LOW, **et S092-9 — un defaut de MA main, hors cahier, trouve
en me relisant (§5bis).** Chacun a ete joue contre le fichier d'avant, tire de
`origin/bugs947/base`, et chacun y est ROUGE.

Verification, dans l'ordre de la consigne §6, mesuree le 16.10.2026 :

```
TZ=Europe/Berlin npx vitest run src/__tests__/bugs947/l05 --maxWorkers=1
    → 58 fichiers, 263 tests, verts
TZ=Europe/Berlin npx vitest run src/lib/dokument/__tests__ src/modules/dateien/__tests__ \
    src/lib/assistent/__tests__ src/modules/assistent/__tests__ \
    src/lib/smart/__tests__ src/modules/smart/__tests__ --maxWorkers=1
    → 170 fichiers, 1864 tests (bancs de mon lot compris) : 1863 verts,
      UN rouge, et c'est le couple d'i18n du §2.1 — voir juste dessous
npx eslint src/lib/dokument src/lib/assistent src/lib/smart src/modules/smart \
    src/modules/assistent src/__tests__/bugs947
    → zero probleme
```

### LE SEUL ROUGE DE CETTE BRANCHE, ET IL EST VOULU

`src/modules/dateien/__tests__/f4-dokument-ansicht-charte-und-sprachen.test.js`
et `src/lib/__tests__/wortlaut-263-das-vertrauensdossier.test.js` portent
**six assertions** qui reclament les cinq langues des deux phrases livrees par
`98e483b5c`. Ces traductions sont dans `src/i18n.auto.js` sur
`bugs947/coordination` (**`664fe5fd1`**) : un fichier hors de mon perimetre,
que la consigne §3 m'interdit de commiter. Les deux moities ne sont donc vertes
qu'ENSEMBLE, et c'est exactement le protocole annonce au §2.1.

| ce qui est dans l'arbre | balayage large |
|---|---|
| ma branche + `i18n.auto.js` de `664fe5fd1` | **61 fichiers / 405 tests verts** — les deux bancs ci-dessus, `s8-kette-assistent.test.js` (la troisieme couverture d'i18n qui itere des valeurs vives), et mes 58 bancs |
| ma branche seule | les memes, moins **6 assertions** dans ces deux fichiers, qui ne nomment QUE mes deux phrases |

**Un seul sur MA branche — mais un SECOND apparait a la fusion avec L03**, et
il n'est pas de mon fait ni du sien : mon banc `S084-6.test.js` tombe parce que
`arbzgMessung` ne replie pas les cellules en double avant de mesurer les creux
de repos. Le geste est chez L03, la mesure est faite dans les deux sens, et
tout est au **§2.5bis — a lire avant de fusionner.**

Le balayage large couvre les bancs d'i18n et de libelles qui vivent hors de mon
perimetre et qui accusent mon code : `src/lib/__tests__`,
`src/modules/dateien/__tests__` et `src/__tests__`. La verification s'est faite
en posant temporairement le fichier de la coordination dans l'arbre, puis
`git checkout -- src/i18n.auto.js` : **je ne l'ai pas commis.**

### Le lint n'etait PAS a zero sur la base

Contrairement a la consigne §6, `npm run lint` rend **23 problemes (20 erreurs,
3 avertissements) sur `origin/bugs947/base`**, avant toute modification
(verifie par `git stash`). Un seul est dans mon perimetre — un import
`boxenBilanz` non utilise dans
`src/lib/dokument/__tests__/wortlaut-516-ln-aus-echten-daten.test.js` — et il
est **repare**. Les vingt-deux autres sont hors de mon perimetre : je ne les ai
pas touches. C'est a router.

### Un rouge pre-existant, et il n'est pas a moi

`src/lib/dokument/__tests__` porte un banc (`k0/k1 nachweis paket`) qui rougit
sur la base avec `expected '07.10.2026 01:30' to be '07.10.2026 03:30'`. Il
rougit **sous `TZ=UTC` uniquement** : il suppose le fuseau de la maison. Prouve
pre-existant par `git stash`. Tous les chiffres ci-dessus sont donc mesures avec
`TZ=Europe/Berlin`, comme la coordination l'a demande.

---

## 2. CE QUI DOIT ETRE ROUTE — fichiers hors de mon perimetre

Aucune de ces lignes n'a ete ecrite par moi : la consigne §3 l'interdit. Chacune
est le reste d'une correction dont la moitie est livree.

### 2.1 `src/i18n.auto.js` (tenu par la coordination, branche `bugs947/coordination`)

Quatre phrases allemandes de mon perimetre demandaient leurs cinq langues.
**Elles les ont toutes les quatre depuis le 16.10.2026** : la coordination les a
posees dans `src/i18n.auto.js` sur `bugs947/coordination` (`664fe5fd1`, 20
lignes, un fichier). Les valeurs restent ci-dessous, dans les deux blocs
delimites et lisibles par programme, pour que la verification reste jouable des
deux cotes.
Le vocabulaire est celui que le depot emploie DEJA : `Auftraege` se rend par
« travaux / jobs / gorevler / zadania / sarcini » (cf. « Die Auftragsliste wurde
nicht gelesen. »), `Daueraufträge` par « ordres permanents / standing orders /
kalici talimatlar / zlecenia stale / comenzi permanente », `Rückweg` par
« chemin de retour / return path / geri donus / droga powrotna / cale de retur »,
et la mise en garde apres tiret cadratin se rend par un DEUX-POINTS dans les
cinq langues (cf. « Teilen angefragt — eine Zustellung ist damit nicht belegt »).

#### ACTIF — la chaine allemande est deja celle que le code passe a `tt()`

**Les QUATRE y sont maintenant** : les deux dernieres ont rejoint ce bloc le
16.10.2026, quand la coordination a pose leurs traductions (`664fe5fd1`) et que
j'ai livre les deux lignes de code qui les rendent vives (`98e483b5c`). Le bloc
COUPLE ci-dessous est donc VIDE, et c'est son etat normal desormais.

Verifiable sur `bugs947/l05-dokument-assistent`, une expression par ligne :
`abendSaetze(...).find((x) => x.id === "ohne_zeit").text` ·
`DAUER_REFUS.zu_viele.text` · `DOKUMENT_REFUS.rueckweg_fehlgeschlagen` ·
`DIMENSION_SATZ["umlauf.heruntergeladen"]`.

<!-- BUGS947:L05:I18N:DEBUT -->

| de | fr | en | tr | pl | ro |
|---|---|---|---|---|---|
| `Einige Aufträge tragen keine lesbare Zeit; sie lassen sich keinem Tag zuordnen.` | Certains travaux ne portent pas d'heure lisible ; ils ne peuvent être rattachés à aucun jour. | Some jobs carry no readable time; they cannot be assigned to any day. | Bazı görevlerde okunabilir bir saat yok; hiçbir güne atanamıyorlar. | Niektóre zadania nie mają czytelnej godziny; nie można ich przypisać do żadnego dnia. | Unele sarcini nu au o oră lizibilă; nu pot fi atribuite niciunei zile. |
| `Es gibt schon zu viele laufende Daueraufträge. Beende einen, dann geht der neue.` | Il y a déjà trop d'ordres permanents en cours. Termines-en un, et le nouveau passera. | There are already too many standing orders running. End one, then the new one will go through. | Zaten çalışan çok fazla kalıcı talimat var. Birini bitir, sonra yenisi geçer. | Jest już za dużo działających zleceń stałych. Zakończ jedno, wtedy nowe przejdzie. | Există deja prea multe comenzi permanente în desfășurare. Încheie una, apoi trece cea nouă. |
| `Die Unterschrift ist gespeichert, aber der Rückweg ist fehlgeschlagen.` | La signature est enregistrée, mais le chemin de retour a échoué. | The signature is saved, but the return path failed. | İmza kaydedildi, ancak geri dönüş başarısız oldu. | Podpis jest zapisany, ale droga powrotna nie powiodła się. | Semnătura este salvată, dar calea de retur a eșuat. |
| `Heruntergeladen — eine Zustellung ist damit nicht belegt` | Téléchargé : rien ne prouve une remise | Downloaded: no delivery is proven by this | İndirildi: bu bir teslimi kanıtlamaz | Pobrane: to nie dowodzi dostarczenia | Descărcat: aceasta nu dovedește o livrare |

<!-- BUGS947:L05:I18N:FIN -->

L'ancienne phrase de `abend.js`
(« …sie stehen in keinem der drei Abschnitte. ») reste traduite dans le fichier
et n'est plus employee par personne : elle peut partir avec les quatre entrees,
ou rester, elle ne gene pas.

#### COUPLE — LIVRE. Les traductions sont posees, les deux lignes de code aussi

**Etat au 16.10.2026 : les deux moities sont en place.** La coordination a pose
les cinq langues des deux phrases dans `src/i18n.auto.js` sur
`bugs947/coordination`, commit **`664fe5fd1`** (20 lignes, un fichier), et j'ai
livre le meme jour les deux lignes de code qui les rendent vives, commit
`98e483b5c` sur `bugs947/l05-dokument-assistent`.

Ces deux phrases etaient **absentes du code** jusque-la, et c'etait voulu : les
poser avant que `i18n.auto.js` ne les porte rougit deux bancs hors de mon
perimetre qui iterent les valeurs VIVES, pas une liste figee —
`src/modules/dateien/__tests__/f4-…test.js:215`
(`for (const phrase of Object.values(DOKUMENT_REFUS))`) et
`src/lib/__tests__/wortlaut-263-…test.js:993-1010` pour `DIMENSION_SATZ`.
J'avais donc laisse, dans les deux cas, un libelle DEJA traduit qui ne mente
pas (`Aktion fehlgeschlagen` ; `Noch nicht versendet` via `zu_senden`).

**LA CONSEQUENCE, MESUREE DANS LES DEUX SENS — a lire avant de fusionner.** Ma
branche SEULE ne porte pas `i18n.auto.js` (hors perimetre, consigne §3), donc
les deux moities ne sont vertes qu'ENSEMBLE. Mesure, le 16.10.2026, sur
`src/lib/__tests__/wortlaut-263-…test.js` et
`src/modules/dateien/__tests__/f4-…test.js` :

| ce qui est en place | resultat |
|---|---|
| ma branche + `i18n.auto.js` de `664fe5fd1` | **61 fichiers / 405 tests verts** (les deux bancs ci-dessus, `s8-kette-assistent`, et mes 58 bancs) |
| ma branche SEULE, `i18n.auto.js` de la base | **6 assertions rouges / 113** : `fr, en, tr, pl, ro` sur « chaque phrase des dimensions… » (chacune nomme `Heruntergeladen — eine Zustellung ist damit nicht belegt`), et « les neuf motifs de refus se disent dans les cinq langues » (qui nomme `Die Unterschrift ist gespeichert, aber der Rückweg ist fehlgeschlagen.`) |

Les six assertions ne nomment QUE mes deux phrases, et rien d'autre : le couple
est exact et reciproque. **Fusionner `664fe5fd1` dans le meme lot que ma branche
les eteint toutes les six.** Je n'ai pas commis `i18n.auto.js` : la verification
ci-dessus s'est faite en posant temporairement le fichier de la coordination
dans l'arbre, puis `git checkout -- src/i18n.auto.js`.

**Ce bloc est volontairement VIDE depuis le 16.10.2026.** Ses deux phrases ont
rejoint le bloc ACTIF ci-dessus : elles sont dans le code (`98e483b5c`) et dans
`i18n.auto.js` (`664fe5fd1`). Ton verificateur demandait les chaines de ce bloc
ABSENTES du code et celles du bloc ACTIF PRESENTES ; les deux sens restent donc
vrais, sans rien changer chez toi. Le bloc reste en place, vide, pour le cas ou
une phrase neuve de mon perimetre aurait de nouveau besoin d'attendre ses
traductions.

<!-- BUGS947:L05:I18N-COUPLE:DEBUT -->

| de | fr | en | tr | pl | ro |
|---|---|---|---|---|---|

<!-- BUGS947:L05:I18N-COUPLE:FIN -->

Les deux lignes qui les rendent vives — **livrees** dans `98e483b5c` :

| defaut | fichier (le mien) | ce qui a change |
|---|---|---|
| S050-8 | `src/lib/dokument/objekt.js` l.221 | `DOKUMENT_REFUS.rueckweg_fehlgeschlagen` passe de `"Aktion fehlgeschlagen"` (generique) a `"Die Unterschrift ist gespeichert, aber der Rückweg ist fehlgeschlagen."`. Le CODE du refus etait deja distinct depuis `547f2ef02` et portait deja `{ grund, unterschrift: "gespeichert" }` ; seule la phrase montree restait generique — elle ne disait que la moitie de l'histoire, en laissant croire que rien n'avait abouti. Banc `S050-8.test.js` : une assertion de plus, qui exige les DEUX faits dans la phrase et refuse le generique. |
| S058-8, S059-1 | `src/lib/dokument/vertrauen.js` l.877, l.900, l.1044, l.1058 | un etat `heruntergeladen` ajoute a `DIMENSION_LAGEN.umlauf` (vocabulaire FERME : un etat non declare rougit `wortlaut-263:865`), sa phrase dans `DIMENSION_SATZ`, et les DEUX branches du telechargement qui pointent sur lui au lieu de `zu_senden` — la marque de distribution (l.1044) et le journal de circulation (l.1058). `zu_senden` disait vrai sur l'app (« rien n'est parti par l'app ») et faux sur le fait (la piece EST sortie) ; la phrase propre dit vrai sur les deux. Bancs `S058-8.test.js` / `S059-1.test.js` : l'assertion negative (`not.toBe("app_gesendet")`) est devenue positive, et un test de plus garde le vocabulaire ferme et l'unicite de la phrase. |

**Reste a router apres ca : la pastille de L08 (§2.2), et ce n'est pas un
agrement.** `DIM_CHIP` rend `"slate"` par defaut, et `slate` n'est pas une
couleur fade : par la charte 4B, c'est l'ENONCE « ceci n'a pas ete mesure ».
Un telechargement, lui, est mesure. Avant ma ligne il tombait sur `zu_senden`
→ `amber` ; il tombe desormais sur le defaut `slate`, qui **contredit le texte
juste au-dessus de lui**, dans le vocabulaire meme de la maison. Aucun banc ne
couple les deux listes, donc rien ne rougit : c'est un ecran qui se dedit en
silence, ce qui est pire qu'un banc rouge. `"heruntergeladen": "amber"` le
remet d'aplomb. **Jamais `green`**, dans aucun cas : rien ne prouve une remise.
La coordination a fait de cette pastille un **bloquant de deploiement**, et
c'est le bon niveau.

### 2.2 `src/modules/dateien/components/DokumentAnsicht.jsx` (lot L08)

| defaut | quoi |
|---|---|
| S058-8, S059-1 | ligne 153-160, `DIM_FARBE` : ajouter `"heruntergeladen": "amber"`. **BLOQUANT POUR LE DEPLOIEMENT** (decision de la coordination, 16.10.2026). L'etat est vif depuis `98e483b5c` (§2.1), donc la ligne manque MAINTENANT. `DIM_CHIP` rend `"slate"` par defaut, et `slate` n'est pas une couleur fade : par la charte 4B, c'est l'ENONCE « ceci n'a pas ete mesure ». Un telechargement est mesure. L'ecran peindrait donc, sous une phrase qui dit le fait, une pastille qui dit qu'il n'y a pas de fait — il se dedit lui-meme. Avant, le telechargement tombait sur `zu_senden` → `amber`. `amber` le remet d'aplomb. **Jamais `green`** : rien ne prouve une remise (le faux vert du §3.4). Aucun banc ne couple `DIMENSION_LAGEN` a `DIM_FARBE` : rien ne rougira pour prevenir, et c'est precisement pourquoi cette ligne est ecrite ici en clair. |

### 2.2bis `src/__tests__/seiten-abdeckung.test.js` + `src/diagnose/seiten-abdeckung.json` (hors perimetre)

Ce n'est pas un defaut de ma liste, c'est un **piege de mesure** que j'ai
rencontre en jouant un balayage large, et qui vaut pour les seize lots :

**ce banc ECRIT dans un fichier SUIVI PAR GIT.** Le jouer salit
`src/diagnose/seiten-abdeckung.json` — 183 lignes changees, dont `erzeugtAm`,
`leserEmpreinte` et des compteurs d'octets. Un lot qui mesure large, puis fait
`git add -A` ou `git commit -a`, **emporte ce fichier dans son paquet sans
l'avoir voulu**, et deux lots qui le font se marchent dessus a la fusion.

Je l'ai remis en etat par `git checkout -- src/diagnose/seiten-abdeckung.json`
et je n'ai jamais `git add` autre chose que des chemins nommes un par un. A
router comme une consigne a toute la campagne, pas comme une correction :
soit le banc ecrit ailleurs (hors de l'arbre suivi), soit le fichier sort du
suivi, soit la consigne §6 dit de ne pas jouer `src/__tests__` en balayage.
Les deux fichiers sont hors de mon perimetre, je n'y ai pas touche.

### 2.3 `src/lib/__tests__/wortlaut-263-das-vertrauensdossier.test.js` (hors perimetre)

| defaut | quoi |
|---|---|
| S058-2, S058-3 | ligne 521 : le banc exige `freigabePapierPruefen(dok, gabarit, { seiten: 1 })` → `null`, c'est-a-dire qu'un plan qui ne porte QUE son nombre de pages libere le papier. Ma correction cherche chaque obligation a sa place dans le plan ; je l'ai donc **restreinte aux plans qui portent `bloecke`**, pour ne pas rougir ce banc. Reste a faire quand ce banc pourra bouger : refuser aussi un plan trop maigre (`{ seiten: 1 }` sans bloc) au lieu de le laisser passer. |

### 2.4 `src/lib/dates.js` (lots L03 / L04)

| defaut | quoi |
|---|---|
| S082-2 | `isoWeek` (l.6) lit le jour **LOCAL** de la Date qu'on lui donne : sous un fuseau a +13 ou -12, midi UTC change de date. J'ai contourne en lui passant MIDI DU JOUR VOULU (l'idiome que `dokument/suche.js` emploie deja). La corriger a la source vaudrait mieux. |
| S187-7, S188-3 | `src/lib/dates.js` gagnerait a exporter un `berlinInstant` (une heure MURALE de Berlin → un instant). **Trois** modules fabriquent aujourd'hui chacun le leur : `src/modules/material/logic.js` (l'original, etalon n°252), `src/lib/smart/dossierBestand.js` (le mien) et `src/lib/dokument/leser.js` (qui emprunte `berlinTagEnde` a material). Trois lectures d'une meme regle finissent par diverger. |

### 2.5 `src/lib/arbzg.js` (lots L03 / L04)

| defaut | quoi |
|---|---|
| S084-6 | `ruheLuecken` ne porte que `{ tag, minuten }`, soit le jour de la vacation qui SUIT le creux. On ne peut donc pas designer un creux par ses DEUX bords : le repos qui suit une Schicht parait sous la vacation suivante, qu'il precede. Chaque creux est nomme une fois, ce qui est juste ; porter les deux bords permettrait de le montrer des deux cotes. **ROUTE ET FAIT par L03 (`vonTag` / `vonVorwoche`), et `tag` a garde son sens exact. Mais ce routage a decouvert autre chose — voir le §2.5bis, a lire avant de fusionner.** |

### 2.5bis `src/lib/arbzg.js` (lot L03) — LA SUITE DU §2.5 : le routage a ete fait, et il a eu une consequence

Ma correction S084-6 est livree et verte sur ma branche. Mais elle repose sur
une propriete de `arbzgMessung` que L03 change, et **mon banc `S084-6.test.js`
tombe a la fusion avec `bugs947/l03-lib-paie-plan`** : deux echecs, et aucun
autre banc des deux lots ne bouge (mesure sur une fusion d'essai jetable, 363
tests). Ce n'est ni un defaut de ma correction ni un defaut de la sienne.

**La cause.** Le defaut `JOSAN-V2-R06` de L03 garde desormais les creux de repos
NEGATIFS a zero minute, au lieu de les jeter — ce qui est juste, un
chevauchement est le pire manquement au repos qui soit. Mais `arbzgMessung` ne
replie pas les cellules en DOUBLE avant de mesurer : deux Einsaetze du meme
homme aux memes bornes sont lus comme deux vacations qui se chevauchent, et
rendent un repos de zero minute **de ce jour contre lui-meme**
(`vonTag === tag`, `minuten: 0`). Les deux bords ajoutes par L03 sont
innocents : `tag` garde exactement son sens, et mon filtre de jour marche
comme avant.

**Pourquoi le geste ne peut pas etre chez moi.** Mesure : la meme vacation
saisie deux fois et DEUX vacations qui se chevauchent vraiment rendent une
sortie **identique bit pour bit**. Aucun lecteur en aval ne peut les
distinguer ; tout filtre qui tuerait le fantome tuerait aussi les vrais
chevauchements du meme jour, c'est-a-dire un faux vert sur la pire infraction
au repos. Le discriminant n'existe qu'en amont, la ou les cellules brutes sont
encore visibles. C'est un argument de necessite, pas de perimetre.

**Que la forme est REELLE, et par la route la plus courte.** `weekEinsaetze`
rend un Einsatz par (bloc, jour, **ligne d'equipe**)
(`id: ${week.tag}_${bi}_${d}_${pi}`), tandis que l'horaire et le `sid` vivent
sur `days[d]`, **partages par toutes les lignes**. Un homme nomme deux fois
dans l'equipe d'UN SEUL Kasten donne donc deux Einsaetze aux memes bornes et
au meme `sid` par CONSTRUCTION. Mesure : un plan sain rend un creux de 420 min ;
la meme semaine avec une ligne d'equipe dupliquee rend **deux infractions au
repos qui n'existent pas**, en plus de la vraie. Et la maison connait cet etat :
`App.jsx:7762` le compte (`dayCount`), `10025` le pose (`doppelt`) et `10748`
l'AFFICHE — pastille ambre « Doppel: 2× », infobulle « Am selben Tag mehrfach
eingeplant ». Elle le signale, elle ne l'empeche pas.

**Et une route que la pastille ne couvre PAS.** `e.name` vaut
`abgerechnet || gemeldet` (`effektiveZelle`), alors que `dayCount` compte sur
`e.gm` SEUL et saute les lignes sans `gemeldet`. Un REMPLACEMENT — Sinan prevu,
Adel decompte, sur une ligne a cote d'une ligne ou Adel est deja nomme — donne
donc deux Einsaetze effectifs d'Adel, les memes deux fantomes, et **aucune
pastille** : `gemeldet` vaut Adel une fois et Sinan une fois. Mesure cote a
cote : sorties `ruheLuecken` identiques dans les deux cas, pastille a 2 dans le
premier, a 1 et 1 dans le second. La route silencieuse est la plus banale des
deux, et c'est un remplacement, pas une anomalie.

**Route a L03** (decision de la coordination : la correction ET son banc dans
le meme commit, chez lui). Un repliement des segments identiques avant la
mesure — cle `${tag}|${debut}|${fin}` — couvre les DEUX routes, puisqu'elles
produisent les memes segments. Mesure sur la fusion d'essai : **363 tests
verts**, tous les bancs de L03 compris (`JOSAN-V2-R06`,
`L05-ruheLuecken-zwei-raender`, `S032-3`, `L16-29`), le banc `g2` qui croise
les deux lectures de la loi, et **mon `S084-6.test.js` inchange** — ce qui est
la preuve que son attente etait la regle et non la forme de la donnee. Le
repliement ne masque pas le probleme de double DECOMPTE du cas « remplacement »,
qui est une affaire de paie et vit ailleurs ; il corrige la lecture du REPOS.

**A verifier, et ce n'est pas a moi :** `arbzgMap` est la jumelle de
`arbzgMessung` et le commentaire de L03 dit que la correction du defaut 29
porte « ici ET dans `arbzgMap` ». Si la jumelle porte le meme fantome, le banc
`g2` qui croise les deux ne le verra jamais, puisque les deux se tromperaient
pareil. **Deux instruments faux de la meme facon se valident l'un l'autre.**

Je n'ai touche ni a `arbzg.js` (il est a L03) ni a mon banc : s'il redevient
vert sans etre modifie, c'est la preuve qui compte.


---

## 3. INSERTIONS SIGNALEES

`src/legacy/App.jsx` : **jamais ouvert en ecriture** (consigne §4). Aucune
insertion a recaler.

Deux fonctions neuves sont exportees dans mon perimetre, et j'ai cherche leur
nom dans TOUT le depot avant de les poser :

| nouvel export | fichier | verification |
|---|---|---|
| `planPlatzFuer` | `src/lib/dokument/vertrauen.js` | nom libre. **Elle s'est d'abord appelee `planOrt`, et c'etait un piege** : `planOrt` est deja, dans la maison, l'ADRESSE du chantier passee aux ecrans du Kasten (`App.jsx:12213` → `SchichtDetail`, `NachweisPanel`, `KastenAuftrag`). Deux sens sous un seul nom ne font aucune erreur de compilation : ils font un piege muet. Renommee avant livraison. |
| `dossierAufschubBis`, `dossierMorgen` | `src/lib/smart/dossierBestand.js` | noms libres dans tout le depot. |
| `wochenImJahr`, `kwGibtEs` | `src/lib/assistent/faktenraum.js` | noms libres. |
| `tagDeutsch` | `src/lib/assistent/handbuch.js` | nom libre. |

Et une valeur neuve dans un vocabulaire ferme, cherchee de la meme facon :

| nouvelle valeur | ou | verification |
|---|---|---|
| `"heruntergeladen"` dans `DIMENSION_LAGEN.umlauf` (`vertrauen.js`, `98e483b5c`) | une SITUATION de la dimension « Umlauf » | Le mot existe deja dans le MEME fichier comme `UMLAUF_ART.HERUNTERGELADEN` (l.582) : un `art` du journal de circulation. Ce n'est pas une collision mais le MEME fait, nomme pareil des deux cotes, et les deux vocabulaires ne se touchent pas — on lit `e.art` sur un evenement du journal, et `D.umlauf.lage` sur la dimension. Les cles de `DIMENSION_SATZ` sont prefixees (`umlauf.heruntergeladen`), donc aucune cle ne se recouvre. Je l'ai verifie plutot que suppose : tout le depot ne lit la chaine `"zu_senden"` / `"heruntergeladen"` comme une SITUATION qu'en deux endroits, `DIMENSION_LAGEN`/`DIMENSION_SATZ` ici et `DIM_FARBE` chez L08 (§2.2). `naechsteAktion` ne lit jamais `D.umlauf.lage` — elle juge sur la marque de distribution. |

---

## 4. BANCS EXISTANTS DEPLACES — quatre, et chacun prouve autrement

La consigne est : jamais faire taire un banc. Quatre bancs de mon perimetre
encodaient le defaut lui-meme. Dans chaque cas, ce que le banc GARDAIT est
desormais prouve, et plus largement qu'avant.

| banc | defaut | ce qu'il affirmait | ce qui le remplace |
|---|---|---|---|
| `src/modules/assistent/__tests__/smart-c-verstanden.test.js` | S036-5 | `text: "kandel"` — le morceau de la phrase, en minuscules | `text: "Kandel"`, le nom de la maison. Le banc neuf `S036-5.test.js` tient LES DEUX cotes : le nom reconnu rend le nom de la maison, et un nom inconnu ne rend rien. |
| `src/lib/assistent/__tests__/lot-l-handbuch-wie-mache-ich.test.js` | S037-2 | la date du manuel attendue en ISO (`\(Stand \d{4}-\d{2}-\d{2}\)`) | la meme assertion en forme allemande. Ce qu'elle garde — la citation PORTE sa date, et l'age du manuel est dit — est intact. |
| le meme fichier | S039-1 | `wortNormal("Geschäftsführung")` → `"geschaftsfuhrung"` | → `"geschaeftsfuehrung"`, et **deux assertions de plus** : `wortNormal("Geschaeftsfuehrung")` rend la meme chose, et `wortNormal("Straße") === wortNormal("Strasse")`. Ce que le banc garde (un seul repli pour les deux orthographes) est desormais vrai DANS LES DEUX SENS. |
| `src/lib/smart/__tests__/smart-b-die-lage.test.js` ② | S083-7, S083-8, S084-1, S083-6 | la semaine a `+7`, le mois a `+31`, et une tache DATEE au-dela du mois rangee sous « Ohne Datum » | les bornes nommees UNE PAR UNE : `+6` est encore la semaine, `+7` deja le mois, `+29` encore le mois, `+30` deja « Später » ; une tache sans date lisible tombe toujours dans « ohne » ; et une `frist` lisible derriere un `tag` qui ne l'est pas se lit. Quatre assertions de plus. |

---

## 5. CE QUE JE N'AI PAS PU VERIFIER

1. **S187-8 (la `key` de `<Gesten>`) ne se prouve pas par le comportement dans
   ce depot.** Les bancs de la maison rendent les composants par
   `renderToStaticMarkup` (`react-dom/server`), qui ne garde AUCUN etat entre
   deux rendus : par construction, il ne peut ni montrer la fuite d'etat ni la
   refuter. Ni `jsdom`, ni `happy-dom`, ni `react-test-renderer` ne sont
   installes, et les installer n'est pas de mon ressort. Le banc
   `S187-8.test.js` prouve donc ce qui est prouvable ici — l'element porte une
   identite, et cette identite est celle du dossier — et il monte les deux
   ecrans pour tomber si la page casse. La fuite d'etat elle-meme reste a
   verifier a la main, ou par un banc de rendu avec reconciliation si la
   coordination en ajoute un.

2. **Je n'ai pas joue la suite complete** (`npm test`, 445 fichiers) : la
   consigne §6 l'interdit. Les bancs des six repertoires que j'ai touches, plus
   `src/lib/__tests__` et les trois couvertures d'i18n, sont verts — la seule
   rougeur est le couple du §2.1, et elle est mesuree dans les deux sens. Le
   balayage le plus large que j'aie joue (260 fichiers / 3767 tests, verts)
   datait du 15.10.2026, AVANT `98e483b5c` ; je ne l'ai pas rejoue entier
   apres, parce qu'il traverse
   `src/__tests__`, dont un banc ecrit dans un fichier suivi (§2.2bis). Ce que
   j'ai rejoue apres `98e483b5c` et qui est vert : mes six repertoires (138
   fichiers / 1469 tests), mes bancs (58 / 263), les six dirs de la consigne §6
   (170 / 1864, moins le couple), et les trois couvertures d'i18n avec le
   fichier de la coordination (61 / 405).

3. **RECTIFICATION DU 16.10 : une partie de la voix EST mesurable, et je
   l'avais declaree impossible.** `vorlesen` prend `w` en parametre injectable
   (`stimme.js:293`), donc le moteur de parole se simule sans `jsdom` et sans
   toucher a `globalThis` — c'est ce qui a permis de mesurer S092-9 (§5bis) et
   d'y trouver un defaut de ma main. Ce qui reste vrai du point ci-dessous :
   je n'avais pas mesure S092-7 ni S092-8 au moment de les livrer, et je les
   avais lus sur le contrat de l'API. **C'etait une mesure disponible que je
   n'ai pas prise**, pas une mesure impossible. Les deux sont desormais
   couverts par le banc de S092-9, qui les joue tous les deux.

4. **S092-7 et S092-8 (la voix) ne se jouent pas au banc** : `speechSynthesis`
   n'existe pas sous Node et aucun banc de la maison ne le simule. Les deux
   correctifs sont lus sur le contrat de l'API (`SpeechSynthesisErrorEvent.error`
   vaut `interrupted` ou `canceled` apres un `cancel()`; `onend` se declenche a
   la fin naturelle), pas mesures.

5. **Aucune verification a l'ecran**, pour aucun defaut : pas de deploiement, pas
   de base de production, conformement a la consigne §5.

6. **Ma branche SEULE est rouge sur deux bancs d'i18n, et c'est le couple du
   §2.1.** Six assertions, dans
   `src/lib/__tests__/wortlaut-263-das-vertrauensdossier.test.js` et
   `src/modules/dateien/__tests__/f4-dokument-ansicht-charte-und-sprachen.test.js`,
   demandent les cinq langues des deux phrases livrees par `98e483b5c`. Ces
   traductions sont dans `src/i18n.auto.js` sur `bugs947/coordination`
   (`664fe5fd1`), fichier hors de mon perimetre que je n'ai donc pas commis.
   **Mesure dans les deux sens** : avec ce fichier dans l'arbre, 61 fichiers /
   405 tests verts ; sans lui, exactement ces six assertions rouges, et elles
   ne nomment que mes deux phrases. Fusionner `664fe5fd1` dans le meme lot que
   ma branche les eteint toutes les six. C'est la seule rougeur que ma branche
   porte, et elle est voulue, mesuree et reciproque.

---

## 5bis. UN DEFAUT DE PLUS, ET IL EST DE MOI — S092-9

**Il n'est pas dans les 102 du cahier : je l'ai introduit en corrigeant
S092-8, et trouve en repondant a une question de L02.** Sa question, portee par
la coordination : « as-tu ajoute un oubli d'etat — un `setX(null)`, une remise a
zero — parce qu'un endroit VOISIN le faisait ? Si oui, verifie que rien n'a
ECRIT cet etat juste avant ton oubli. Ne reponds pas de memoire : rejoue. »
**Chez moi : oui, et oui.** Sa lecon — **la symetrie apparente est un mauvais
guide** — s'applique mot pour mot.

**LE COMPTE EXACT DE MES OUBLIS D'ETAT, parce que le comptage brut en annoncait
deux et qu'un seul est de moi.** `AssistentFrage.jsx` : la ligne `onFehler`
existait DEJA sur la base (l.469) et mon diff ne l'a que re-indentee ; **le seul
oubli que j'ai vraiment ajoute est `onEnde: () => setSpricht(null)`**, pose par
S092-8 dans `d4b503eda`.

**LE DEFAUT.** `vorlesen` appelle `cancel()` en entrant (`stimme.js:304`). Lire
l'entree B pendant que A parle fait donc tomber A, et le moteur livre l'`onend`
de A de facon ASYNCHRONE — c'est-a-dire APRES la ligne qui vient d'ecrire
`setSpricht(B.id)` juste en dessous. Le gestionnaire de A, qui ne connait que A,
eteignait l'indicateur de B. **La voix de B parlait et l'ecran affichait « ne
parle pas »** : bouton 🔊 au lieu de ■, `aria-pressed` a faux sur une voix
audible.

**L'ASYMETRIE QUI L'A CAUSE, et c'est la vraie lecon pour moi.** S092-7 pose la
garde sur `onerror` — il ignore `interrupted` et `canceled`, les deux codes
qu'un `cancel()` provoque. S092-8 a ajoute `onend` **sans la garde
equivalente**, dans le MEME commit. La garde que je savais ecrire d'un cote, je
ne l'ai pas ecrite de l'autre.

**MESURE** (banc `src/__tests__/bugs947/l05/S092-9.test.js`, 6 clauses) :

| ce qui est mesure | resultat |
|---|---|
| `cancel()` puis livraison : l'`onend` de l'enonce annule | **il tire** |
| `cancel()` puis livraison : l'`onerror` « canceled » | **rien** — la garde de S092-7 fonctionne |
| le code d'avant, A puis B, `onend` de A livre apres | **l'indicateur de B tombe a `null`** |
| avec la garde par l'identite | **B reste allume** |
| la fin NATURELLE de A, pendant que A est encore en voix | **eteint bien SA lecture** (S092-8 d'origine n'est pas perdu) |

**LE CORRECTIF**, une fonction de mise a jour gardee par l'identite — chaque
lecture n'eteint que SON entree, et un gestionnaire perime laisse l'etat du
suivant intact :

```js
const nurMeines = () => setSpricht((p) => (p === eintrag.id ? null : p));
```

Posee sur `onEnde` et sur `onFehler`. Le MOTIF d'erreur, lui, continue de
s'afficher meme s'il arrive en retard : c'est un fait observe. Seul l'indicateur
« qui parle » est garde.

**COMMIT ORDONNE, ET LE REGISTRE LE NOTE.** J'avais refuse de le poser de ma
propre initiative apres avoir annonce le lot clos ; la coordination l'a ordonne
nommement et par ecrit, avant le gel de midi, en citant la raison que j'avais
donnee pour le signaler : **aucun banc ne rougit si on l'oublie, donc personne
ne le retrouverait.**

**ET UN TROISIEME CAS DE LA MEME FAMILLE, QUE JE N'AI PAS CORRIGE — a router.**
`AssistentFrage.jsx:477` (`setSpricht(ok ? eintrag.id : null)`) est
**pre-existant** et porte le meme defaut, mais **son correctif n'est PAS un
reducteur garde**, et c'est pour ca que je l'ai laisse :
`vorlesen` rend `false` par deux chemins qui n'ont pas la meme consequence —
les retours ANTICIPES (`!vorlesenVerfuegbar`, texte vide) sortent **avant**
`cancel()`, donc A parle toujours et eteindre serait faux ; le retour du `catch`
sort **apres** `cancel()`, donc A est tombee et eteindre est juste. **Les deux
rendent le meme `false`**, et aucune garde par l'identite ne les distingue :
elle corrige le premier chemin et casse le second (indicateur bloque sur une
lecture annulee). Le reparer proprement demande que `vorlesen` dise a
l'appelant s'il a annule — un changement de son contrat, pas une ligne. Je ne
l'ai pas fait a deux heures du gel, sur un chemin que je n'ai pas introduit.

---

## 6. LE DEFAUT REFUSE, AVEC SON MOTIF

### S057-3 — `src/lib/dokument/teilen.js` L143-145 · LOW · **REJETE**

Le rapport d'audit dit : « la cle du dedoublonnage est le nom en minuscules,
mais la recherche de la fiche passe par le flou `gleicherName` ; deux
orthographes qui resolvent au meme `ma` donnent deux lignes avec le meme
`maId` ». La correction proposee est de prendre `ma?.id` comme cle.

**C'est faux dans ce fichier, et voici pourquoi.** Dans `teilen.js`, `txt` EST
`clean` : la cle `txt(name).toLowerCase()` est donc bit pour bit ce que
`namensSchluessel(name)` rend — la meme fonction de repli que `gleicherName`
emploie pour comparer. Les deux cotes du rapprochement passent par le MEME
repli ; il n'y a pas de cote flou et de cote strict.

**Mesure.** Sur le fichier intact tire de `origin/bugs947/base`, cinq
orthographes du meme homme (espaces doubles, casse melangee, accents) donnent
**une seule ligne et un seul `maId`**. Le banc
`src/__tests__/bugs947/l05/S057-3.test.js` tient cette mesure : il est vert sur
le code d'avant comme sur le code d'apres, et c'est exactement ce qu'il doit
faire — il garde desormais une propriete vraie, au lieu de reparer un defaut
qui n'existe pas.

La modification que j'avais ecrite a ete **annulee** : prendre `ma.id` comme cle
aurait change le comportement pour les noms que la maison ne retrouve PAS dans
les Stammdaten (`ma` vaut alors `null`), sans rien reparer.
Le motif est aussi ecrit dans le code, a l'endroit meme, pour qui reprendra le
sujet (commit `f135d1b32`).

---

## 7. LES LIVRAISONS

Quinze paquets, pousses au fur et a mesure sur `bugs947/l05-dokument-assistent`.

| commit | ce qu'il repare |
|---|---|
| `37353f065` | Un jour de la semaine est un mot, la KW porte son annee ISO, et la derniere decision decide |
| `dd371c6bb` | Ce qui n'a pas ete ecrit ne se dit pas ecrit, et la grille d'en-tete compte ses lignes |
| `8f4204177` | Une salutation n'est pas une date, et une racine de trois lettres n'est pas un verbe |
| `1b4a0d28b` | Le dossier de confiance ne dit plus qu'une piece est partie quand elle a seulement ete telechargee |
| `5b3134cec` | Le registre fait avancer sa version courante, et la couverture d'une date passee cesse de s'accuser |
| `f135d1b32` | Une A-Nummer se lit par ses bords, une plage porte tous ses jours, une Schicht annulee ne designe personne |
| `3e807170e` | Un jour nu veut dire la fin de ce jour a Berlin, et un champ efface bloque toujours la sortie |
| `547f2ef02` | Une Fassung distribuee n'a qu'une suite, un rangement a son auteur, et l'empreinte d'une feuille partie ne se reecrit pas |
| `98f05609b` | Un bloc plus haut qu'une page se dit, un titre reserve la hauteur reelle, et une impression bloquee n'est pas un oui |
| `946115f94` | Le moteur SMART repond sur le mois demande, la semaine de Berlin, le fait exact et le repos de cette Schicht |
| `fee433b15` | L'assistant ne devine plus un jour, un mois ni un verbe, et le papier ne perd plus une ligne en silence |
| `d4b503eda` | Un horizon pour ce qui vient plus tard, le meme bord sur les deux ecrans, et une voix qui dit quand elle a fini |
| `9abff5acd` | Les deux derniers bancs MEDIUM (S056-7, S057-1), l'ordre de l'alternance des prefixes de numero, et ce rapport |
| `dd0bf5a0f` | Les cinq langues de mes quatre phrases, dans un bloc lisible par programme (§2.1) |
| `98e483b5c` | Les deux phrases taillees de S050-8 / S058-8 / S059-1, vives maintenant que la coordination a pose leurs traductions (`664fe5fd1`) |
| (ce commit) | Ce rapport : le bloc COUPLE du §2.1 passe a LIVRE, avec la mesure dans les deux sens, et la pastille du §2.2 devient une attente du jour |

---

## 8. UNE LIGNE PAR DEFAUT

| Id | Gravite | Etat | commit ou motif | banc ajoute |
|---|---|---|---|---|
| JOSAN-V2-F03 | C-SUR | CORRIGE | `37353f065` — un jour de la semaine se lit en mot entier, plus en sous-chaine | oui |
| JOSAN-V2-F04 | C-SUR | CORRIGE | `dd371c6bb` — la hauteur reelle de chaque ligne du tableau, cumulee | oui |
| JOSAN-V2-F05 | C-SUR | CORRIGE | `37353f065` — l annee d une semaine ISO est celle de son jeudi | oui |
| JOSAN-V2-F06 | C-SUR | CORRIGE | `37353f065` — les demandes de correction comptees APRES la derniere acceptation | oui |
| JOSAN-V2-L14 | C-SUR | CORRIGE | `dd371c6bb` — l empreinte de l exigence prend gilt, autoritaet, kategorie et quelle | oui |
| JOSAN-V2-R07 | C-SUR | CORRIGE | `dd371c6bb` — ce qui n a pas ete ecrit dans la cellule ne se dit pas ecrit | oui |
| JOSAN-V2-R08 | C-SUR | CORRIGE | `dd371c6bb` — ce qui n a pas ete repris ne se dit pas repris | oui |
| JOSAN-V2-R13 | C-SUR | CORRIGE | `37353f065` — KW 1 / KW 53 a cheval sur deux annees de calendrier | oui |
| S033-1 | LOW | CORRIGE | `fee433b15` — la phrase ne pretend plus que ces lignes sont hors de tout abschnitt | — |
| S033-2 | LOW | CORRIGE | `fee433b15` — une valeur illisible est une valeur NON LUE, pas un point sans liste | — |
| S033-3 | LOW | CORRIGE | `fee433b15` — le champ qui manque se nomme, au lieu de « je ne comprends pas » | — |
| S033-5 | LOW | CORRIGE | `fee433b15` — un ordre ZEIGEN qui echoue ne reste pas « erledigt » | — |
| S033-6 | LOW | CORRIGE | `fee433b15` — le plafond compte les ordres qui COURENT, et se dit par un refus nomme | — |
| S033-7 | LOW | CORRIGE | `fee433b15` — meme correctif que S033-6, meme garde | — |
| S034-2 | LOW | CORRIGE | `fee433b15` — les echeances manquees s arrondissent au plus proche (nuits de 23 h / 25 h) | — |
| S034-4 | LOW | CORRIGE | `fee433b15` — les motifs de la journee passent devant ceux de la qualite | — |
| S034-5 | LOW | CORRIGE | `fee433b15` — une KW 53 que l annee ne porte pas se REDEMANDE | — |
| S035-1 | LOW | CORRIGE | `fee433b15` — ueberKw compare l annee de la semaine ET son numero | — |
| S035-2 | LOW | CORRIGE | `fee433b15` — meme correctif que S035-1 ; une borne illisible ne pose plus de marque | — |
| S035-5 | LOW | CORRIGE | `fee433b15` — la date de saisie est un jour de Berlin (n°252) | — |
| S035-6 | LOW | CORRIGE | `fee433b15` — la phrase au pluriel ne sert plus que pour deux personnes libres ou plus | — |
| S036-5 | LOW | CORRIGE | `8f4204177` — un nom reconnu rend le nom de la maison, pas le morceau de la phrase | oui |
| S036-6 | LOW | CORRIGE | `8f4204177` — une racine de moins de quatre lettres ne fait pas un verbe | oui |
| S036-7 | LOW | CORRIGE | `8f4204177` — zuFrage(null) ne jette plus : bedingungen est lu comme une liste | oui |
| S037-2 | LOW | CORRIGE | `fee433b15` — la date du manuel s ecrit en allemand dans une phrase allemande | — |
| S037-3 | LOW | CORRIGE | `fee433b15` — un rythme sans jour ne devient plus « Montag » (heute.js ET dauerauftraege.js) | — |
| S037-5 | LOW | CORRIGE | `8f4204177` — un sigle seul est remplace lui aussi, en une passe, le plus long d abord | oui |
| S037-6 | HIGH | CORRIGE | `8f4204177` — « Guten Morgen » n est pas demain ; heute passe avant morgen | oui |
| S037-7 | LOW | CORRIGE | `8f4204177` — les mois se nomment en mots ENTIERS, dans les six langues | oui |
| S037-8 | MEDIUM | CORRIGE | `8f4204177` — « 6.10 Uhr » est une heure, pas le 6 octobre | oui |
| S038-1 | MEDIUM | CORRIGE | `8f4204177` — jetzt accepte une chaine ISO, et le jour est celui de Berlin | oui |
| S038-5 | LOW | CORRIGE | `fee433b15` — sans annee, le jour a venir passe devant le jour deja passe ; annee de Berlin | — |
| S038-6 | LOW | CORRIGE | `fee433b15` — un jugement ne remplace que celui du MEME profil ; la lecture suit | — |
| S038-8 | LOW | CORRIGE | `fee433b15` — un posten illisible ne devient pas « rien a reprendre » | — |
| S039-1 | LOW | CORRIGE | `fee433b15` — le repli translittere a l allemande AVANT de retirer les accents | — |
| S050-5 | LOW | CORRIGE | `547f2ef02` — sans `von`, zuordnen refuse au lieu d ecrire sans trace de decision | oui |
| S050-6 | LOW | CORRIGE | `547f2ef02` — une Fassung deja partie garde son ausgabe ; le journal le dit | oui |
| S050-8 | LOW | CORRIGE | `547f2ef02` le code propre du refus, puis `98e483b5c` sa phrase taillee — la signature gardee ET l echec du retour, dits ensemble | oui |
| S051-2 | MEDIUM | CORRIGE | `547f2ef02` — une Fassung distribuee n a qu une suite (garde schon_nachfolger) | oui |
| S051-6 | LOW | CORRIGE | `fee433b15` — le refus nomme la DERNIERE signature posee dans une zone client | — |
| S051-7 | MEDIUM | CORRIGE | `3e807170e` — un jour nu veut dire la FIN de ce jour a Berlin | oui |
| S051-8 | LOW | CORRIGE | `3e807170e` — tageZwischen(null, bis) rend [bis] au lieu de [] | oui |
| S052-1 | LOW | CORRIGE | `fee433b15` — la mediane d un nombre pair de tailles est la moyenne des deux du milieu | — |
| S052-4 | LOW | CORRIGE | `fee433b15` — un jour nu reste un jour ; l heure est celle de Berlin | — |
| S052-7 | LOW | CORRIGE | `3e807170e` — zeile null ou vide ne devient plus la ligne 0 | oui |
| S053-1 | MEDIUM | CORRIGE | `3e807170e` — un champ obligatoire EFFACE bloque toujours la sortie | oui |
| S053-4 | LOW | CORRIGE | `fee433b15` — une ligne libre « Weiteres » avant l annexe | — |
| S053-5 | LOW | CORRIGE | `fee433b15` — les lignes au-dela du nombre imprime entrent dans protokoll.gekuerzt | — |
| S053-7 | LOW | CORRIGE | `fee433b15` — une entree nulle dans einsatzdetails ne fait plus tomber le PDF | — |
| S054-7 | LOW | CORRIGE | `98f05609b` — le titre de section reserve la hauteur REELLE de son premier element | oui |
| S054-8 | MEDIUM | CORRIGE | `98f05609b` — un bloc plus haut qu une page entre dans `ueberlaeufe`, avec son coupable | oui |
| S055-3 | LOW | CORRIGE | `98f05609b` — l impression rend l etat REEL de la fenetre, et relache l URL du blob | oui |
| S055-5 | LOW | CORRIGE | `fee433b15` — l en-tete porte le nom du client des Stammdaten | — |
| S055-7 | LOW | CORRIGE | `5b3134cec` — geloescht leve, kategorie/typ/name/verantwortlich remplis : geaendert | oui |
| S055-8 | MEDIUM | CORRIGE | `5b3134cec` — la version COURANTE devient la plus haute du fusionne | oui |
| S056-1 | MEDIUM | CORRIGE | `5b3134cec` — meme correctif que S055-8, meme pointeur | oui |
| S056-2 | MEDIUM | CORRIGE | `5b3134cec` — un Zeiger ferme APRES le Stichtag comptait encore a cette date | oui |
| S056-3 | MEDIUM | CORRIGE | `5b3134cec` — zero couvert avec des resultats mixtes : TEILWEISE, puis PRUEFUNG, puis FEHLT | oui |
| S056-4 | LOW | CORRIGE | `5b3134cec` — un Zeiger sans gesetztAm va dans le groupe « inconnu » (NICHT_BEWERTET) | oui |
| S056-6 | LOW | CORRIGE | `37353f065` — une A-Nummer se lit par ses bords, plus par inclusion | — |
| S056-7 | MEDIUM | CORRIGE | `37353f065` — une belegNr veut au moins quatre chiffres et un segment entier | oui |
| S056-8 | LOW | CORRIGE | `37353f065` — les montants a point de milliers se lisent comme des montants | — |
| S057-1 | MEDIUM | CORRIGE | `37353f065` — meme correctif que S056-8, meme motif | oui |
| S057-2 | MEDIUM | CORRIGE | `f135d1b32` — une Schicht annulee (Storniert) ne designe plus de destinataire | oui |
| S057-3 | LOW | REJETE | REFUSE : la cle du dedoublonnage EST deja namensSchluessel, bit pour bit (preuve : f135d1b32) | oui |
| S057-5 | LOW | CORRIGE | `fee433b15` — une zone de LIGNE se signe encore dans l app sur un document signe | — |
| S057-7 | LOW | CORRIGE | `fee433b15` — un `zeiger` qui n est pas un tableau ne fait plus tomber la veille entiere | — |
| S057-8 | LOW | CORRIGE | `1b4a0d28b` — un brouillon REFUSE ne propose plus « freigeben » ni « senden » | oui |
| S058-2 | MEDIUM | CORRIGE | `1b4a0d28b` — chaque obligation se cherche a sa PLACE dans le plan (planPlatzFuer) | oui |
| S058-3 | MEDIUM | CORRIGE | `1b4a0d28b` — meme correctif que S058-2, meme lecture | oui |
| S058-6 | LOW | CORRIGE | `1b4a0d28b` — une ouverture ancienne au nom seul se rapproche de la meme personne | oui |
| S058-7 | LOW | CORRIGE | `1b4a0d28b` — une demande faite sur v1 ne reste pas ouverte sur v2 | oui |
| S058-8 | MEDIUM | CORRIGE | `1b4a0d28b` un telechargement ne se dit plus « In der App versendet », puis `98e483b5c` son etat propre `heruntergeladen` au lieu de `zu_senden` | oui |
| S059-1 | MEDIUM | CORRIGE | `1b4a0d28b` + `98e483b5c` — meme correctif que S058-8, meme etat | oui |
| S059-2 | MEDIUM | CORRIGE | `f135d1b32` — une A-Nummer courte ne se trouve plus DANS une longue | oui |
| S059-4 | LOW | CORRIGE | `f135d1b32` — un zeiger sans `ziel` ne fait plus tomber la passe entiere | oui |
| S059-5 | MEDIUM | CORRIGE | `f135d1b32` — une plage porte TOUS ses jours (borne a 180) | oui |
| S081-5 | MEDIUM | CORRIGE | `946115f94` — une absence de lecture n est pas une liste vide : rien n est ecrase | oui |
| S081-8 | MEDIUM | CORRIGE | `946115f94` — l identifiant tranche entre deux homonymes ; le nom en secours | oui |
| S082-1 | MEDIUM | CORRIGE | `946115f94` — « aujourd hui » est un jour de Berlin (n°252) | oui |
| S082-2 | MEDIUM | CORRIGE | `946115f94` — la semaine et les bords de la periode se lisent du meme cote : a Berlin | oui |
| S082-3 | MEDIUM | CORRIGE | `946115f94` — « ln_fehlt:31 » n est pas « ln_fehlt:3 » | oui |
| S082-4 | LOW | CORRIGE | `946115f94` — l identifiant d une ligne de chronique se compte sur la VERSION | — |
| S082-7 | LOW | CORRIGE | `d4b503eda` — un nombre absent porte son motif | — |
| S083-4 | LOW | CORRIGE | `d4b503eda` — la Kette nomme sa propre source dans la fenetre de provenance | — |
| S083-5 | LOW | CORRIGE | `d4b503eda` — un compte est un NOMBRE ('' , true, false ne comptent pas) | — |
| S083-6 | LOW | CORRIGE | `d4b503eda` — un tag illisible ne cache plus une frist lisible | — |
| S083-7 | LOW | CORRIGE | `d4b503eda` — la semaine ferme a +6, comme LAGE_HORIZONTE | — |
| S083-8 | LOW | CORRIGE | `d4b503eda` — le mois ferme a +29, comme LAGE_HORIZONTE et la Vorschau | — |
| S084-1 | LOW | CORRIGE | `d4b503eda` — un horizon « Später » pour ce qui est DATE au-dela du mois | — |
| S084-2 | MEDIUM | CORRIGE | `946115f94` — le plan non lu n efface plus les pieces LUES | oui |
| S084-3 | LOW | CORRIGE | `d4b503eda` — une gueltigBis non ISO n est pas comparable : elle reste a verifier | — |
| S084-4 | MEDIUM | CORRIGE | `946115f94` — les groupes du mois exigent que lohnRes nomme CE mois | oui |
| S084-5 | LOW | CORRIGE | `d4b503eda` — « Schichten an diesem Tag » porte son jour ; tri numerique | — |
| S084-6 | MEDIUM | CORRIGE | `946115f94` — le repos de CETTE Schicht, nomme une seule fois. **Son banc tombe a la fusion avec L03, et le geste est chez lui : §2.5bis.** | oui |
| S092-7 | LOW | CORRIGE | `d4b503eda` — une interruption demandee (interrupted / canceled) n est pas une erreur | oui, par le banc de S092-9 |
| S092-8 | LOW | CORRIGE | `d4b503eda` — la fin naturelle de la lecture eteint l indicateur (onEnde) | oui, par le banc de S092-9 |
| **S092-9** | **hors cahier** | **CORRIGE** | **defaut de MA main, introduit par S092-8 et trouve en me relisant sur la question de L02. L oubli d etat de la voix n eteint plus que sa propre lecture (§5bis). Commit ordonne par la coordination.** | **oui** |
| S187-7 | MEDIUM | CORRIGE | `946115f94` — « demain » est le lendemain du jour de BERLIN | oui |
| S187-8 | MEDIUM | CORRIGE | `946115f94` — <Gesten> porte l identite de son dossier (key) | oui |
| S188-1 | LOW | CORRIGE | `d4b503eda` — trois dates brutes passent par berlinZeit / berlinDatum | — |
| S188-2 | LOW | CORRIGE | `d4b503eda` — le pli suit `leer` : il devient la cle de la section | — |
| S188-3 | MEDIUM | CORRIGE | `946115f94` — « six heures du matin » est une heure de Berlin, par Intl | oui |
