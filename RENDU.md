# RENDU — VÉRIFICATION DES ANFORDERUNGEN DE WILFRID (24.10.2026)

**Lot** `verif-anforderungen-2410` · **mesuré sur la tête POSÉE EN PRODUCTION**
`origin/pose-deux-lignees` = **6cea6e7b5**.
Ordre mesuré, ses mots : « verifie urgement si le kraftstoß (deduire l'adresse et
autre) et le unterkunft suit mes anforderung .. (le einsatzleiter decide de
l unterkunft sur le plan..et le unterkunft peut egalement en 2 eme position detecter
automatiquement le candida a l unterkunft..verifie si apres la planification..tout
parvient au unterkunft manager et que tout est ok » puis « verifie aussi les
bestätigung, le bouton plan senden si tout es ok ».

**Ce lot MESURE, il ne corrige rien.** Aucune ligne d'app touchée (ni `App.jsx`
ni `styles.js`), aucun SQL joué, aucun déploiement, aucun artefact LAUF-4 fabriqué.
Les huit bancs de mesure neufs vivent sur cette branche, dans
`scripts/verif-2410/` (lint : `npx eslint scripts/verif-2410` → EXIT=0).
Le RENDU du lot Weg-Toleranz qui occupait ce chemin est conservé intact sur cette
branche sous `RENDU-WEG-TOLERANZ-2410.md`.

---

## LE VERDICT, EN QUATRE LIGNES

| # | Poste | Verdict sur la tête posée |
|---|---|---|
| ① | **KRAFTSTOFF — l'adresse déduite et les champs dérivés** | **OK EN PROD.** 34/34 exigences vertes (M5), 54 clauses de banc vertes. **Deux réserves, aucune n'est un défaut de code :** la migration du miroir serveur est ÉCRITE mais non jouée (le client applique la tolérance, le serveur pas encore), et la fiche FAKT `wegToleranzSpeichern` manque au registre de la tête posée (elle existe sur `origin/greffe-planstille`, commit **4bf540723**). |
| ② | **UNTERKUNFT — décision du EL sur le plan, détection auto en 2ᵉ, tout parvient au manager** | **OK EN PROD, les trois volets.** 34/34 exigences vertes (M6), 17 clauses de banc nommées vertes. Le geste existe au planning (`App.jsx:10872`), le cocher prime (table de vérité complète, 6 lignes), la détection seule n'atteint pas le plan, et le dossier allume la console du manager ET avise le MA d'une seule source. |
| ③ | **BESTÄTIGUNGEN** | **CHAÎNE SAINE, MAIS LA RÈGLE DU JOUR EST ROUGE EN PROD.** Décision qui quitte la liste, cloche qui se solde, `selbstkipp` corrigé : 15 clauses vertes + la cause racine coupée, lue dans la source (`App.jsx:7667`). **DÉFAUT RÉEL EN PROD :** le dimanche précédant une semaine non envoyée, le MA peut déjà bestätigen (M1 2/2 rouges, M3 ①). Et la retenue n'existe que comme effet de bord, pas comme porte (M7, 2 rouges). Les deux se ferment au train 11. |
| ④ | **BOUTON PLAN SENDEN** | **ENVOI CONFORME, DEUX DÉFAUTS RÉELS EN PROD.** La règle « seuls ceux qui n'ont pas reçu », le rappel d'assistance et le dédoublonnage : verts (M8, 5/8). **DÉFAUT 1 :** la semaine ne s'ouvre PAS au lundi de Berlin — elle s'ouvre le dimanche (M1, M2 : 3/3 valeurs réelles décalées). **DÉFAUT 2 :** la ligne ne dit NULLE PART les eingeplante sans fiche, et affirme même « Alle Eingeplanten haben den Plan erhalten » quand deux d'entre eux ne recevront jamais rien (M8, 3 rouges). Les deux sont corrigés sur `origin/kw44-releve` (**bee692b87**). |

