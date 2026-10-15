# Les notes `ecran.spielbar:false` périmées — du jouable GRATUIT, sans écrire un gabarit

Écrit par **CET**, le **15.10.2026**, sur la tête `a463ada81` (branche `l4c-cet`, train 90).
Demandé par la coordination après ma levée sur `fuhrparkRepository.zuordnen`.

## La règle, et pourquoi elle vaut pour toute la campagne

**Une note `ecran.spielbar:false` qui date d'avant une prise d'app est PÉRIMÉE, pas vraie.**
C'est le témoin asséché par un progrès : la note disait juste le jour où elle a été écrite, et
le jour où l'ancre est posée elle accuse une app qui n'a plus le défaut. Une note périmée coûte
double — elle écarte un geste jouable, **et** elle dit aux lots qu'il n'y a rien à faire.

## La mesure

**1 390 gestes** portent `ecran.spielbar:false`. Classés par la forme de leur motif :

| classe | gestes | ce que la note affirme | testable contre l'arbre du jour ? |
|---|---:|---|---|
| **A** | **248** | « aucune ancre réelle », « ne porte ni data-anker, ni data-testid, ni id » | **OUI** — une ancre, ça se cherche |
| B | 139 | référence à un objet existant (`id`) non disponible depuis le contexte | non : c'est une VALEUR qui manque (K4) |
| C | 140 | champ sans correspondance connue dans le contexte | non : Drehbuch |
| D | 4 | pas d'horaire dans le contexte | non : Drehbuch |
| E | 859 | autre | à classer plus finement |

**Seule la classe A se teste mécaniquement**, et c'est elle que la coordination demandait.
L'instrument lit chaque `fichier:ligne` que la note cite, ouvre le fichier **du jour**, et dit si
une prise (`data-anker` / `data-testid`) vit à ±8 lignes de l'endroit accusé.

### Épreuve de l'instrument sur un cas déjà tranché à la main

`fuhrparkRepository.zuordnen` : l'instrument rend
`src/modules/fuhrpark/components/FuhrparkBereich.jsx:818 → PRISES : data-anker="fuhrpark-zuordnen-sofort"`.
C'est **exactement** la levée que j'avais trouvée à la main avant d'écrire l'instrument, retrouvée
sans moi. Un instrument qui confirme un résultat obtenu autrement, je le crois ; sinon non.

## LA PRISE LA PLUS LOURDE DE TOUTE MA PART : `planungRepository.writeWeek(Zusammengefuehrt)`

**201 gestes sur cette porte, dont 94 marqués injouables par UNE note.** Elle avance TROIS
affirmations. **Deux sont périmées, et c'est l'app elle-même qui le dit.**

**① « le `<select>` Funktion (App.jsx:10507) n'a AUCUN data-anker » → FAUX AUJOURD'HUI.**
`src/legacy/App.jsx:10681` porte :

```
<select className="k2-in cell" data-anker="k2-funktion" data-tag={dd}
  data-kasten={bi} data-zeile={pi}
  data-ma={effektiveZelle(pd).maId||""} data-baustelle={clean(b.titles&&b.titles[d])||""}
```

Et le commentaire posé juste au-dessus (`:10666-10679`) **nomme la raison du geste** :
« 13.10.2026 · K16 — LA PRISE DU CHOIX DE FONCTION. Mesuré : les gestes du Drehbuch qui posent une
Schicht étaient écartés de l'écran parce que ce choix ne portait AUCUNE prise ». **K16 a posé cette
prise POUR ces gestes-là, et la note n'a pas suivi.**

**② « Gemeldet/Abgerechnet réutilisent la MÊME ancre sur chaque ligne/jour/Kasten » → FAUX AUSSI.**
`:10720` et `:10730` passent désormais
`kennung={{"data-tag":dd,"data-kasten":bi,"data-zeile":pi,"data-ma":…,"data-baustelle":…}}` —
le jeu complet de discriminants, le même qu'au `<select>`.

**③ « `wertAufloesen` ne résout qu'un seul `$eingabe.<chemin>` sans concaténation » → PÉRIMÉE, ET
C'EST MA PROPRE MESURE QUI L'A PÉRIMÉE.** La forme interpolée `…${eingabe.chemin}…` a été ajoutée
le **12.10 au soir**, et `scripts/v10/lauf4/ecran/schritte.mjs:196-214` le dit en toutes lettres :
« la seconde a été ajoutée le 12.10 au soir sur la mesure de CET ». Donc
`"${eingabe.von}-${eingabe.bis}"` **se résout** : un champ unique « von-bis » n'est plus un mur.

**④ Et la quatrième affirmation TIENT, elle : l'Uhrzeit n'a toujours aucun discriminant.**
`:10132`, `<GeduldigesFeld … ankerName="kasten-uhrzeit" …>` — **pas de `kennung`**, là où ses deux
voisines l'ont reçue. Et le champ est par JOUR et par Kasten (`setDay(bi,d,"uhrzeit",v)`), donc
l'ancre se répète sur toute la semaine.

