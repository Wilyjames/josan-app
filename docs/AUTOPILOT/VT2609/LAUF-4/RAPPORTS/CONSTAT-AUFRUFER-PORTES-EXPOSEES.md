# Constat : les portes qui réunissent les deux conditions de mon propre défaut — lecture seule, épinglée à `1b082ede4`

M7, 13.10.2026. Demandé par Adjointe 2 pendant la suspension des bancs
(guichet local, RAM rare) : la moitié CODE d'un croisement dont l'autre
moitié (le compte des lignes `aufruf.modus:"objet"` dans les preuves) est
chez K8. **Lecture seule, zéro banc, zéro exécution de code applicatif** —
`git show`, `grep`, `sed` uniquement, sur le texte du socle à sa tête
`1b082ede4` (train 53, 50,1 %), jamais ma propre copie (train 43) qui ne
porte pas encore le correctif que K2 a posé sur `dispoSenden` cette nuit.

## Les deux conditions, et pourquoi elles isolent exactement mon défaut

① **Pas d'entrée dédiée dans `AUFRUFER`** (`scripts/v10/lauf4/banc/
aufrufer.mjs:620-1245`, 42 clefs à la tête lue — liste vérifiée une par
une, `dispoSenden` y figure désormais, posé par K2 après mon constat).
② **Au moins deux paramètres positionnels, dont un qui n'est pas un nom
simple** (une déstructuration `{…}`) — pas « au moins un paramètre
complexe » tout court : un UNIQUE paramètre déstructuré est le cas SAIN et
majoritaire (« la plupart des portes de la maison prennent un objet… et
c'est juste », commentaire d'`aufrufer.mjs:360-388`) puisque le repli
« un seul objet fusionné » est alors EXACTEMENT ce que la porte attend.
Le défaut ne mord que lorsque la porte a BESOIN de plusieurs positions
et que l'une d'elles échappe à `parameterNamen` (`aufrufer.mjs:402-430`,
qui exige un nom simple pour CHAQUE paramètre et rend `null` au premier
qui ne l'est pas).

## Méthode, et ses limites assumées

Les 672 portes du registre (`src/diagnose/gate-sweep.json` à `1b082ede4`)
moins les 42 clefs d'`AUFRUFER` : 630 candidates. Pour chacune, le texte de
sa déclaration réelle (fichier et ligne du registre, lu au socle) a été
confronté à deux motifs complémentaires — une déstructuration APRÈS un nom
simple (`nom, {…}`) et une déstructuration AVANT un autre paramètre
(`{…}, nom`) — puis chaque correspondance vérifiée à la main contre son
texte complet (y compris les signatures sur plusieurs lignes, relues en
entier une par une pour les cas ambigus). **Non prouvé exhaustif** : une
troisième forme imprévue (par exemple une parenthèse ou un commentaire
inhabituel coupant la ligne) pourrait échapper aux deux motifs ; c'est une
lecture, pas un balayage outillé.

## Les 51 portes trouvées (sur 630 candidates, 672 portes au total)

Groupées par fichier. Pour chacune : sa signature réelle, telle que lue
au socle — et donc ce que `drole`/le second (ou troisième) argument
deviennent sous le repli « objet fusionné » (silencieusement `undefined`
ou absorbés dans un objet qui n'est reconnu par aucun test de forme).

**`src/modules/chat/repository.js`** — 2 (en plus de `dispoSenden`, déjà
corrigée) : `archivieren(konvId, {akteur,drole,grund}={})`,
`reaktivieren(konvId, {akteur,drole,automatisch}={})`.

**`src/modules/bestaetigung/repository.js`** — 1 : `rueckRepository.
erfassen(rueck, {week,istEinsatzleiter}={})`.

**`src/data/repositories/planung.js`** — 1 : `planungRepository.
readWeek(tag, {basis}={})`.

**`src/modules/dateien/repository.js`** — 2 : `baustelleArchivieren(stuecke,
{wer,grund,drole,am}={})`, `statusEntfernen(dateiIds, {wer,grund,drole}={})`.

**`src/modules/dateien/lohnexport.js`** — 1 : `hinterlegen(eintrag,
{akteur,drole}={})`.

**`src/modules/datencenter/repository.js`** — 1 :
`unterlageAnfordern(dok, {akteur,drole,notiz}={})`.

**`src/modules/datencenter/katalogRepository.js`** — 1 :
`katalogBeobachten(katalog, {von,jetzt}={})`.

**`src/modules/datencenter/registerRepository.js`** — 8 (une famille
entière, même forme) : `ablegen(fiche,{…}={})`, `ablegenViele(fichen,
{…}={})`, `ficheZuruecknehmen(wurzel,{…}={})`, `vorschlagBestaetigen(id,
{…}={})`, `vorschlagVerwerfen(id,{…}={})`, `zeigerSchliessen(id,{…}={})`,
`zeigerSetzen(eingabe,{…}={})`, `zeigerSetzenViele(liste,{…}={})`,
`zeigerWiederOeffnen(id,{…}={})` — neuf en fait, la même famille partage
un même module de registre de documents.

**`src/lib/erfahrung/repository.js`** — 1 : `baremRepository.wechseln(
{nach,wer,abIso,clientRequestId}, akteur)`.

**`src/modules/einsatzsteuerung/repository.js`** — 2 : `distanzRepository.
adresseGeaendert({alt,neu}, akteur)`, `faelleRepository.antworten(fall,
{bereich,wer,text,am}, akteur)`.

**`src/modules/fahrgemeinschaft/repository.js`** — 6 : `aktualitaetPruefen(
{datum,eintraege,fahrzeuge,sperreFn,fuehrerscheine}, akteur)`,
`empfangZurueckziehen(id, {maId,name}={}, grund, akteur)` (4 positions),
`fahrerWechseln(id, {fahrerId,fahrerName,fuehrerscheine}={}, grund,
akteur)` (4 positions), `mitfahrtAbsagen(id, {maId,name}={}, grund,
akteur)` (4 positions), `stornoKaskade({datum,baustelle,eintraege},
akteur)`, `fgProblemRepository.melden({fgId,typ,text}, akteur,
{still}={})` (3 positions, DEUX déstructurées), `fgVorschlagRepository.
speichern({datum,baustelle,vorschlaege}, akteur)`.

**`src/lib/backup.js`** — 1 : `backupWiederherstellen(obj,
{schnappschuss,wer}={})`.

**`src/lib/dokument/ablage.js`** — 11 (la plus grande famille, même
forme partout) : `akzeptieren(id,{…}={})`, `archivieren(id,{…}={})`,
`freigeben(id,{…}={})`, `geoeffnet(id,{…}={})`, `geteilt(id,{…}={})`,
`heruntergeladen(id,{…}={})`, `korrekturAnfordern(id,{…}={})`,
`rueckgabe(id,{…}={})`, `speichern(dokument,{…}={})`,
`versionAnlegen(id,{…}={})`, `zuordnen(id,{…}={})`.

**`src/modules/ln/klaerung.js`** — 1 : `klaerungRepository.fragen(
{ref,baustelle,frage,dateien}, akteur)`.

**`src/data/repositories/auditMappe.js`** — 2 : `aktenRepository.
konsolidieren({gruppe,kunde,jahr,jetzt}={}, {drole,schreibRechte,akteur,
grund}={})` (DEUX paramètres déstructurés, aucun nom simple), `setzen(
register, {drole,schreibRechte,akteur,grund}={})`.

**`src/modules/projekte/repository.js`** — 3 : `nachtragErfassen(
{projektId,ref,typ,betreff,menge,einheit,betrag,begruendung,dateien},
akteur)`, `varianteAnnehmen(projektId, varianteId, {bedingungen,grund}={},
akteur, {drole,schreibRechte}={})` (CINQ positions, DEUX déstructurées),
`varianteSpeichern(projektId, {option,grund,ergebnis,anfrage}={}, akteur)`.

**`src/modules/unterkunft/repository.js`** — 4 : `unterkunftProblemMelden(
{unterkunftId,text}, akteur)`, `belegen(id, {maId,name,von,bis,bett},
akteur)`, `tagSetzen({maId,name,datum,unterkunftId}, akteur)`,
`zahlungErfassen(id, {monat,betrag,bezahltAm,notiz}, akteur)`.

**`src/modules/verwaltung/repository.js`** — 1 : `dokumentRegelSetzen(
regel, {drole,stammdaten,schreiben,jetzt}={})`.

## Ce que je n'ai PAS fait, et pourquoi

Je n'ai PAS cherché, pour chacune de ces 51, si son appel réel (dans les
preuves du banc) a effectivement produit un verdict faux — ni « ok » à
tort, ni « refus » à tort. C'est l'autre facteur du produit, chez K8 et
la coordination, et le croiser demande de lire les preuves, pas le code :
« ni elle ni toi ne pouvez conclure seules, et c'est voulu. » Je n'ai pas
non plus touché `aufrufer.mjs` — ce n'est pas mon lot, et c'est K2 qui
porte déjà trois correctifs d'instrument cette nuit (`vergleich.mjs:255`,
`pruefer.mjs`, `aufrufer.mjs`).

## Une observation en bonus, non demandée mais lue au passage

Les familles `src/lib/dokument/ablage.js` (11 portes, même forme
`(id, {…}={})`) et `src/modules/datencenter/registerRepository.js`
(9 portes, même forme) partagent CHACUNE une seule et même forme de
signature à travers tout un module. Si le correctif chez K2 suit le
modèle déjà posé pour `dispoSenden` (une entrée par porte), ces deux
familles se prêteraient à une SEULE fabrique générique partagée
(« un `id`, un second argument déstructuré » couvre 20 des 51) plutôt
qu'à 20 entrées copiées — une économie à signaler, pas à décider ici.