### Rien de rouge que je ne sache trancher
Les huit mesures ont rendu leur verdict. Les trois rouges que j'ai d'abord obtenus
venaient de MES fixtures, pas de l'app : ils sont nommés et redressés au §① (le
`tp` « Treffpunkt: 07:00 » : l'étiquette est retirée à l'import) et au §② (la forme
de champ d'une marque). Un seul point reste **non mesurable depuis ici** et il est
nommé : l'état réel de la base (la migration est-elle posée ?) — aucun SQL n'a été
joué, conformément à la consigne.

---

## CE QUI EST JOUÉ, ET AVEC QUELS CHIFFRES

**Le banc de la maison, sur les quatre domaines**
`npx vitest run src/modules/kraftstoff src/modules/unterkunft src/modules/bestaetigung src/modules/einsatzsteuerung`
→ **EXIT=0 · 302 fichiers · 3 595 clauses · 0 rouge · 128,2 s.**
Aucun banc de la maison ne rougit sur la tête posée. **C'est précisément pourquoi
les mesures neuves étaient nécessaires :** les trois défauts réels que ce RENDU
nomme ne sont couverts par AUCUN banc de la tête posée — le §④ dit, chiffre en
main, pourquoi.

**Les huit mesures neuves** (`node scripts/verif-2410/<nom>.mjs`, code de sortie nu) :

| banc | code | OK | ROUGE | ce qu'il pèse |
|---|---|---|---|---|
| `m1-plan-senden-berlin.mjs` | **1** | — | **2/2 cas** | la porte de la semaine s'ouvre-t-elle au lundi de Berlin ? |
| `m2-monday-reel.mjs` | **1** | — | **3/3 valeurs** | le format réel de `monday` dans les sauvegardes |
| `m3-welt-fuer-ma.mjs` | **1** | — | **2** | ce que le MA voit d'une semaine non envoyée |
| `m4-stille-der-planung.mjs` | **1** | — | 2 cas sur 3 passent | la planification est-elle silencieuse ? |
| `m5-kraftstoff-abgeleitet.mjs` | **0** | **34** | 0 | l'adresse déduite, le Treffpunkt, la Weg-Toleranz, le miroir SQL |
| `m6-unterkunft-flux.mjs` | **0** | **34** | 0 | le flux complet du plan à la console du manager |
| `m7-bestaetigung-chaine.mjs` | **1** | 6 | **2** | `selbstkipp` et la porte de la semaine non envoyée |
| `m8-plan-senden-ligne.mjs` | **1** | 5 | **3** | ce que la ligne « Plan senden » dit, et ce qu'elle tait |

---

## ① KRAFTSTOFF — « déduire l'adresse et autre »

### Les Anforderungen retrouvées dans les sources

| Wortlaut | où il est écrit |
|---|---|
| « si on ecrit par exemple darmstadt hbf (le systeme doit connaitre l adresse en cherchant sur le net).. bref le systeme doit etre capable de tirer l adresse de ce qui est ecrit » | `src/modules/einsatzsteuerung/components/AdressenErfassen.jsx:27-33` |
| « ca doit donner la possibilite d ubernehmen le treffpunkt quand il s agit d un chantier » · « ca doit proposer le treffpunkt qui est lier au chantier » (22.10, 23 h 45) | `src/modules/kraftstoff/treffpunkt.js:2-7` |
| « Pour le carburant, tu n'as pas mis la tolérance… on peut par exemple ajouter 5% sur le trajet. Et ce n'est pas encore paramétrable alors que je t'ai demandé de le faire. » | `src/modules/kraftstoff/wegToleranz.js:2-6` et `supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql:4-9` |
| « STRASSE + ORT OBLIGATOIRES, DÉPART ET ARRIVÉE » (entrée n°76) | `src/modules/kraftstoff/logic.js:471-492` |

### Exigence par exigence

**(a) L'adresse se TIRE du texte libre — OK.**
`vorschlagLage` (`AdressenErfassen.jsx:49-55`) rend quatre états et jamais un
silence : `gefunden`, `nichts`, `gleich`, et `motiv` dont les cinq motifs sont
nommés (`ADRESS_MOTIV_WORT`, l.35-42). La question part **au blur, jamais à la
frappe** (`signal`, l.58 et la liste `[signal]` l.70) — cadence Nominatim. Elle
**n'entre dans le champ qu'au clic « Übernehmen »** (l.80). La source est nommée
à l'écran (« Quelle: OpenStreetMap », l.79).
**M5 ① : 14/14 OK.** Bancs verts : `sim5-adresse-vorschlag-unter-dem-feld.test.jsx`,
`sim5-adresse-signal-par-montage.test.js`, `agenten-r15-adresse-genau.test.js`,
`agenten-finition-i18n-stepper-adresse.test.js`.

**(b) Kraftstoff COMPOSE cette proposition, il ne la refait pas — OK.**
`KraftstoffAnfrage.jsx:24` importe `AdressVorschlag` d'`AdressenErfassen.jsx` ;
aucune seconde autorité d'adresse dans le module. Une clé de proposition **par
emplacement de montage** (`adrSuchSignal`, l.183-191) parce que « Ziel-Adresse »
apparaît à deux endroits du même écran. Les trois sortes de champ sont jugées —
`start`, `ziel`, `umweg<i>` (l.476-477).

**(c) Les autres champs DÉRIVÉS — OK.** Mesurés à la lecture, `KraftstoffAnfrage.jsx` :
- `zielAdresse` **déduite de la Schicht choisie** — l.402 (`zielAdresse: s.zielAdresse`) ;
- `startAdresse` **déduite de la fiche du MA** — l.561-562 et l.542, et le bouton de
  rappel l.725-726 quand le champ en diverge ;
- `verbrauch` dérivé en cascade fiche véhicule → Einstellungen Fuhrpark → Stammdaten
  → standard — l.290-294 ; `preis` des Stammdaten — l.295 ;
- `km` de la route, `vorschlag` = `betragVorschlag(km, verbrauch, preis, wegToleranz)` — l.301.

**(d) Le Treffpunkt : proposé, jamais imposé — OK.**
`treffpunktAdresse` (`treffpunkt.js:62-79`) est **conservateur** : il refuse et
**nomme son motif**. Mesuré (M5 ②) : `"07:00"` et `"07:00 Uhr"` → « une heure, pas
un lieu » ; un lien de carte seul → « un lien de carte, pas un texte d adresse »
(le lien est gardé) ; `"6:30 am Tor"` → « ni code postal ni rue avec numero — on ne
devine pas » ; `"Bahnhofstr. 5, 67346 Speyer"` → proposé, `plz=67346`.
> **Le rouge que j'ai d'abord obtenu était le mien.** J'avais nourri le juge avec
> `"Treffpunkt: 07:00"` — la forme de la **cellule Excel**, pas celle du champ.
> L'étiquette est retirée à l'import (`etikettLesen`, `src/lib/dispoImport.js:162-169` ;
> `etikettWert`, l.690 : `tagZelle[etikett] = clean(roh)` où `roh` est la valeur
> seule), donc les 199 cellules « Treffpunkt: 07:00 » arrivent ici comme `"07:00"`,
> et sont bien refusées. Mesure corrigée, pas le code.
> **Une nuance reste, et je la nomme sans la compter en rouge :** un `tp` tapé à la
> main qui mêle lieu et heure (`"Halle 3 um 07:00"`) passe `STRASSE_RE`
> (`treffpunkt.js:57`) et se propose tel quel. Le garde-fou aval tient : `adresseGenau`
> le refuse (`false`, mesuré), donc l'Anfrage ne peut pas partir avec ce texte, et
> « Übernehmen » reste un geste. Portée : un bouton qui propose un texte imparfait,
> jamais une ligne d'argent fausse.

**(e) La Weg-Toleranz paramétrable — OK, côté client.** M5 ③ : 9/9 OK.
- défaut **5 %** quand la règle est absente/nulle/invalide (`wegToleranzWert`,
  `wegToleranz.js:32-37`) ; **0 réglé = 0 voulu** (leçon S151-7 : le lecteur juge
  `== null`, jamais `> 0`) ; 7 réglé → 7 ;
- la formule porte la tolérance **sur le trajet** (`betragVorschlag`,
  `logic.js:456-459`) : 100 km × 8 l/100 km × 1,80 €/l = **14,40 €** sans tolérance,
  **15,12 €** à +5 % (14,40 × 1,05), **15,41 €** à +7 % ;
- sans 4ᵉ argument, la formule d'hier est intacte — les lecteurs qui ne fabriquent
  pas de Tankgeld-Vorschlag ne reçoivent rien ;
- l'écran **nomme** la tolérance quand elle est dans le chiffre
  (« inkl. Weg-Toleranz +5 % », `wegToleranz.js:42-46`) et **se tait** à 0 ;
- un seul fabricant, trois lecteurs déclarés : le Vorschlag
  (`KraftstoffAnfrage.jsx:300`), la Wochenschätzung (`verbrauchSchaetzung.js:198`
  via `hooks.js:140`), et le comparatif Unterkunft (`unterkunft/entscheidung.js:492`,
  règle **injectée** à la lecture — `unterkunft/repository.js:2190` — jamais stockée
  deux fois) ;
- la porte d'écriture est réglable à l'écran : `WegToleranzEinstellung.jsx` monté
  par `KraftstoffEinstellungen.jsx:74`.

**(f) Le miroir SERVEUR — ÉCART OUVERT, non mesurable d'ici.** M5 ④ : 5/5 OK sur
le **contenu** de `supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql` :
elle lit la même règle que le client (`state:fuelreq`), porte le **même défaut**
(l.150-151 : `is null or < 0 → 5`, donc **0 réglé passe**), applique la formule
**identique au signe près** (l.153 : `round(v_km * (1 + v_weg_toleranz / 100) *
v_verbrauch / 100 * v_preis, 2)`), est rejouable et n'ajoute aucun grant.
**Mais elle est écrite, pas jouée** — son propre en-tête le dit (l.12-14). Tant
qu'elle n'est pas posée, une Anfrage partie **hors-ligne** (km recalculés côté
serveur) reçoit le Vorschlag **sans tolérance**, plus bas que le même trajet envoyé
en ligne. Je n'ai joué aucun SQL : **à confirmer par POSE.**

**(g) Le registre — ÉCART DÉJÀ CORRIGÉ SUR BRANCHE.** La fiche FAKT
`kraftstoffRepository.wegToleranzSpeichern` est **absente** de
`scripts/v10/lauf4/kontrollen.mjs` sur la tête posée (0 occurrence de « toleranz »
hors `fgRegelnRepository.setzen` et `lohnsaetze.stammdatenSchreiben` — 2 lignes,
aucune des deux n'est elle). Elle existe sur **`origin/greffe-planstille:1769`**
(commit **4bf540723**, « la fiche de wegToleranzSpeichern, posee AVANT le balayage
qui la reclamera ») et sur `origin/kw44-releve`. Un balayage qui la réclamerait sur
la tête posée la trouverait manquante.

---

## ② UNTERKUNFT — le flux complet

### (a) Le Einsatzleiter DÉCIDE sur le plan — OK

Le Wortlaut : « pour le module Unterkunft, tout doit d'abord passer par
l'Einsatzleiter et le Wochenplan. C'est l'Einsatzleiter qui indique EN COCHANT
"Unterkunft" qui a droit a l'Unterkunft ou pas — une simple case a cocher, comme
celle pour "auto". » (`src/modules/unterkunft/elMarke.js:5-9`)

**Le geste est au planning, et il est nommé.** `App.jsx:10872` monte la case dans
la cellule 🏠 du Kasten :
`<input type="checkbox" data-anker="wochenplan.unterkunft-berechtigt" …>`, avec son
`aria-label` et son titre (« Unterkunft nötig — die Einsatzleitung entscheidet »),
`disabled={nurLesen}`, et le verrou du mois (`monatSperrt(d)`).
**Le droit** : la porte `unterkunftElMarkeRepository` passe par
`torWache("unterkunft")` (`elMarke.js:112-115`) ; `liste` est déclarée **lecture**,
parce qu'un refus posé là viderait le Kasten entier.

**Le fait tenu est un couple (personne, chantier), pas un jour** — `elMarke.js:10-16` :
une marque par jour se contredirait d'un jour à l'autre et le manager lirait cinq
réponses pour une question. M6 (a), 5/5 OK : la marque se trouve par `maId` **et**
par le nom seul ; sans chantier aucune marque ne vaut ; un autre chantier n'hérite
rien ; la clé est `m10@Speyer` — **ni jour ni nuits** (`elMarkeSchluessel`, l.40-41).
Un comparateur **unique** sert la case et la règle (`gleicherMann`,
`planBedarf.js:101-109`), et il se souvient qu'un ref nu est nu.
**Reposer le même fait n'est pas une décision** (`elMarke.js:90`) : aucune ligne de
Verlauf pour un geste qui n'a pas eu lieu. **L'id est déterministe** (l.93-98) : le
même couple reposé **remplace**, il ne duplique pas.

### (b) EN 2ᵉ POSITION, la détection automatique — OK, et elle ne prime jamais

Le Wortlaut : « Son cocher PRIME sur la detection automatique… La detection
automatique n'arrive sur le planning que si elle a ete freigegeben par
l'Unterkunftmanager. » (`elPrime.js:4-8`)

**La détection existe, et elle tourne toute seule** : `faelleAusPlan`
(`unterkunft/pruefung.js`, Wortlaut 322 : « le prüfung doit se faire tout seul..pas
manuellement..en hintergrund ») a **deux** appelants et non un — l'écran
(`UnterkunftBereich.jsx:47`) et le veilleur d'arrière-plan
(`UnterkunftWaechter.jsx:53`), **monté** à `App.jsx:5592`. `KANDIDAT_QUELLEN`
(`pruefung.js`, exporté par `index.js:55`) nomme les cinq raisons qui ouvrent une
candidature automatique. Ce fichier **n'enregistre, ne réserve, ne décide rien**
(l.29-34) : la question est posée, pas tranchée.

**Et elle reste en 2ᵉ position.** `ukPlanStufe` (`elPrime.js:84-90`) décide
seulement si le PLAN en parle — la règle du besoin reste `maHausStatus`, autorité
unique. Table de vérité **complète**, mesurée (M6 (b), 6/6 lignes) :

| état | `uh` (lit réel) | coché | `ukPlanStufe` |
|---|---|---|---|
| lit ICI | oui | non | `vorhanden` (le lit se voit TOUJOURS) |
| lit AILLEURS (n°149) | oui | non | `andere_baustelle` |
| **coché, pas de lit** | non | **oui** | `fehlt` |
| **coché CONTRE la machine** (`nicht_notwendig`) | non | **oui** | `fehlt` — le cocher PRIME |
| **machine seule dit « fehlt »**, non coché | non | non | **`null` — le plan se tait** |
| adresse manquante (`pruefung`), non coché | non | non | `pruefung` (l'ambre reste : « je ne sais pas » ≠ « pas besoin ») |

`null` plutôt que `nicht_notwendig` : **taire un besoin n'est pas affirmer qu'il
n'y en a pas** (l.77-81) — sinon l'infobulle dirait « Wohnt nah » d'un homme qui
habite loin. `hausStufeSeau` rend « kein » sur `null`, donc les trois compteurs du
plan se taisent de la même façon.

**Le « ou » ne s'écrit qu'UNE fois** — `elBerechtigt` (`elPrime.js:126`), le seul
endroit : coché **ou** freigegeben par le manager. M6 : coché → droit ; ni l'un ni
l'autre → pas de droit ; non coché mais freigegeben → droit **aussi** (sans quoi
l'écran peignait le rouge avec la case décochée) ; un dossier **repris** ne donne
plus rien. La Freigabe **se lit du dossier** (`bedarfFreigegeben`, l.98-104, via
`freigabeHinweis`) — **aucun second magasin**.
**Et la peinture suit la décision du 24.10** (hotfix `uk-jeton-manuell`, posé en
production à 13:35 UTC) : un état **dérivé** ne peint plus rien
(`ukPlanAnzeige("fehlt", null)` → `chip=null, jeton=null, klasse=""`), seul un lit
**réel** peint (`klasse="k2-uk-vorhanden"`). Mesuré, et épinglé par la clause ③
re-visée du banc (commit **bdde0f1ea**, reprise sur la tête posée par **5ab6564b2**).

### (c) APRÈS la planification, TOUT parvient au manager — OK

Le Wortlaut : « le unterkunft doit etre decider egalement ds le wochenplannung… et
quand c est fait le unterkunft manager voit qu il doit chercher le logement »
(`planBedarf.js:3-5`) et « est ce que quand le einsatzleiter coche le unterkunft
dans le planning est ce que le unterkunft manager le voit dans la console et cherche
le logement etc..? » (l.6-9).

**Le chemin, maillon par maillon :**

1. **Le cocher pose le dossier** — `App.jsx:10872` appelle `elMarkeSchalten`
   (`elPrime.js:168`), qui **réutilise le producteur du train 8** `bedarfMelden`
   (`planBedarf.js`) : aucun dossier neuf, aucune cloche neuve. Les jours viennent
   de `bedarfTageImKasten` (`planBedarf.js:48`), lus **comme la Prüfung les lit**
   (`tageAusPlan`) — un jour compte s'il porte le chantier, si quelqu'un est sur
   place (`niemandVorOrt`) et si une ligne nomme l'homme comme personne **effective**
   (`effektiveZelle`) ; la nuit se lit dans l'horaire, `null` reste « non dit ».
2. **Pas de doublon** — `bedarfDejaOffen` (`planBedarf.js:116`) : un dossier vivant
   pour le même homme et le même chantier suffit.
3. **Le dossier devient la tâche du manager** — `sucheAufgabe`
   (`planFreigabe.js:110-141`) et `planFreigaben` (l.173-183).
4. **La console l'affiche** — `SucheAufgabenTafel`
   (`unterkunft/components/UnterkunftSucheAufgaben.jsx:41`), montée par
   `UnterkunftUebersicht.jsx:795`, alimentée **en props** par
   `UnterkunftBereich.jsx:327` (`sucheSichtbarFuer(drole) && qEnt.isSuccess ?
   planFreigaben(…).aufgaben : []`) — l'écran est pur, le cockpit lit, et le garde
   `isSuccess` empêche un balayage sur du vide.
5. **Le MA est avisé du même dossier** — `freigabeHinweis` (`planFreigabe.js:152-172`),
   posté par `UnterkunftWaechter`.

**Les chiffres (M6 (c), 15/15 OK) :**
- 1 dossier vivant → **1 tâche**, et elle est **nommée** : `wer="Tobias Kern"`,
  `ort="Speyer · 2026-10-26 – 2026-10-30"`, `naechte=4` — pas un compte par
  chantier (« 2 ohne Unterkunft ») que le manager devrait aller déplier ;
- elle va au **seul lecteur déclaré** : `an="dispo:unterkunft"`, et elle **ouvre
  l'écran** (`ziel.view="unterkunft"`) ;
- le **même** dossier avise la personne : `an="ma:m10"`, texte
  « 2026-10-26 – 2026-10-30 · 4 Nächte » ;
- **cycle de vie de la tâche** : vivante → ouverte ; `gebucht===true` → **éteinte** ;
  `gebucht===null` (« non dit ») → **elle reste** ; `gebucht===false` → **elle
  reste** ; `wahl≠"unterkunft"` → aucune tâche ; dossier repris → aucune tâche ;
  tâche éteinte → plus fabriquée. L'avis au MA, lui, **survit** à la réservation et
  **se complète** du nom de la maison ;
- **volume** : 5 dossiers sur 2 chantiers dont 1 déjà `gebucht` → **4 tâches,
  5 avis, 9 ids de survie**.

**Décocher un homme déjà logé** (décision approuvée ②) : `elMarkeSchalten` pose la
question de la maison, clôt le dossier **par la porte de retour existante**
(`entscheidungZuruecknehmen`, qui **exige un motif** — `UK_ABWAHL_GRUND`,
`elPrime.js:55`) et prévient **qui place, et lui seul**
(`UK_ABWAHL_LESER = ["unterkunft"]`, id déterministe `uk-abwahl:`).

**Bancs verts, nommés :** `src/__tests__/sim5-unterkunft-el-prime.test.js` (6
clauses, dont ④ « cocher pose le dossier A15 ; décocher un homme logé demande
confirmation, clôt le dossier et prévient le manager » — par les **vraies** portes
sur le magasin mémoire), `t8-bedarf-vom-plan.test.js` (6), `t7-unterkunft-sichtbar-am-plan.test.js`
(5) → **17/17**. Avec les quatre écrans A15 et le reste du module :
**7 fichiers, 56 clauses, EXIT=0.**

> **Le rouge que j'ai d'abord obtenu était le mien** (3 clauses de M6 (a)/(b)) :
> j'avais écrit la marque avec `{maId, name}`. La porte `setzen` écrit
> `{mitarbeiterId, mitarbeiterName}` (`elMarke.js:94-96`) — **les mêmes noms de
> champ qu'un dossier**, et c'est justement ce qui permet à `gleicherMann` de servir
> les deux sans second comparateur. Fixture corrigée, pas le code.

---

## ③ BESTÄTIGUNGEN

### (a) La décision de l'Einsatzleitung quitte la liste et se lit — OK

Banc `bestaetigung/__tests__/einsatzleitung-entscheidet-und-nimmt-zurueck.test.js`,
**7/7 vert** : un refus inscrit par l'Einsatzleitung **quitte** « Wer hat nicht
bestätigt » ; le refus donné par le **Mitarbeiter** lui-même **reste** à traiter
(S-002) ; reprendre un accord **remet** le refus du MA à l'identique ; reprendre une
décision sans réponse d'avant remet la Schicht à « offen » ; une réponse donnée
**après** la décision n'est pas écrasée par le retour ; la marque v1 « semaine verte »
ne garde pas l'homme vert après le retour ; le retour **laisse sa ligne au Verlauf**.
Le retour **se dit au MA** : `t9-rueckzug-sagt-sich-dem-ma.test.js`, **5/5 vert**
(bandeau « zurückgestellt » avec le `grund`, cadre traduit, `grund` tel quel).

### (b) La cloche se solde — OK

Banc `einsatzleitung-loest-die-glocke.test.js`, **3/3 vert** : valider « Ganze Woche »
retire la cloche de **chaque** Schicht couverte ; une seule Schicht ne retire que
**sa** cloche ; l'écran passe l'identité du MA **aux deux** gestes qui valident.
Le stand de la semaine entière se lit : `sim5-a16-stand-der-ganzen-woche.test.jsx`,
**7/7 vert**, dont ⑥ « l'écran ne recalcule rien : il LIT le juge, il n'en refait
pas un quatrième ».

### (c) Pas de retour en arrière — le défaut `selbstkipp` est CORRIGÉ. Vérifié au banc ET dans la source.

Le défaut (plainte MA du 24.10, via Thierry) : « Quand je confirme le Schicht ça
prend, après ça remet Non confirmé ». Cause racine telle que l'en-tête du
banc la nomme (`t10-bestaetigung-selbstkipp.test.js:1-26` ; il renvoie à
`docs/RENDUS/plainte-ma-24-10.md`, **absent de la tête posée** — je n'ai donc pas lu
ce rapport et j'ai vérifié la cause dans la source moi-même, ci-dessous) : l'effet
A2 portait `best.statusMap` dans ses
dépendances, et ce `Map` est **neuf à chaque refetch** — y compris le refetch que la
confirmation du MA **déclenche elle-même** (`bestaetigung/hooks.js:89`). L'effet
repartait **dans le même cycle de rendu** et rappelait `abwesenheitAbgleichen`, qui
rebascule en « pendeln » : le ✓ s'affichait un instant, puis ⏳.

**Mesure directe (M7 ③, 4/4 OK), tête posée :** l'effet A2 est à `App.jsx:7663`, sa
liste de dépendances à **`App.jsx:7667`** :
`[week&&week.tag, best.laedt, abs, verf, nurLesen]` — **5 entrées, `best.statusMap`
n'y est plus.** Et la détection **n'est pas désarmée** : `abs` et `verf` sont
toujours dans la liste, `abwesenheitAbgleichen` est toujours appelé.
**Banc `t10-bestaetigung-selbstkipp.test.js`, 5/5 vert**, dont « la correction est
bien dans la DÉPENDANCE : App.jsx ne réagit plus à la référence du statusMap » et
« le MAGASIN, lui, n'a pas changé d'avis : appelé sur un conflit réel, il bascule
tout de suite ». Un `nein` posé **après** la confirmation rebascule bien, avec son
motif ; une Abwesenheit genehmigt saisie après coup aussi.

### (d) La règle du jour — PAS de Bestätigung sur une semaine non envoyée : **DÉFAUT RÉEL EN PROD**

Décision de Wilfrid du 24.10, 4ᵉ ordre sur ce geste, mot pour mot
(`planSenden.js:44-46`) : « La confirmation, la notification et même le fait que la
Schicht apparaisse dans le compte du Mitarbeiter : il faut d'abord qu'on appuie sur
Plan senden. » L'autorité unique est `schichtFreigegeben` (`planSenden.js:55-60`).

**CE QUI EST ROUGE, mesuré (M3 ①, M1) :** le dimanche qui précède le lundi de
Berlin, **la semaine non envoyée s'ouvre** et le MA peut déjà bestätigen. Le détail
est au §④ (a), parce que la cause est la même ligne. Chiffres :
`monday="2026-10-25T23:00:00.000Z"`, `waState` **vide**, `heute="2026-10-25"` →
`schichtFreigegeben` rend **`true`**, et la case du MA ressort pleine
(`{"gemeldet":"Anna Muster","maId":"ma-anna","abgerechnet":"Anna Muster"}`) : plan,
Bestätigung, réveil .ics et fil de chat, **sans aucun clic sur « Plan senden »**.
La cloche de Schicht, retenue par la **même** autorité (`App.jsx:8904`), fuit par
le même trou.

**CE QUI EST FRAGILE (M7 ④, 2 rouges) :** sur la tête posée, la retenue n'est pas
une **porte**, c'est un **effet de bord**. `wocheFreigegeben` : **0 occurrence**
dans `App.jsx` ; la Bestätigung est bloquée seulement parce que `weltFuerMa`
(`planSenden.js:68`) **vide les cases** du MA. Conséquence mesurée (M3 ②) : le
samedi, le MA ne **navigue pas du tout** dans sa semaine — `{}`. Et l'appel réel
`weltFuerMa(weltRoh,name,waState)` (`App.jsx:19594`) ne passe **que trois
arguments** : `heute` retombe sur le jour **UTC** de la machine.

**ÉCART DÉJÀ CORRIGÉ SUR BRANCHE** — `origin/greffe-planstille`, commit
**60e28611c** (« IL NAVIGUE, MAIS IL NE CONFIRME PAS ENCORE — décision de Wilfrid,
24.10 »), **pas encore posé**. Deux ordres de Wilfrid se contredisaient sur le même
geste (le 4ᵉ ci-dessus contre le 5ᵉ : « le collaborateur doit avoir la possibilité
de naviguer même dans les semaines futures… même 2 semaines après ou à l'avance ») ;
la question lui a été posée avec ses deux phrases côte à côte et **il a tranché** :
navigation rétablie, Bestätigung gardée jusqu'au clic, cloche muette. Le geste :
`weltFuerMa` ne vide plus rien, le portail calcule `wocheFreigegeben` par
`schichtFreigegeben` et le descend à `MaPlan`, et **les deux** portes de Bestätigung
(la Schicht et la semaine entière) se ferment avec elle — `wocheFreigegeben` :
**4 occurrences** sur `origin/greffe-planstille:src/legacy/App.jsx` contre **0** sur
la tête posée. **Le train 11 ferme cet écart.**
> Note de branche : mon brief nommait `origin/greffe-planstille` à **60e28611c** ;
> la tête de cette branche est aujourd'hui **efd742d29** (trois commits de bancs
> au-delà). Le commit de décision est bien dans la lignée.

---

## ④ BOUTON PLAN SENDEN

### Les Wortlaute mesurés

`planSenden.js:5-11` (1ᵉʳ ordre) : « Le bouton là doit être à côté du einsatzplan et
ça envoie la notification à tous les mitarbeiter planifiés… le einsatzleiter doit
pouvoir modifier son plan confortablement… et quand il finit il clique sur ce bouton
et tout le monde reçoit le planning. Et quand il y a un import via Excel ça doit être
pareil : il doit pouvoir vérifier l'import et ensuite il clique sur le bouton et tous
les mitarbeiter reçoivent la notif et le plan dans l'app pour bestätigen. »
`planSenden.js:40-46` (4ᵉ ordre), `l.101-106` (2ᵉ), `l.121-128` (3ᵉ),
`PlanSendenKnopf.jsx:5-11` (2ᵉ forme, capture à l'appui).

### Ce qui est CONFORME (M8, 5/8 OK)

- **Un seul fabricant, deux surfaces** : `planAnAlleSenden` (`planSenden.js:159`),
  appelé par la ligne du Wochenplan (`PlanSendenKnopf.jsx:45-49`) et par l'écran
  KOMMUNIKATION. **Aucune cloche ne naît ailleurs** — un import n'envoie rien de
  lui-même (`planSenden.js:23-26`).
- **La confirmation est demandée AVANT l'envoi, et elle nomme** : `bestaetigen(…)`
  avec `details: names.join(", ")` (l.173-175) — « un envoi ne se reprend pas ».
- **Seuls ceux qui n'ont pas reçu** (2ᵉ ordre) : `nurNeue` → `zuSenden`
  (l.169-171). Mesuré : 1 des 2 hommes avec fiche a reçu → `offen=["Bernd Beispiel"]`,
  et le clic ne nomme que lui.
- **Le chiffre n'est pas le compte brut** : 4 eingeplante, `zuSenden=2` — et non 4.
- **Dédoublonnage** : « Anna Muster » et « Anna  Muster » → `mitFiche=2`, un seul
  message (`namensSchluessel`).
- **Le rappel d'assistance** (3ᵉ ordre) : envoyé puis modifié → `veraltet=["Anna
  Muster"]`, et la ligne le dit **en toutes lettres** (« ⚠ 1 Änderungen noch nicht
  gesendet », ambre + `title` qui nomme) — une couleur seule ne se lit pas.
- **Chaque homme dans la langue de SA fiche** (`planNachricht`, `sprache` de la
  fiche) ; `state:wa` reçoit l'heure d'envoi, **même autorité** que l'horloge des
  Bestätigungen (07.10, `rueck.js`, `BESTAETIGUNG_FRIST_H`).
- **Le droit** : `darf = ["master","chefin","einsatzleiter"]` (`PlanSendenKnopf.jsx:28`).

Banc `plan-senden-nur-neue.test.js` : **9/9 vert**.

### DÉFAUT RÉEL EN PROD (a) — la semaine ne s'ouvre pas à SON lundi de Berlin

**La ligne** : `planSenden.js:56-57`
```js
const h = heute || new Date().toISOString().slice(0, 10);
if (!monday || String(monday).slice(0, 10) <= h) return true;   //  semaine commencée
```
**Les deux fautes, en miroir :**
1. `monday` est stocké **en UTC** — `packWeek`, `src/lib/woche.js:437` :
   `revDate(monday)?.toISOString()`. Sa tranche `slice(0,10)` est donc le
   **dimanche**, pas le lundi.
2. `heute` par défaut est le **jour UTC** : entre 00:00 et 02:00 à Berlin il rend la
   veille.

**M2 — le format réel, pas une hypothèse.** Balayage des `monday` des
`SCHNAPPSCHUSS-BANC-*.json` du dépôt : **3 valeurs distinctes, 3 instants ISO,
0 jour nu, et 3/3 dont la tranche UTC n'est PAS le lundi de Berlin.**
`2026-11-22T23:00:00.000Z` → tranche UTC `2026-11-22` (**Sonntag**) | lundi de
Berlin `2026-11-23` ; idem `2026-11-29` et `2026-12-06`.

**M1 — la porte, mesurée. 0/2 cas conformes, 2 ROUGES.**

| semaine | `monday` stocké | tranche UTC | lundi de Berlin | `heute` | `waState` | `schichtFreigegeben` | attendu |
|---|---|---|---|---|---|---|---|
| KW43 (été, UTC+2) | `2026-10-18T22:00:00.000Z` | `2026-10-18` | `2026-10-19` | `2026-10-18` | **vide** | **`true`** | `false` |
| KW44 (hiver, UTC+1) | `2026-10-25T23:00:00.000Z` | `2026-10-25` | `2026-10-26` | `2026-10-25` | **vide** | **`true`** | `false` |

Miroir de `heute` : à l'instant `2026-10-26T00:30:00+01:00` (lundi 00:30 **à
Berlin**), tranche UTC = `2026-10-25`, `berlinTag` = `2026-10-26` → **divergence
OUI**.

**Conséquence en production :** dès le **dimanche**, tout Mitarbeiter voit ses
Schichten — plan, Bestätigung, réveil .ics, chat, et la cloche de Schicht
(`App.jsx:8904` juge par la même fonction) — **sans que « Plan senden » ait été
cliqué**. C'est l'inverse exact du 4ᵉ ordre. Et n'eût-on corrigé que `monday`, la
semaine se serait **fermée** pendant la première heure de son propre lundi.

**Pourquoi aucun banc de la tête posée ne le voit** — mesuré, M3 ③ :
`plan-senden-nur-neue.test.js:18` épingle `monday: "2026-10-26"`, un **jour nu**,
forme que `packWeek` ne produit jamais. Sous cette forme la porte répond
correctement (`false`). Le banc est vert et la production est rouge.

**Les outils du correctif existaient déjà sur la tête posée** : `berlinTag`
(`src/lib/dates.js:380`) et `heuteIso` (l.265), et la maison avait **déjà** appris
la leçon à côté (`src/lib/woche.js:1015` : `berlinTag(w&&w.monday)`).
**ÉCART DÉJÀ CORRIGÉ SUR BRANCHE** : `origin/kw44-releve`, commit **bee692b87**
(« URGENCE KW44 : la semaine n'ouvre qu'à SON lundi de Berlin, et la ligne "Plan
senden" dit les eingeplante sans fiche »), tête `f3c077fa8`, **pas encore posé** —
`const h = heute || heuteIso(); const montagTag = berlinTag(monday); if (!montagTag
|| montagTag <= h) return true;`. **Le train 11 ferme cet écart.**

### DÉFAUT RÉEL EN PROD (b) — la ligne ne dit pas les eingeplante sans fiche

`planSendenLage` **sait** qui est eingeplant sans fiche (`alle` vs `mitFiche`,
`planSenden.js:118-119`), mais `PlanSendenKnopf.jsx:40-42` n'affiche que
`mitFiche`. **M8, 3 ROUGES :**

| cas | ce que la ligne dit | ce qui est vrai |
|---|---|---|
| 4 eingeplante, 2 avec fiche, rien d'envoyé | « **2 / 2** haben den Plan noch nicht erhalten » | 2 hommes sont eingeplant et **n'apparaissent nulle part** à l'écran |
| les 2 avec fiche ont reçu | « **Alle Eingeplanten haben den Plan erhalten** » | **faux** : 2 eingeplante sur 4 ne recevront jamais rien |
| **aucun** eingeplanter n'a de fiche | **la ligne DISPARAÎT** (`PlanSendenKnopf.jsx:31` : `!lage.mitFiche.length → return null`) | 4 hommes eingeplant, aucun avis possible, **l'écran est muet** |

Pour être juste : l'information **n'est pas perdue partout** — le toast d'envoi
nomme `ohneStamm` (`planSenden.js:182` et l.186, « 📵 … — Keine Kontaktdaten
hinterlegt »). Mais elle arrive **après** le clic, et dans les deux derniers cas
ci-dessus **il n'y a pas de clic**.
**ÉCART DÉJÀ CORRIGÉ SUR BRANCHE** : même commit **bee692b87**
(`origin/kw44-releve`) — `const ohneAkte = lage.alle.filter(x => !lage.mitFiche.includes(x))`
et la puce ambre « ⚠ N eingeplant ohne Mitarbeiter-Akte — erhalten keinen Plan »,
plus le texte « N / N haben den Plan erhalten » qui **cesse d'affirmer « Alle »**.
**Le train 11 ferme cet écart.**

### Ce que la planification fait AVANT l'appui — M4

Le 1ᵉʳ ordre veut que la notification parte **au clic**. Sur la tête posée
(M4) : **6 gestes d'écriture du plan appellent encore
`melde(schichtZuweisungNotif(…))`** — `App.jsx:7981, 8244, 8280, 8313, 9782, 11940` ;
**0 occurrence** de `zuweisungStill` / `planStille`. La seule digue est le filtre de
`melde` (`App.jsx:8904`), et elle **retient 1 cas sur 3** :

| cas | la digue |
|---|---|
| semaine **en cours** (lundi de Berlin passé), aucun envoi | **PASSE** — l'homme est prévenu au geste |
| semaine à venir, format production, **le dimanche** | **PASSE** — le trou du §④ (a) |
| semaine à venir, format production, le samedi | RETENU |

Le premier cas est **délibéré** dans la doctrine de la tête posée (« cacher lundi
matin la Schicht d'un homme déjà en route serait l'urgence du 14.10 refaite
exprès », `planSenden.js:51-53`) ; mais le hotfix de Wilfrid du 24.10 — « comment
activer la planification sans notif et ensuite envoyer par ce bouton… ça doit être
clair pour le einsatzleiter c'est un hotfix » — demande le silence **au geste**, pas
seulement pour les semaines futures.
**ÉCART DÉJÀ CORRIGÉ SUR BRANCHE** : `src/modules/einsatzsteuerung/planStille.js`
(**absent** de la tête posée) est **présent** sur `origin/greffe-planstille` (greffe
sélective **143de844a**) et sur `origin/kw44-releve` : il est l'autorité unique du
silence, les six gestes appellent `zuweisungStill` au lieu de `melde`, et
`schichtAenderungNotif` (« ta Schicht a changé ») **continue** de sonner au geste,
délibérément. **Le train 11 ferme cet écart.**

---

## NOTE DEMANDÉE — `origin/hotfix-plan-senden-ux` (f3ed775a8), en arbitrage chez POSE

**Oui, son contenu touche mes mesures, et lourdement. Posée telle quelle, cette
branche annulerait les postes ① et ④.**

**Mesure de lignée :** `git merge-base origin/pose-deux-lignees
origin/hotfix-plan-senden-ux` = **cfe6d1d63** (TRAIN 9). La branche n'est **pas**
basée sur la tête posée : **58 commits** de `pose-deux-lignees` lui manquent, dont
le lot Weg-Toleranz (**588145d99**, **3a0b0061d**), la ligne « Plan senden »
(**bdf968c7b**, **98aaa386f**, **fd696c5ae**) et la re-visée El-Prime (**bdde0f1ea**).

Son diff contre la tête posée le dit en chiffres : `wegToleranz.js` **−46**,
`WegToleranzEinstellung.jsx` **−67**, `weg-toleranz-regel.test.js` **−235**,
la migration `20261024150000_…sql` **−192**, `plan-senden-nur-neue.test.js` **−143**
— ce sont des **suppressions**, c'est-à-dire tout le poste ① et le banc du poste ④.
Et `schichtFreigegeben` : **0 occurrence** sur cette branche.

**Ce qu'elle apporte de son côté** et qui compte : `planStille.js` (**+81**),
l'autorité du silence à la planification (§④, M4) — exactement ce que
`origin/greffe-planstille` a déjà **greffé** (143de844a) sur la tête posée.

**Conclusion pour l'arbitrage, sans décider à la place de POSE :** la greffe
sélective est le bon geste et elle est **déjà faite** sur `greffe-planstille` ; une
pose directe de `hotfix-plan-senden-ux` serait une régression mesurable de ① et ④.

---

## RÉCAPITULATIF DES ÉCARTS, PAR DESTINATION

| écart | mesure | état | où il est fermé |
|---|---|---|---|
| La semaine s'ouvre le **dimanche** (porte + `heute` en UTC) | M1 2/2 · M2 3/3 · M3 ① | **DÉFAUT RÉEL EN PROD** | `origin/kw44-releve` **bee692b87** — train 11 |
| La ligne « Plan senden » **tait** les eingeplante sans fiche (et disparaît quand aucun n'a de fiche) | M8 3 rouges | **DÉFAUT RÉEL EN PROD** | `origin/kw44-releve` **bee692b87** — train 11 |
| Le MA ne **navigue pas** dans une semaine future non envoyée ; la retenue de Bestätigung est un effet de bord, pas une porte | M3 ② · M7 2 rouges | **DÉFAUT RÉEL EN PROD** | `origin/greffe-planstille` **60e28611c** — train 11 |
| La planification **sonne au geste** (6 gestes, digue 1/3) | M4 | écart d'ordre (hotfix 24.10) | `origin/greffe-planstille` **143de844a** (`planStille.js`) — train 11 |
| Le **miroir serveur** de la Weg-Toleranz n'est pas posé | M5 ④ (contenu OK) | **à confirmer par POSE** — aucun SQL joué ici | pose de `20261024150000_kraftstoff_weg_toleranz_rpc.sql` |
| La fiche FAKT `wegToleranzSpeichern` manque au registre de la tête posée | lecture de `kontrollen.mjs` | écart de registre | `origin/greffe-planstille:1769` **4bf540723** |

---

## REJOUER CE RENDU

```
node scripts/verif-2410/m1-plan-senden-berlin.mjs      # EXIT=1 attendu (2 rouges)
node scripts/verif-2410/m2-monday-reel.mjs             # EXIT=1 attendu (3/3)
node scripts/verif-2410/m3-welt-fuer-ma.mjs            # EXIT=1 attendu (2 rouges)
node scripts/verif-2410/m4-stille-der-planung.mjs      # EXIT=1 attendu
node scripts/verif-2410/m5-kraftstoff-abgeleitet.mjs   # EXIT=0 attendu (34 OK)
node scripts/verif-2410/m6-unterkunft-flux.mjs         # EXIT=0 attendu (34 OK)
node scripts/verif-2410/m7-bestaetigung-chaine.mjs     # EXIT=1 attendu (2 rouges)
node scripts/verif-2410/m8-plan-senden-ligne.mjs       # EXIT=1 attendu (3 rouges)

npx vitest run src/modules/kraftstoff src/modules/unterkunft \
               src/modules/bestaetigung src/modules/einsatzsteuerung   # EXIT=0, 3595 clauses
npx eslint scripts/verif-2410                                          # EXIT=0
```

Les quatre codes de sortie à **1** sont le verdict : ce sont des bancs de **mesure**,
rouges parce que la tête posée est rouge sur ces points. Ils ne sont pas des bancs
de la maison et ne sont pas destinés à la suite — ils vivent sur cette branche.