### Ce que cela vaut, mesuré geste par geste

Sur les **201** gestes de cette porte : **163 touchent `funktion`**, **164 portent `von`** et
**163 portent `bis`** (c'est-à-dire l'Uhrzeit, qui est un champ unique « von-bis »), et
**un seul** nomme `uhrzeit` comme chemin. Les clefs les plus portées sont `baustelle` (179),
`datum` (176), `maId` (164).

**Donc la moitié « Funktion » est écrivable dès maintenant, et la moitié « horaire » tient à UNE
EXPRESSION D'APP.**

## ET LE DÉFAUT D'APP QUE CETTE LECTURE A TROUVÉ — UNE PRISE JUSTE, AVEC UNE VALEUR INUTILISABLE

**`data-tag={dd}` rend une DATE, pas une clef.** `dd` vaut `dayDate(week.monday, d)`
(`src/legacy/App.jsx:9951` et `:10259`), et `dayDate` **rend un objet `Date`**
(`src/lib/dates.js:53` : `const d=new Date(m); d.setDate(d.getDate()+t); return d;`).
React écrit l'attribut par `String(date)` — donc
`data-tag="Mon Nov 23 2026 00:00:00 GMT+0100 (Mitteleuropäische Normalzeit)"` :
**dépendant de la langue ET du fuseau de la machine qui rend la page.** Aucun sélecteur ne peut
viser cela, et deux machines ne l'écriraient pas pareil.

Les deux `kennung` de `:10720` et `:10730` passent **le même `dd`**, donc elles ont le même défaut.

**La levée est une expression, et l'app porte déjà le bon idiome onze lignes plus haut** :
`:10471` écrit `datumIso={dd?isoDay(dd):""}`, et `isoDay` est importé en tête du fichier
(`:38`). Il s'agit d'écrire `data-tag={dd?isoDay(dd):""}` au `<select>` (`:10681`) et la même
chose dans les deux `kennung` — **et d'ajouter au passage le `kennung` qui manque à l'Uhrzeit**
(`:10132`), copié sur ses voisines.

**Je ne la pose pas : c'est de l'app, et la coordination a posé la règle — un défaut d'app se
NOMME, il se route au lot du domaine, il ne se corrige pas dans un gabarit.** Mais je dis ce que
cela rapporte, parce que c'est le plus gros levier que j'aie mesuré aujourd'hui : **une expression
corrigée et un `kennung` ajouté valent de l'ordre de 163 gestes sur une seule porte**, sans qu'un
seul gabarit soit écrit pour l'obtenir — et je l'écrirai, lui, dès que la prise sera utilisable.

## Les autres notes de la classe A, et ce que l'arbre du jour en dit

| porte | gestes | endroit accusé | l'arbre du jour |
|---|---:|---|---|
| `planungRepository.writeWeekZusammengefuehrt` | 94 | `App.jsx:10507`, `:10543` | **PÉRIMÉE sur 2 points** (voir ci-dessus) |
| `kraftstoffRepository.einreichen` | 22 | aucun `fichier:ligne` cité | à relire à la source |
| `statistikRepository.zuordnungSetzen` | 20 | `StatistikBereich.jsx:596`, `befehle.metier.js:305` | aucune prise à ±8 lignes |
| `bueroRepository.eintragen` | 17 | `lohn/buero.js:208` | aucune prise (c'est un fichier de LOGIQUE, pas un écran) |
| `abwesenheitTor.erfassen` | 16 | aucun `fichier:ligne` cité | à relire à la source |
| `chatRepository.senden` | 15 | `smart/hooks.js:46` | aucune prise (fichier de hooks) |
| `bueroRepository.pruefen` | 15 | `lohn/buero.js:373` | aucune prise (logique) |
| `abwesenheitTor.entscheiden` | 14 | aucun `fichier:ligne` cité | à relire à la source |
| `chatRepository.nachrichtBearbeiten` | 5 | `smart/hooks.js:56` | aucune prise (hooks) |
| `chatRepository.nachrichtZuruecknehmen` | 5 | `smart/hooks.js:62` | aucune prise (hooks) |
| `kraftstoffRepository.lohnabzugBestaetigen` | 5 | `LohnabzuegeTab.jsx:139` | aucune prise à ±8 lignes |
| `kraftstoffRepository.tankbelegDirektAnlegen` | 1 | `BaustellenPostfach.jsx:511` | **PRISE : `data-anker="kraftstoff-postfach-hochladen"`** |
| `fuhrparkRepository.zuordnen` | 1 | `FuhrparkBereich.jsx:818` | **PÉRIMÉE — levée, gabarit posé** |

**ET JE NE CONCLUS PAS « LES AUTRES TIENNENT ».** Une note qui cite un fichier de LOGIQUE ou de
HOOKS (`buero.js`, `smart/hooks.js`) n'accuse pas l'endroit où une ancre se pose : l'instrument
cherche au mauvais étage, et son « aucune prise » ne vaut rien là. Et **cinq notes ne citent aucun
`fichier:ligne`** (`kraftstoffRepository.einreichen` 22 gestes, `abwesenheitTor.erfassen` 16,
`abwesenheitTor.entscheiden` 14, et deux autres) : l'instrument n'a **rien** à tester, et c'est le
défaut de la NOTE, pas une preuve que la porte est murée. **Ces 67 gestes se relisent à l'écran, à
la main, et je le ferai** — je dis d'abord ce que je n'ai pas mesuré.

## Le compte honnête, pour la coordination

- **248 gestes** de classe A, testables.
- **96 gestes** sur **2 portes** sont tenus par une note dont une affirmation au moins est
  **PÉRIMÉE** (`planungRepository.writeWeekZusammengefuehrt` 94 + 1, `fuhrparkRepository.zuordnen` 1,
  `kraftstoffRepository.tankbelegDirektAnlegen` 1).
- **1 est déjà levé et son gabarit est posé** (`fuhrparkRepository.zuordnen`).
- **163 gestes** attendent **une expression d'app** (`data-tag={dd?isoDay(dd):""}`) et **un
  `kennung`** sur l'Uhrzeit — routés, pas écrits.
- **67 gestes** sur 5 portes ont une note **sans aucun `fichier:ligne`** : rien à tester, à relire
  à la main, et c'est écrit comme non mesuré.
- La **classe E** est classée : voir la section qui suit. **342 gestes tombent.**


---

# LA CLASSE E, PASSÉE AU CRIBLE DE L'ARBRE DU JOUR (16.10.2026, tête `463119a4d`)

C'étaient les **859 gestes** que mon premier classement n'avait pas su nommer. Ils ne se devinent
pas : l'instrument
(`scratchpad/e-tout.mjs`) normalise chaque motif — préfixe de porte retiré, `src/…` réduit à
`<fichier>`, numéros de ligne à `<ligne>`, chiffres à `<n>`, 95 caractères — puis GROUPE. Résultat :
**207 formes distinctes**, dont **57 portent 2 gestes ou plus** et couvrent **689 des 859**. Ce sont
ces 57 que j'ai lues. Les **150 autres formes (170 gestes)** ne sont pas lues dans cette passe, et je
les laisse de côté au lieu de les compter d'un côté ou de l'autre.

## ① TOMBÉES — la phrase est FAUSSE sur l'arbre du jour : **342 gestes, 6 portes**

| porte | gestes | ce que la note affirme | ce que l'arbre du jour porte |
| --- | --- | --- | --- |
| `anwesenheit.fahrtStatusMelden` | **256** | « écrite par un setter d'état brut sans data-anker (vérifié au code) ; aucun pas ne peut s'y poser sans en inventer un » | `src/legacy/App.jsx:20843` — `data-anker={"ma-anwesenheit-"+s} data-schicht={e.id}`, posé par **K16 le 13.10**, gardé par `src/__tests__/lauf4/k16-anker-fahrtstatus.test.js`. Le commentaire de pose (`:20825-20840`) **cite la note qu'il tue**. ⟶ **gabarit posé dans ce train** |
| `kraftstoffRepository.annehmen` | **20** | ancre réelle, « mais c'est LA MÊME chaîne sur CHAQUE carte … rien dans le DOM ne porte l'anfrageId » | `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:228-229` — `data-anker="kraftstoff.anfrage"` **et `data-anfrage={a.id}`** (K16) |
| `kraftstoffRepository.belegEinreichen` | **20** | « ne porte AUCUNE ancre — ni data-anker ni data-testid — nulle part dans tout le fichier » | `src/modules/kraftstoff/components/MeineAnfragen.jsx:376` — `data-anker="mitarbeiter-kraftstoff-beleg" data-id={a.id}` |
| `kraftstoffRepository.belegPruefen` | **17** | le bouton de `:161` « est IDENTIQUE sur chaque carte rendue » | `src/modules/kraftstoff/components/LeitstandBelege.jsx:81` — `data-anker="kraftstoff.beleg-pruefung" data-beleg={b && b.id}` (K16, paquet 3, 13.10) |
| `fuhrparkRepository.kfzKostenSpeichern` | **20** | KfzKostenTab « ne porte data-anker, data-testid ni id » | `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1939` `data-anker="fzkosten"`, `:1962` `data-anker="fuhrpark-kfzkosten-erfassen"`, `:2002` ancre + `data-testid` + `data-id={p.id}` |
| `verwaltungRepository.schulungSpeichern` | **9** | SchulungenTab « ne porte AUCUNE ancre … vérifié sur tout le bloc » | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1436` `data-testid="schulung-kosten-verteilung"`, `:1473` `data-testid="schulung-baustelle"`, `:1525` `data-anker="verwaltung-schulung-anlegen" data-id={s.id}` |

**CE QUE « TOMBÉE » VEUT DIRE, EXACTEMENT, ET CE QU'ELLE NE VEUT PAS DIRE.** La note est fausse :
l'obstacle qu'elle nomme n'existe plus. Elle **ne dit pas** que les 342 passeront verts. Deux
conditions restent, et elles ne sont pas les miennes :

1. **La note est la grille, pas le gabarit.** `ecran/pruefen.mjs:254` écarte tout geste dont
   `ecran.spielbar === false` **avant** de consulter le catalogue. Tant que la note n'est pas LEVÉE
   dans le Drehbuch, un gabarit ne change aucun compteur — mesuré ce soir : catalogue 166 → 167, 0
   faute de schéma, jouables **4316 → 4316**. C'est pourquoi je publie le compte AVANT les gabarits :
   la levée vaut 342 gestes, l'écriture ne vaut rien sans elle.
2. **Pour `fahrtStatusMelden`, la LECTURE n'a toujours aucune prise** — `anker:
   "mitarbeiter-anwesenheit"` est une clef de SCÉNARIO
   (`src/diagnose/seiten-abdeckung.json:18`), jamais un `data-anker` : `grep` sur tout `src/`.
   Routé aux ANC avec la ligne exacte qui la ferme. L'écriture est jouable, la lecture reste à poser.

## ② PARTIELLEMENT TOMBÉE — la note se RÉÉCRIT, elle ne se lève pas : **5 gestes**

`sonstigeAntraegeRepository.antragBearbeiten`. Sa note dit « ne porte AUCUNE ancre — ni data-anker ni
data-testid, **vérifié sur tout le fichier** ». **Cette moitié est fausse** :
`src/modules/antraege/components/SonstigeAntraegeBereich.jsx:164` porte
`data-anker={"antrag." + a.id}`, et `:280`/`:282` portent ancre + `data-id={a.id}`. **Mais l'obstacle
qu'elle décrit est réel** : les deux boutons que la porte demande, « ✓ Genehmigen » (`:206`) et
« ✕ Ablehnen » (`:221`), sont **toujours des `<button className="btn-ghost sm">` nus**. Lever cette
note sur la foi de sa première moitié rendrait 5 gestes injouables avec un motif faux. **Elle doit
être réécrite**, et ce n'est pas la même opération.

## ③ TENUES — testées, l'obstacle est toujours là : **46 gestes**

- `materialRepository.bewegungBuchen` (**22**) — `src/modules/material/components/MaterialAktionSheet.jsx` :
  **0 `data-anker`, 0 `data-testid`, 0 `data-id`** sur tout le fichier aujourd'hui.
- `befundRepository.aufgabeTrennen` + `befundWiedereroeffnen` + `befundZuruecknehmen` (**18**) —
  « la porte n'a pas d'appelant dans l'app » : aucun `.jsx` de `src/` ne nomme ces trois méthodes.
- `materialRepository.nichtErhaltenZuruecknehmen` (**6**) — aucun appelant `.jsx` ; seul le hook.

## ④ CE QUE CET INSTRUMENT NE PEUT PAS TESTER — **296 gestes**, et je ne les compte d'aucun côté

| famille | gestes | pourquoi le crible n'a rien à mordre |
| --- | --- | --- |
| « aucun écran » : cascade d'une autre porte, effet au montage, semis `registerSaat`, démarrage de l'app, hook sans appelant | **144** | la porte **n'a pas d'écran par dessein**. Ce n'est pas une note qui vieillit, c'est une architecture. |
| la **Rechte-Matrix** refuse de retirer ce droit · la garde ne lit pas la Matrix | **39** | une règle de `src/lib/roles.js`, pas une prise. Aucune ancre ne la périme. |
| « valeur d'enum (`typ` / `kategorie` / `art`) non vérifiable sans lire plus de code » | **23** | **aveu de code non lu**, pas une affirmation sur l'arbre. Tombe par une LECTURE, jamais par un crible. |
| les trois autres « Sweep … setter d'état brut » (`dispoNachricht.senden` 13, `rechte.schreibrechtSetzen` 5, `stammdaten.mitarbeiterKontaktAendern` 3, `psa.melden` 2) | **23** | **MÊME FAMILLE que les 256 qui viennent de tomber**, et je ne les ai PAS vérifiées : la pose de K16 visait le statut de trajet seulement. **À relire en priorité — 23 gestes peut-être gratuits.** |
| « porte de la longue traîne (Part B) non relue individuellement dans cette passe » (8 formes) | **24** | la note dit elle-même qu'elle n'a rien mesuré. Rien à contredire. |
| « lecteur mitarbeiter sans konto nommé » | **15** | parle du GESTE (son `eingabe`), pas de l'écran. |
| « l'essai d'écran est retardé en séance finale (2027-01-07) » | **14** | une **décision** de calendrier. Un arbre ne la périme pas. |
| « même motif qu'au banc » | **8** | opaque : l'instrument n'a pas le motif du banc sous les yeux. |
| le monde du test ne porte pas la valeur (type d'absence, montant, nom d'expéditeur, date de Rückgabe) | **6** | parle du MONDE, pas de l'écran. |

## ⑤ LE COMPTE QUE LA COORDINATION DEMANDE

**342 gestes tombent** — 6 portes, chaque prise citée à son `fichier:ligne`, chacune posée par un
autre lot et jamais inscrite dans le Drehbuch. **5 de plus** tiennent à une note dont la moitié est
fausse et qui doit être **réécrite**, pas levée. **46** sont tenus pour de bon, mesuré. **296** ne se
testent pas par un crible et je dis pour chaque famille pourquoi. **170** ne sont pas lus dans cette
passe.

**Et la part qui est à moi est faite pour la plus grosse** : le gabarit de
`anwesenheit.fahrtStatusMelden` est posé dans ce train, avec son compte d'ambiguïté mesuré (240 des
256 gestes sont non ambigus par l'ancre seule ; 16, sur 3 hommes-jours à deux Schichten, ne le sont
pas et sont nommés un par un). Les cinq autres portes tombées attendent leur gabarit, et rien ne me
bloque dessus.

---

# L'AUDIT DES ANCRES DE MON PROPRE CATALOGUE (16.10.2026) — LE COMPTE QUE LA COORDINATION DEMANDE

K7 a mesuré qu'un `rezept.ankerVorschlag` du Drehbuch nommait `fuhrpark-zuordnung`, **une ancre qui
n'existe pas** (la vraie est `fuhrpark-zuordnen-sofort`). La coordination m'a demandé le compte pour
le catalogue. **Une ancre proposée n'est pas une ancre mesurée** : un nom qui ne résout pas envoie
chaque lecteur chercher quelque chose qui n'est nulle part, et aucun instrument ne le voit.

L'instrument est écrit, il vit dans ce dossier et il se relance :
`node scripts/v10/lauf4/ecran/rezepte/AUDIT-DES-ANCRES.mjs` (il rend 1 s'il reste un nom non
résolu — c'est donc un BANC du catalogue, pas une passe à la main). Il résout contre le relevé du
code (**2 689 ancres**, `scripts/v10/lauf4/code-anker.mjs`) puis contre le registre signé du LAUF 3.

## La première passe, avant correction

**141 noms cités, 126 résolus, 7 interpolés, 8 signalés.** Et les 8 se sont séparés en trois, à la
main — **c'est un CRIBLE POUR ALLER LIRE, jamais un verdict, et sa précision sur cette passe est de
3 fautes réelles pour 8 signalements** :

**① DEUX N'ÉTAIENT PAS DES ANCRES — ET C'EST MON INSTRUMENT QUI AVAIT TORT.** `rentab` et `stamm`
sont les valeurs d'un pas `geh`, c'est-à-dire des **ÉCRANS**. Un `geh` ne vise pas une ancre. Je
l'ai corrigé dans l'instrument plutôt que dans le compte : `geh` est désormais exclu de la liste des
pas qui visent une ancre, et la raison est écrite dans son en-tête.

**② TROIS SONT RÉELLES, ET MON CATALOGUE AVAIT TORT.** Dans les trois cas le nom existe dans l'app
— **mais comme `id` ou comme classe CSS, jamais comme `data-anker`**. Cité en nom NU,
`ankerSelektor` (`ecran/seite.mjs:64-68`) en faisait `[data-anker="…"]`, **qui ne désigne rien**.

| nom cité | ce que c'est vraiment | où | gabarit(s) |
| --- | --- | --- | --- |
| `kfv-schwelle-feld` | un `id` ET une classe CSS | `src/modules/kraftstoff/components/VerbrauchWoche.jsx:92` | `tor-kraftstoffRepository-verbrauchRegelnSpeichern` |
| `ma-anfrage-grund` | un `id` de `<textarea>` | `src/legacy/App.jsx:20363` | `tor-fuhrparkRepository-fahrzeugAnfrageStellen` |
| `k2-detail` | un `id` (et une classe du même nom) | `src/legacy/App.jsx:12067` | `tor-dokumentationRepository-postfachArchiv`, `tor-planungRepository-praesenzSetzen` |

**ET VOICI CE QUI REND CETTE FAUTE INVISIBLE À LA RELECTURE : DEUX DE CES TROIS GABARITS PORTAIENT
LES DEUX FORMES À LA FOIS.** `fahrzeugAnfrageStellen` écrivait `{"fuelle": "ma-anfrage-grund"}` puis,
au pas suivant, `.modal:has(#ma-anfrage-grund) …` — **la bonne**. `postfachArchiv` écrivait
`{"warte": "k2-detail"}` puis `#k2-detail button:has-text("🗂")`. Les deux lignes se ressemblent ;
seule la RÉSOLUTION des noms les sépare. **Ce n'était pas un faux vert** — le pas aurait échoué en
nommant le champ absent — **mais c'était un pas mort**, et il aurait coûté un diagnostic à qui
aurait lu le rouge.

**③ TROIS SONT DES FAUX POSITIFS DE MON INSTRUMENT, chacun pour une cause que je nomme** (et qui
sont maintenant inscrites dans `LEGITIMES`, avec leur ligne, pour que la passe suivante ne les
repaye pas) :

- `nk.filter.geschlossen` — **composée** : `` data-anker={`nk.filter.${f.code}`} `` (`NkRegister.jsx:205`),
  le code `geschlossen` étant dans `FILTER` (`:89`). Le relevé lit du texte, pas un programme.
- `unterkunft-parameter-editor.feld.kandidatAbKm` — **composée** de la même façon
  (`UnterkunftParameterEditor.jsx:70/84/92`), le champ étant dans `VORSCHLAG_FELDER`
  (`src/modules/unterkunft/entscheidung.js:161`).
- `urlaubvorlage-entfernen` — **réelle, mais passée par un prop qui ne s'appelle pas `anker`** :
  `RueckwegKnopf.jsx:72` rend `data-testid={testId}`, et `VerwaltungBereich.jsx:1782` lui passe
  `testId="urlaubvorlage-entfernen"`. **Le relevé suit le prop `anker` et pas `testId`** — c'est une
  lacune du relevé, pas du catalogue, et je la signale sans y toucher : ce n'est pas mon fichier.

## La passe d'aujourd'hui, après correction

**133 noms cités** (`geh` exclu), **123 résolus**, **7 interpolés**, **3 composés ou par prop
vérifiés à la main**, **0 non résolu**. L'instrument rend 0.

**ET CE QU'IL NE COUVRE PAS, PARCE QUE JE PRÉFÈRE LE DIRE QUE LE LAISSER CROIRE** : les **7 noms
interpolés** (`ma-anwesenheit-${eingabe.status}`, `antrag.${eingabe.id}`…) ne se testent pas nom par
nom — c'est une ancre PAR VALEUR du geste. Leur justesse se prouve autrement : en lisant l'expression
qui la pose dans l'app et en vérifiant que le champ du geste porte exactement l'énumération du code.
C'est ce que fait l'anmerkung de `tor-anwesenheit-fahrtStatusMelden` pour les trois statuts du trajet
(85/85/85, mesurés). **Les six autres n'ont pas eu cette preuve écrite, et c'est le prochain travail
de ce dossier.**

---

# UNE SECONDE GRILLE, INVISIBLE, DERRIÈRE LES NOTES : `rezept.familie` QUI NOMME UN FICHIER (16.10.2026)

K7 a signalé par la coordination que trois familles — `be/fuhrpark-1.mjs`, `-2.mjs`, `-3.mjs` —
étaient citées par des gestes et absentes du catalogue, pour **cinq gestes**. **J'ai mesuré, et c'est
beaucoup plus grand que cinq, et ce n'est pas un gabarit qui manque.**

## Ce qui est mesuré

**80 familles nomment un FICHIER** (`be/fuhrpark-2.mjs`, `u-menue.schirm.mjs`…), sur **1 010 gestes**.
Les 80 fichiers **existent** sous `scripts/v10/schirm/proben/` : ce sont les recettes de la maison,
celles-là même que ce catalogue a été créé pour remplacer famille par famille. **Mais aucun de ces 80
noms ne peut être une famille de catalogue** : `pruefeRezept` (`ecran/rezepte.mjs:52`) exige
`/^[a-z0-9][a-z0-9_-]{0,60}$/i` **et** un fichier nommé `<familie>.json` — un `/` et un `.` n'y
passent pas. **Mesuré : 80 noms sur 80 sont illégaux.** Je ne peux donc pas écrire
`be/fuhrpark-2.mjs.json`, et ce n'est pas une question de volonté.

**ET VOILÀ LE POINT QUI COMPTE, parce qu'il ne se voit qu'en lisant `rezeptFuerGeste`
(`ecran/rezepte.mjs:111-116`)** : quand un geste NOMME une famille et que le catalogue ne l'a pas,
la fonction **rend `null`** — « la famille est nommée et inconnue : rien ne se devine » — et
**l'appariement par `tor` n'est jamais tenté**. Conséquence, mesurée geste par geste :

> **180 gestes ont une porte dont MON CATALOGUE PORTE DÉJÀ LE GABARIT, et ne le trouveront jamais,
> parce que leur `rezept.familie` nomme un fichier.** Vérifié : `rezeptFuerGeste` rend `null` pour
> **180 sur 180**.

**179 de ces 180 sont aujourd'hui ÉCARTÉS par une note du Drehbuch.** C'est pour ça que personne ne
l'a vu : la première grille masque la seconde. **Le jour où ces notes sont levées — y compris les 21
de `kfzKostenSpeichern`, dont j'ai publié ce soir que la note est fausse — ces 180 gestes
s'arrêteraient encore, sur un motif tout autre.** Si la famille-fichier était ignorée, un gabarit
est trouvé pour **180 sur 180**, et **37 d'entre eux n'ont aucune valeur manquante** : jouables tout
de suite. Les 143 autres seraient refusés en NOMMANT leur valeur absente, ce qui est la garde qui
travaille et non un échec.

Les portes les plus lourdes : `fuhrparkRepository.kfzKostenSpeichern` **21**,
`bueroRepository.eintragen` **17**, `anschlaegeRepository.erstellen` **7**,
`kraftstoffRepository.lohnabzugVorschlagen` **6**, `verwaltungRepository.kostenSpeichern` **5**,
`koordinationRepository.todoStatus` **5** — 86 portes en tout.

## Les deux façons de la lever, et aucune n'est mon fichier

1. **AU DREHBUCH** : retirer (ou renommer en nom de catalogue) le `rezept.familie` de ces gestes. Le
   pointeur vers l'ancienne recette de la maison a fait son temps, et il coûte aujourd'hui
   l'appariement.
2. **DANS `ecran/rezepte.mjs`** (module de K9, pas le mien) : tomber sur l'appariement par `tor`
   **quand le nom de famille ne peut PAS être une famille de catalogue par construction** (il
   contient `/` ou finit par `.mjs`). **L'argument respecte la garde qui existe** : elle est là pour
   qu'une famille NOMMÉE ne soit jamais devinée ; mais un nom que `pruefeRezept` ne pourra jamais
   accepter ne porte aucune information de catalogue — c'est un chemin de fichier, pas une famille.
   80 sur 80 sont dans ce cas, mesuré.

## ET CE QUE J'AI CRU TROUVER ET QUI EST FAUX — JE L'ÉCRIS POUR QUE PERSONNE NE LE REPAYE

À côté des 80 familles-fichiers, **237 familles LÉGALES sont nommées par 898 gestes et absentes du
catalogue**, dont `rz-ma-schicht` (**231 gestes**), `rz-el-schicht` (77), `rz-el-durchfuehrung` (77) —
et leur recette de la maison existe (`scripts/v10/schirm/proben/rz-ma-schicht.schirm.mjs`). **Ça
ressemble à la plus grosse mine de la campagne, et ça n'en est pas une** : mesuré, **812 de leurs 892
gestes en jeu portent DÉJÀ leurs propres pas** dans `rezept.schritte` (par exemple
`[{geh:"ma:plan"},{warte:"bestaetigung.zeile"},{klick:"bestaetigung.ja"}]`), et un geste qui porte ses
pas n'a pas besoin du catalogue. **Il n'en reste que 80 en jeu sans pas**, et ceux-là sont presque
tous **sans `tor`** — des passes d'écran, pas des portes : ce n'est pas l'affaire d'un catalogue de
gabarits de PORTE. **J'ai mesuré avant d'écrire un seul gabarit de famille, et c'est la mesure qui
m'a arrêté.**

---

# UN ROUGE NE DIT RIEN DE L'APP — LES TROIS CÉCITÉS, FERMÉES PAR L'INSTRUMENT (16.10.2026)

La coordination m'avait donné la règle « tout `ankerVorschlag` que `ankerPruefen` ne résout pas est à
corriger ». **Elle la retire elle-même, et K2 l'a mesurée sur lui-même avant de la retirer** : sur 180
pas dont le nom ne résout pas (86 noms, 28 jours), **aucun n'était démontrément mort** — dont **82
clefs de RECETTE `be/*.mjs`**, qui ne sont pas des ancres du DOM. Sa phrase, que je garde : « je suis
entré dans son ignorance DÉCLARÉE en croyant mesurer l'app ». Le motif d'`ankerPruefen` le dit
pourtant lui-même — « soit c'est le vocabulaire des fiches, **soit l'ancre traverse une FONCTION
avant d'atteindre la balise** … ce que ce relevé ne suit pas ».

**LA VERSION JUSTE, DANS LES DEUX SENS, ET AUCUNE DES DEUX GARDES NE SE SUFFIT :**

- **VERT est un bon signal, et il a son angle mort** : une ancre qui RÉSOUT n'est pas une ancre
  ATTEIGNABLE. `erfahrung.festhalten-speichern` résout et vit dans un `<details>` **sans `open`**
  (`src/modules/ln/components/ErfahrungAbschnitt.jsx:243`) ; `erfahrung.lehre-wiederoeffnen` dans un
  second (`:335`). **Un pli fermé entre la vue et l'ancre ne se voit sur aucune carte.**
- **ROUGE ne dit RIEN de l'app** : il dit que CE relevé n'a pas suivi le nom. Trois cécités à fermer
  avant de conclure.

## Ce que j'en ai fait : l'instrument ferme les cécités lui-même

`AUDIT-DES-ANCRES.mjs` porte maintenant `cecite(nom)`, et **le banc ne rougit plus que sur un nom
qu'AUCUNE cécité n'explique**. Quatre classes, chacune avec son lieu et, quand il y en a un, son
remède :

| classe | ce que ça veut dire | remède |
| --- | --- | --- |
| `id` | l'ancre est réelle, posée comme `id=` — **c'est le PAS qui a la mauvaise forme** | écrire `#<nom>` |
| `klasse` | réelle, posée comme `className` rendu | écrire `.<nom>` |
| `gebaut` | **attribut CALCULÉ** : un préfixe du nom est écrit en littéral **suivi d'une variable** sur une ligne d'attribut | aucun — l'ancre est juste |
| `prop` | littéral entier passé en **prop** (`testId="…"`), rendu en `data-testid` ailleurs | aucun — lacune du relevé |
| `rezept` | le nom ne vit que dans les recettes/chaînes de la maison : **ce n'est pas une ancre du DOM** | ce n'est pas une ancre |

**ET IL S'EST TROMPÉ TROIS FOIS AVANT D'ÊTRE JUSTE, JE LE DIS PARCE QUE C'EST LA MÊME FAUTE QUE CELLE
QU'IL CORRIGE :**

1. **Il s'est trouvé DANS SA PROPRE PROSE. Deux fois.** `fuhrpark-zuordnung` et
   `nk.filter.geschlossen` étaient classés « clef de recette » parce que le `grep` les trouvait dans
   **mon catalogue** — l'un dans le commentaire qui raconte la faute, l'autre dans le gabarit qui le
   cite. Un nom qui n'existe que chez moi ne prouve rien : le dossier est exclu de ses recherches, et
   la raison est écrite dans son code.
2. **Son préfixe était trop court, et il répondait dans le sens qui m'arrangeait.**
   `fuhrpark-zuordnung` tombait en « attribut calculé » sur le préfixe `fuhrpark-`, qui nomme quarante
   ancres entières du même fichier (`data-anker="fuhrpark-verbrauch-einstellungen"`,
   `FuhrparkBereich.jsx:122`). **La garde juste n'est pas une longueur, c'est une FORME** : un préfixe
   ne compte que **suivi d'une variable** (`` `…${ `` ou `"…" +`). Avec elle, les vrais cas
   (`nk.filter.`, `unterkunft-parameter-editor.feld.`, `ma-anwesenheit-`) passent et le faux tombe.
3. **Mon témoin négatif était faux.** J'avais écrit `rien-du-tout` comme nom qui ne devait exister
   nulle part : il est à `src/__tests__/p3.coque.test.js:592`. **L'instrument avait raison, mon essai
   avait tort.**

## La validation croisée qui vaut mieux que ma parole

**K7 a refait la vérification à la main, dans les trois formes, sur `origin/v2-socle = 46ff9699e`** :
`data-anker` littéral **zéro**, `id`/`className` **zéro**, concaténation **zéro** — et **la seule
occurrence du nom dans tout `src/` est
`src/__tests__/vt2609/welt/drehbuch-ketten.mjs:295`**, `m("T10", …, { anker: "fuhrpark-zuordnung" })`.
**Mon crible mécanique rend exactement cela** : `rezept`, ce fichier, sans que je l'y aie mis.
**Deux chemins indépendants, une seule conclusion : le nom vient de la PROSE DU WORTLAUT et n'a jamais
été une ancre du DOM.** Ce n'est pas une erreur, c'est une ORIGINE — et c'est la famille que la maison
corrige depuis le début du LAUF 4 : *le vocabulaire de la fiche n'est pas celui de l'écran.*

## ET DEUX ATTRIBUTIONS QUE JE RENDS, AVEC LEUR PREUVE — « LA LIGNE PARLE DE MOI » N'EST PAS « LA LIGNE EST À MOI »

La coordination m'a demandé de corriger deux lignes « de mon catalogue ». **Aucune des deux n'est de
mon catalogue**, et je le montre plutôt que de le dire :

- **`fuhrpark-zuordnung`** — `grep` sur mes 167 `*.json` : **aucun gabarit ne le cite**, et l'audit des
  133 noms ne l'a jamais vu. C'est un `rezept.ankerVorschlag` du **geste**, donc du Drehbuch. **Le
  geste de K7 est le bon et je ne le défais pas** : garder le nom en `ankerVorschlag` pour la survie
  de la prose, et ajouter `fuhrpark-zuordnen-sofort` en `rezept.anker` comme vraie ancre. Les deux
  cohabitent. **Mon gabarit posé de cette porte vise déjà la vraie**
  (`tor-fuhrparkRepository-zuordnen.json`, `[data-anker="fuhrpark-zuordnen-sofort"]`,
  `FuhrparkBereich.jsx:817`).
- **`{"klick": "verfall-zurueck-2026"}`** — ce pas est dans le **geste**
  `2026-11-27|verwaltung|funktion|verwaltung-verfall-aufheben#v3`. **Mon gabarit posé de la même porte
  fait déjà la forme PRÉFIXE** (`tor-verwaltungRepository-uebertragVerfallAufheben.json` :
  `button[data-testid^="verfall-zurueck-"]`), **et mon anmerkung nomme déjà le défaut avec sa cause**
  (`testId={"verfall-zurueck-" + now.getFullYear()}`, `VerwaltungBereich.jsx:1986`) **et cite le pas
  du geste comme ce qu'il faut changer**. Le nom apparaît chez moi **dans une anmerkung, comme
  citation du geste** — c'est exactement « la ligne parle de moi ». **Il n'y a rien à aligner de mon
  côté : le remède est déjà posé, c'est le geste qui porte l'année gravée.** Routé au Drehbuch.

**ET LA LOI, QUI EST JUSTE ET QUE JE GARDE** : une année gravée dans un identifiant est une
**référence indirecte**, et toute référence indirecte se périme. Le préfixe désigne la chose ; l'année
la désignait **pour un an**.
