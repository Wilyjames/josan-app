# RAPPORT L16 — l'ancienne `main` confrontee a `v2-socle`

**Lot en LECTURE SEULE.** Aucun fichier de `src/` n'a ete modifie hors de
`src/__tests__/bugs947/l16/`. Ce rapport est le seul rendu.

- **Base** : `origin/bugs947/base` = `76b259d1c` (+ ce dossier), branche `bugs947/l16-ancienne-main`.
- **Compare** : partie A du rapport d'audit — 59 defauts (numerotes 1 a 56 ;
  la numerotation en regroupe quelques-uns) + ~25 constats transversaux +
  29 lignes de l'annexe A.2 — tous trouves sur `main` au commit `0b556f1`,
  gelee au 15.07.2026.
- **Texte d'origine** lu par `git show 0b556f1:src/App.jsx` (4 790 lignes),
  `git show 0b556f1:src/AuthGate.jsx`, `:src/i18n.js`,
  `:supabase/functions/admin-accounts/index.ts`, `:public/sw.js`.
- **Methode** : aucun verdict par numero de ligne. Chaque defaut a ete
  retrouve par ce qu'il EST — nom de fonction, texte du libelle, cle de
  stockage, forme de l'expression — puis tranche en lisant ce que le code
  d'aujourd'hui FAIT.

## Les quatre comptes

| Verdict | Defauts 1–56 | Constats transversaux | Annexe A.2 | **Total** |
|---|---|---|---|---|
| **DISPARU** | 1 | 0 | 0 | **1** |
| **CORRIGE** | 25 | 21 | 10 | **56** |
| **VIVANT** | 30 | 16 | 19 | **65** |
| **INTROUVABLE** | 0 | 0 | 0 | **0** |
| total | 56 | 37 | 29 | **122** |

**Aucun INTROUVABLE** : les 122 lignes ont ete localisees dans `v2-socle`.

> **Ces quatre comptes sont ceux de `bugs947/base`**, l'arbre que l'audit
> confronte a l'ancienne `main`. Ils ne bougent pas : c'est l'etat de depart de
> la campagne. **Pour savoir ou en sont ces defauts MAINTENANT**, lire la
> section **E.11** : mesure du 16.10 sur la tete FONDUE des seize
> (`0f91709b6`), **34 de mes 36 gardes y sont rouges — c'est-a-dire
> reparees**, chacune verifiee en lisant le code qui a remplace la ligne
> accusee, et **UN SEUL defaut de l'ancienne `main` survit a la fusion** :
> `A#5-①`, la clef positionnelle `${wi}_${bi}` de `state:hinweise`. La
> section **E.6** garde la mesure d'etape (32 rouges sur l'arbre
> d'integration d'avant la fusion), parce qu'un chiffre sans sa date ne vaut
> rien.

## Ce que la refonte a change, et ce que ca implique

`main` portait un `src/App.jsx` de 4 790 lignes. Dans `v2-socle` ce fichier
s'appelle **`src/legacy/App.jsx` et fait 22 050 lignes** : il est toujours
l'arbre vivant de l'application (`src/main.jsx:100` et
`src/AuthGate.jsx:67` l'importent en `faul(() => import("./legacy/App.jsx"))`,
rendu par le catch-all de `src/router.jsx`). La refonte a SORTI des regles
pures vers `src/lib/**` et `src/modules/**` — et c'est la que la plupart des
reparations ont eu lieu — mais elle n'a **retire presque aucun composant** de
l'ancien fichier. D'ou le resultat : **38 des 65 VIVANT sont dans
`src/legacy/App.jsx`**, donc pour le lot **L01**.

Les trois familles sorties et reparees, pour que la coordination ne les
cherche pas deux fois :

- **les dates** (`src/lib/dates.js`) : `tagStart`/`tagEnde`/`zuDatum` parsent
  un `AAAA-MM-JJ` en jour LOCAL, `berlinTag` nomme `Europe/Berlin`
  explicitement via `Intl.DateTimeFormat`. Cela regle 7, 12, 19, 20, 52.
  **Mais `revDate` (dates.js:59) fait toujours `new Date(x)`** — minuit UTC —
  et c'est de la que vient le defaut 44, encore vivant.
- **la paie** (`src/lib/lohn.js`, `src/modules/lohn/**`) : l'heure qui paie et
  l'heure affichee viennent desormais du meme endroit (`L.netMin`). Cela regle
  48, 49 et la plus grosse part de X10.
- **la synchronisation** (`src/lib/storage.js`, `src/lib/echtzeitAbgleich.js`) :
  ecritures versionnees (collision refusee et NOMMEE) + relecture de **toutes**
  les cles, plus seulement huit. Cela regle X1, X2, X3 et la carte des donnees.

### Deux reserves qui valent pour toute la lecture

1. **Fuseau.** Le conteneur tourne en `TZ=UTC`, le depot vise un navigateur a
   Berlin. Les 38 tests de ce lot passent **a l'identique sous
   `TZ=Europe/Berlin` et sous `TZ=UTC`** : aucun verdict ci-dessous ne depend
   de l'horloge de la machine. La ou une reparation s'appuie sur le calendrier
   LOCAL de la machine au lieu de nommer `Europe/Berlin` (12, 20), la colonne
   preuve le dit.
2. **Les bancs rouges d'avant** (23 problemes de lint, au moins un banc rouge
   sur la base) n'ont servi d'indice nulle part : chaque verdict vient du
   texte du code, cite.

## Preuves executables

`src/__tests__/bugs947/l16/l16-vivants.test.js` — **39 tests, tous verts**
sur la base, dans les deux fuseaux :

```
TZ=Europe/Berlin npx vitest run src/__tests__/bugs947/l16 --maxWorkers=1
```

Trente-six prouvent qu'un defaut est VIVANT (ils **rougiront** quand son lot
le reparera : c'est voulu, c'est leur role de garde). Trois sont des temoins
qui doivent rester **verts** : deux pour une reparation deja faite (1 et
A.2/LL238-240, `netMinutes`), un pour un contrat voulu et mesure (`A#44`, le
jour nu comme instant stable — voir E.4 et E.5).

**Un defaut = un test, sans exception.** Quatorze tests FONT TOURNER le code
de la maison et constatent le resultat — faux pour treize d'entre eux, voulu
pour `A#44` ; vingt-trois citent la ligne, la liste ou la clef accusee la ou
rien ne se monte ici — quinze dans un composant React de `legacy/App.jsx`
(22 050 lignes, ni DOM ni Supabase), six dans la fonction Deno
`admin-accounts`, une dans `AuthGate.jsx#signOut`, une sur les listes de
`lib/baustelleCascade.js`. Aucun test ne couvre deux defauts : quinze
lots travaillent en parallele, et un test partage aurait rougi au premier
correctif en masquant l'etat des autres. Les 36 gardes epinglent **34 des 65
VIVANT** : deux tests pour la ligne A.2/L536-540, qui porte deux defauts
independants, et trois pour le defaut 5, qui a trois visages dont deux chez
deux lots differents (section E.4).

---

# A. Les 59 defauts (passes 1 a 3)

## HIGH

| # | Titre | Verdict | Preuve | Fichier d'aujourd'hui → lot |
|---|---|---|---|---|
| 1 | Reimport Excel perd des donnees | **CORRIGE** | `loadFile` ne reconstruit plus la fiche : `legacy/App.jsx:2813` appelle `stammdatenZusammenfuehren` (`lib/excel.js:159-180`), qui fait `{...o, ...ohneLeere(m), pin:o.pin\|\|m.pin}` et part de `{...alt}` — email, `setupOk`, `vertrag`, `pausenregel`, `istToleranz`, `urlaubTage` survivent. Test `A#1` vert | — |
| 2 | Admin desactive reste admin | **VIVANT** | `admin-accounts/index.ts:48` : `.select("role,drole,droles")` — `aktiv` n'est ni lu ni exige ; aucun `prof?.aktiv !== false` dans le fichier. Test `A#2/...` | `supabase/functions/admin-accounts/index.ts` (`isAdmin`) → **L15** |
| 3 | Mode demo change le vrai mot de passe | **VIVANT** | `legacy/App.jsx:6241` : `<PasswordModal onClose={...} toast={props.toast}/>` — toujours sans `demo`, dans `Dispo` (l.4008) ou `props.demoOn` est disponible (il est passe l.6158 a `KontoView`). `PasswordModal` (l.3624-3631) appelle `supabase.auth.updateUser` des que `demo` est faux. Le second site (l.18056) passe bien `demo={demoOn}` | `legacy/App.jsx:6241` (`Dispo`) → **L01** |
| 4 | « → offen » envoie « abgelehnt » | **CORRIGE** | `legacy/App.jsx:13368` : le toast distingue six statuts, et le message au MA passe par `antragStatusMeldung(status)` (l.13399-13404, note « n°219 : le message ecrasait cinq etats en deux libelles ») | — |
| 5 | Notes (Hinweise) qui passent sur un autre chantier | **VIVANT** | La cle est toujours positionnelle : `${wi}_${bi}` (`legacy/App.jsx:9917` en ecriture, `l.20843`, `lib/woche.js:1250`, `lib/planNachricht.js:159` en lecture). La SUPPRESSION reindexe (`remapHinweise`, `lib/baustelleCascade.js:217-227`, appele l.870) et `closeDetail` ne splice plus (l.8099) ; la **DUPLICATION ne reindexe pas** : `state:hinweise` est absent de `DUPLIKATION_PIPE_SPEICHER` + `DUPLIKATION_SCHICHT_SPEICHER` (`baustelleCascade.js:299`, `schichtSpeicher.js:13`), les seules listes que `dupB` rejoue (l.8578-8602). Tests `A#5-①` et `A#5-②` | `legacy/App.jsx:8472` (`dupB`) → **L01** ; la liste a completer : `lib/baustelleCascade.js` → **L04** |
| 6 | Numero de facture propage partout / jamais | **CORRIGE** | `propagateNr` (`legacy/App.jsx:17067`) delegue a `kaestenFuerZeitraum(data, G.valid, {anr, von, bis, titel})` (`lib/geld.js:158-173`), qui filtre `e.baustelle!==tit` ; la Baustelle EST transmise (`r.title`, l.16914 et l.17398) et la condition d'entree n'est plus `(nr.anr\|\|nr.von)` mais `clean(m.nr)` seul | — |
| 7 | Bornes de periode decalees en heure allemande | **CORRIGE** | `lib/geld.js:158` : `tagStart(von)` / `tagEnde(bis)` (`lib/dates.js:140-145`), dont `zuDatum` parse `AAAA-MM-JJ` en **jour local** (« jour LOCAL, pas UTC », dates.js). Le commentaire geld.js:139-152 nomme exactement cette troisieme ecriture restee nue | — |
| 8 | Conges comptes en jours calendaires | **CORRIGE** | `cntYear` n'existe plus (`grep -rn cntYear src/` → aucun resultat hors tests). Le bloc URLAUB (`legacy/App.jsx:21236-21300`) lit `vwMa.urlaubKonto` et le decompte est pose par `urlaubstage(von,bis)` (`modules/verwaltung/repository.js:2008`), qui compte des jours OUVRES. Le commentaire l.21244-21250 nomme le defaut comme reparé | — |
| 9 | Formation / conge sans solde deduits des conges payes | **VIVANT (deplace)** | Le filtre accuse a disparu avec `cntYear`, mais `art` reste ignore **a la source** : `legacy/App.jsx:13389` declenche sur `a.typ==="urlaub" && status==="genehmigt"` sans regarder `a.art`, et `urlaubVerbuchen({maId, antragId, von, bis, akteur})` (`modules/verwaltung/repository.js:2006`) n'a pas de parametre `art` du tout. Or le formulaire offre toujours `["Urlaub","Unbezahlt frei","Fortbildung","Sonstiges"]` (l.21983) et transporte `art` (l.21930). Une Fortbildung decompte donc encore des conges payes | `legacy/App.jsx:13100`+`:13389` (`urlaubGenehmigtWirkung`, `setStatus`) → **L01** ; `modules/verwaltung/repository.js:2006` → **L12** |
| 10 | Compte employe bloque sur « Ladt … » | **CORRIGE** | Trois ecrans de sortie la ou il n'y en avait aucun : `maStartZiel` (`lib/profil-laden.js`) separe `warten` / `keine_akte` / `rolle_unbekannt`, et `legacy/App.jsx:3142-3155` rend « Kein Mitarbeiter-Datensatz » avec l'adresse du compte et un bouton **Abmelden** ; l'ecran « Noch keine Daten » (l.3100-3118) en a un aussi | — |
| 11 | « Wochen-Abschluss » ne passe jamais au vert | **CORRIGE** | Le Cockpit ne compte plus `withE` + `conf` : `legacy/App.jsx:6293-6294` lit `wochenBilanz(week, bestC.statusMap)` (`modules/bestaetigung/logic.js:335`), qui ecarte `if (!e.wirk.zaehlt && !e.unbestaetigt) continue` — un Storniert ne compte plus | — |
| 12 | HEUTE affiche pour le service de demain | **CORRIGE** | `legacy/App.jsx:20786` : `tageBis(next.start, now)` (`lib/dates.js`), qui ramene les deux instants a minuit avant de soustraire. *Reserve : minuit LOCAL de la machine, pas `berlinTag` — juste dans un navigateur a Berlin, decale sur un hote en UTC* | — |
| 13 | Badge Antrage de l'einsatzleiter faux | **CORRIGE** | Le badge (`seesAntrag`, l.4339-4343) et la liste (`sees`, l.13265-13268) portent desormais **le meme predicat au mot pres** : `tausch` et `vorschuss` exclus pour tous, puis `urlaub\|krank` si `einsatzleiter` | — |
| 28 | « Plan an alle senden » ne coche jamais « Plan gesendet » | **CORRIGE** | `legacy/App.jsx:12787` : `const ws={...waState}; add.forEach(a=>{ws[wKey(week.tag,a.name)]=now;}); setWaState(ws);` — commentaire du 07.10.2026 qui nomme le defaut | — |
| 29 | Controle ArbZG : repos < 11 h non detecte | **VIVANT** | `lib/planungsAssistent.js:68-73` : la boucle compare encore des paires CONSECUTIVES (`seg[i].s - seg[i-1].en`), sans `maxEn` courant. Test `A#29` : 06-22, 08-10 puis 23:00 le meme jour → `>10h` est vu, **`<11h Ruhe` ne l'est pas**, alors que le repos reel est d'une heure | `lib/planungsAssistent.js:37` (`arbzgMap`) → **L03** |
| 30 | Tri « equitable » faux sur les semaines a cheval | **VIVANT** | `legacy/App.jsx:7763-7766` : `monthH` ne retient que les Einsatze dont le jour tombe dans `monthKey(revDate(week.monday))` — le mois du **lundi** — et cette unique carte est lue pour tous les jours de la semaine (l.10351) et passee a l'assistant (`monatsMinuten:monthH`, l.7856 → `lib/planungsAssistent.js:284`). Le correctif demande (`monthH` par mois du jour planifie) n'est pas fait | `legacy/App.jsx:7763` (`PlanEdit`) → **L01** |
| 31 | Les services annules sont affiches « Offen » | **CORRIGE** | `WM_LABEL` n'existe plus (`grep -rn WM_LABEL src/` → aucun resultat). Le libelle vient du statut REEL : `statusLabel` → `STATUS_LABEL` (`lib/woche.js:218-226`), ou `"Storniert":"Storniert"` ; lu l.6721 | — |
| 32 | Le graphique des heures compte les services annules | **CORRIGE** | `legacy/App.jsx:21200` : `proWoche` passe par `computeWeek(w).perMA[...]`, et `computeWeek` filtre `E0.filter(e=>e.wirk.zaehlt)` (`lib/woche.js`, l.17 de la fonction) | — |
| 33 | Le rapport hebdomadaire compare des chiffres mensuels | **VIVANT** | `legacy/App.jsx:17169` : le titre est `MONATSBERICHT ${monthLabel(selM)}` quel que soit `mode` ; `cur=proMonat[selM]` (l.17163), `prev=proMonat[mks[i-1]]` (l.17164) et `vorjahr` sont des MOIS, alors que `sum`, `gewinn` et `label` suivent la periode choisie (`label=mode==="monat"?...:"Woche "+selW`, l.17110). Rien dans le `useMemo` ne lit `mode`. L'en-tete de section (l.17489) dit aussi MONATSBERICHT | `legacy/App.jsx:17162` (`FinanzenView`/`bericht`) → **L01** |
| 34 | « Vorwoche » = semaine precedente de la LISTE | **VIVANT** | `legacy/App.jsx:15116` : `const prev=i>0?fuelwk[data.weeks[i-1].tag]:null;` — inchangé mot pour mot depuis `0b556f1` (`:src/App.jsx` l.2684). Aucune recherche du lundi situe 7 jours avant | `legacy/App.jsx:15112` (`wkBericht`) → **L01** |
| 35 | Historique LN mal trie | **VIVANT** | `legacy/App.jsx:14651` : `verlauf.sort((a,b)=>b.tag.localeCompare(a.tag))` — tri TEXTUEL de tags « JJ.MM-JJ.MM.AA » ; identique a `0b556f1` l.2556. `23.02-01.03.26` passe donc avant `02.03-08.03.26` | `legacy/App.jsx:14648` (`LNView`, segment verlauf) → **L01** |
| 36 | Radar materiel : alerte trop tot | **CORRIGE** | Le radar RENDU (`legacy/App.jsx:15420`) est `offeneRueckgaben(...).filter(r=>r.ueberfaellig)` (`modules/material/logic.js:1858`), dont `zuLangeDraussen` compte depuis `seit` = l'horodatage REEL du mouvement (`seitFuerMenge(ausg, menge)`), pas depuis le lundi, et dont la seconde porte est `baustelleEnde(weeks, baustelle)`. *Residu assume et documente : `planDraussenVorwochen` (logic.js:501) compte encore sur `v.monday` pour la tuile GF — le commentaire l.485-500 explique que les deux populations divergent par nature* | — |
| 47 | Le fichier « app » exporte pour les employes contient les salaires et les PIN | **VIVANT** | `legacy/App.jsx:811-812` : `stammdaten:{...data.stammdaten, dispoPin:"x"+…, rollen:{...ROLLEN_DEF}}` — seul `dispoPin` est masque. `loehne`, et pour chaque fiche `pin`, `tel`, `notfallName`, `notfallTel`, `email` partent dans `window.__SEED__`. Le bouton est offert a tout `istAdmin(drole)` (l.18885) et le fichier est « fur Mitarbeiter » | `legacy/App.jsx:809` (`exportSeedApp`) → **L01** |
| 48 | Export DATEV : heures ≠ montant | **CORRIGE** | La colonne heures et le montant viennent du MEME moteur : `legacy/App.jsx:16362` appelle `lohnMonatEinheitlich` → `berechneLohnMonat` (`modules/lohn/logic.js:270`), qui accumule `A.netMin += L.netMin` (l.333) ou `L.netMin = base.net` de `lohnVoll` — les heures REELLES (`modules/lohn/logic.js:231`) | — |
| 49 | Fiche de paie PDF : meme incoherence | **CORRIGE** | `printLohnabrechnung` (`legacy/App.jsx:16062`) : `neth+=L.net` et la cellule `hF(L.net)` — le commentaire interne cite la mesure « le salarie lisait Netto-Stunden 7,50 h au-dessus de 88,00 € » comme reparee | — |
| 50 | Statut Excel en minuscules : un service annule est paye | **VIVANT** | `lib/lohn.js:66` : `statusWirkung(st){st=clean(st); if(st==="Storniert")...}` — comparaison de casse exacte, et `clean` (`lib/format.js:20`) ne touche pas a la casse. L'import n'y remedie pas : `lib/excel.js:116` ne normalise que la variante « Ausfallschicht nicht bezahlt ». Test `A#50` : `statusWirkung("storniert")` rend `{zaehlt:true, lohn:true, fuel:true}` | `lib/lohn.js:66` (`statusWirkung`) → **L03** |
| 51 | Facture payee importee avec un encaisse de 0 | **VIVANT** | `lib/excel.js` (`parseRegister`) : `const eingNetto = brutto>0 ? Math.round(eingB*netto/brutto*100)/100 : (status.startsWith("bez")?netto:0);` — identique a `0b556f1` l.542. Avec `brutto>0`, un « eingegangenes brutto » vide donne 0 meme sur un statut `bezahlt` ; le repli sur le statut n'est pas applique dans cette branche | `lib/excel.js` (`parseRegister`) → **L04** |
| 52 | Le lundi exclu de la repartition du chiffre d'affaires | **CORRIGE** | `lib/geld.js:243-244` (boucle `F.rechnungen`, les lignes exactes du defaut) : `const zv=tagStart(r.von), zb=tagEnde(r.bis);` puis `e.date<zv` / `e.date>zb`. Le commentaire l.234-242 reproduit la mesure du 11.08 (« trois factures payees, 1800 EUR, zero Erloes ») | — |
| 53 | Le bandeau Geld compte la facture entiere dans chaque semaine | **VIVANT** | `legacy/App.jsx:11108` : `const rech=(normFin(fin).rechnungen||[]).filter(r=>r.anr&&anrs.has(clean(r.anr))).reduce((s,r)=>s+(+r.betrag||0),0);` — inchangé depuis `0b556f1` l.1811. Aucun prorata aux heures : une facture de 10 000 € sur une A-Nr presente en KW10 et KW11 est comptee entiere dans les deux | `legacy/App.jsx:11088-11118` (bandeau « Kosten » de `Dispo`) → **L01** |
| 54 | Stundenkonto beaucoup trop negatif | **VIVANT** | `legacy/App.jsx:21301` : `const soll=data.weeks.length*ziel*60; const saldo=qNet-soll;` — identique a `0b556f1` l.4393. Ni absences approuvees, ni maladie, ni date d'entree. Le bloc URLAUB juste au-dessus a ete refait (defaut 8) ; cette ligne-la, non | `legacy/App.jsx:21236` (`MaGeld`, section URLAUB & STUNDENKONTO) → **L01** |

## MEDIUM

| # | Titre | Verdict | Preuve | Fichier d'aujourd'hui → lot |
|---|---|---|---|---|
| 14 | Crash React — hooks apres un return (`LNView`) | **CORRIGE** | `legacy/App.jsx:14229-14230` : les deux `useState` sont **avant** le `return` anticipe de l.14242 (`if(!week&&seg==="woche")return <Empty>…`). Balayage de la fonction entiere (l.14228-14704) : aucun autre hook | — |
| 15 | Crash React — hooks apres un return (`MaProfil`) | **CORRIGE** | `legacy/App.jsx:21534-21566` : tous les hooks precedent `if(!me)return` (l.21567). Le commentaire l.21545 le dit : « CES DEUX HOOKS ETAIENT SOUS LE `if(!me)` » | — |
| 16 | Heure Ist 00:00 refusee | **VIVANT** | `legacy/App.jsx:20534` : `if(!parseHM(von)||!parseHM(bis))return toast(…)` ; `parseHM` (`lib/format.js`) rend `0` pour « 00:00 », donc `!0` est vrai. Test `A#16` : la garde actuelle refuse `("00:00","08:00")`, celle que le rapport demande (`==null`) l'accepte | `legacy/App.jsx:20533` (`MaPlan.saveIst`) → **L01** |
| 17 | Heure Ist saisie remplacee par une valeur perimee | **VIVANT** | `legacy/App.jsx:21053-21060` : `let v/b2` sont locaux au rendu, les deux `<input>` sont **non controles** (`defaultValue={v} onChange={ev=>{v=ev.target.value;}}`), et le bouton lit ces fermetures. Tout re-rendu avant « speichern » (relecture temps reel, filet 15 s / 120 s) remonte l'ancienne heure. Structure identique a `0b556f1` l.4284-4288. Test `A#17` (texte cite) | `legacy/App.jsx:21053` (`MaPlan`) → **L01** |
| 18 | Majoration du dimanche appliquee au lundi (heure d'hiver) | **CORRIGE** | `lib/lohn.js:556-557` (`zuschlaegeFuer`) : `const d = base ? new Date(base.getFullYear(), base.getMonth(), base.getDate()+off) : null;` — plus de `+off*86400000`. Le commentaire cite la nuit du dim 25.10.2026 | — |
| 19 | Mauvaise semaine ouverte (heure d'ete) | **CORRIGE** | `lib/woche.js:1003-1005` : `weekIndexForDate` compare des **jours calendaires de Berlin** (`berlinTag(date)` vs `berlinTag(monday)`..`berlinTagPlus(montag,6)`), et `berlinTag` nomme `Europe/Berlin` explicitement (`lib/dates.js:197`, `Intl.DateTimeFormat` + `timeZone: BERLIN_TZ`) — donc independant de l'horloge de la machine | — |
| 20 | Grille de disponibilites : jour en double (heure d'hiver) | **CORRIGE** | `legacy/App.jsx:21799` : `const t0=today0(); const d=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+i);` — plus de `+i*86400000`. Le commentaire l.21793-21798 reproduit la mesure du 25.10.2026. *Reserve : calendrier LOCAL de la machine, pas `berlinTag`* | — |
| 21 | Course au changement de semaine dans le calcul des km | **VIVANT** | `legacy/App.jsx:12345-12357` : `calc` sort sur `if(busy.current)` sans compteur de generation, et l'effet de changement de semaine (`useEffect(…,[week.tag])`) vide `akm` puis rappelle `calc(false)` — qui repart immediatement. La boucle en vol continue et ecrit `setAkm(a=>({...a,[k]:km}))` sous les MEMES cles `i_nom` : les km de l'ancienne semaine atterrissent dans la nouvelle. Test `A#21` (texte cite) | `legacy/App.jsx:12320` (`FuelSec`) → **L01** |
| 22 | Liste des comptes limitee a 200 | **VIVANT** | `admin-accounts/index.ts:127` : `listUsers({ page: 1, perPage: 200 })` — aucune pagination ; au-dela, `confirmed:false`. (Meme limite l.253 dans `reinvite`.) Test `A#2/...` | `supabase/functions/admin-accounts/index.ts` (action `list`) → **L15** |
| 23 | Suppression de compte toujours « ok » | **VIVANT** | `admin-accounts/index.ts:341-344` : `await admin.from("profiles").delete()…` puis `await admin.auth.admin.deleteUser(userId); return json({ ok: true });` — aucun `error` teste. Test `A#2/...` | idem (action `delete`) → **L15** |
| 24 | `setRole` promeut un Mitarbeiter en Disposition | **VIVANT** | `admin-accounts/index.ts:283` : `.update({ role: "disposition", drole, droles: [drole] })` — le role ACTUEL n'est jamais lu ; la seule garde ajoutee est `userId === u.user.id`. Un `userId` de compte `mitarbeiter` devient donc Disposition, `master` compris. Test `A#2/...` | idem (action `setRole`) → **L15** |
| 37 | Profil de l'utilisateur precedent pendant un changement de session | **VIVANT** | `AuthGate.jsx:516-610` : l'effet de chargement du profil commence par `if (!session) return;` — **aucun** `setProfile(undefined)` avant le fetch (il n'y en a que sur les chemins d'erreur, l.575 et l.607), et `zustandBeiNeuerSitzung` (`lib/profil-laden.js:113`) **conserve** l'etat `ok`. Entre deux sessions, l'app tourne donc un instant avec le profil precedent. *Nuance a porter au correctif : ce maintien est desormais un CHOIX documente (l.415-419) parce que le renouvellement de jeton passe par le meme evenement — le remede doit distinguer « meme `user.id` » de « autre `user.id` », pas simplement remettre `undefined`* | `src/AuthGate.jsx:516` → **L02** |
| 38 | Le service worker met en cache les reponses d'erreur | **CORRIGE** | `public/sw.js:290-294` : `const abgelehnt = !res.ok || res.status === 206;` et `if (!abgelehnt) { … c.put(req, copy) … }`. Dans `0b556f1` le `put` etait inconditionnel | — |
| 39 | Un admin peut se desactiver ou se supprimer lui-meme | **VIVANT** | `admin-accounts/index.ts` : `setRole` (l.281) et `setDroles` (l.300) ont la garde `userId === u.user.id` ; `setActive` (l.332-336) et `delete` (l.339-345) **ne l'ont pas**. Test `A#2/...` compare les trois tranches | idem (`setActive`, `delete`) → **L15** |
| 40 | Demande avec `bis < von` acceptee | **VIVANT** | `legacy/App.jsx:21907` : la seule validation est `abwesenheitDatumFehler({typ,von,bis})` (`modules/abwesenheit/logic.js:651`), qui ne verifie que le FORMAT (`istTagesDatum`) champ par champ — jamais l'ordre. Aucun `min={von}` sur le champ Bis (l.21985) ; `grep` d'un garde `bis<von` sur `modules/abwesenheit`, `modules/antraege` et `legacy/App.jsx` : rien | `legacy/App.jsx:21895` (`AntragModal.ok`) → **L01** |
| 41 | Champs Verbrauch / Preis impossibles a vider | **VIVANT** | Quatre sites, inchanges : `legacy/App.jsx:12377` et `:18895` (`verbrauch:+e.target.value||8`), `:12381` et `:18899` (`preis:+e.target.value||2`). Test `A#41` compte deux occurrences de chaque | `legacy/App.jsx` (`FuelSec`, `Stammdaten`) → **L01** |
| 42 | Libelle de periode « Dez–Jan 2026 » | **VIVANT** | `lib/dates.js` (`quartalLabel`) : la branche « deux mois » rend `` `${ml(f[0],f[1])}–${ml(l[0],l[1])} ${l[1]}` `` — **seule l'annee de FIN** est posee. Test `A#42` : une periode 21.12.2026 → 10.01.2027 rend un libelle qui contient `2027` et **pas** `2026` | `lib/dates.js` (`quartalLabel`) → **L04** |
| 43 | Retour de `addWeek` peu fiable | **VIVANT** | `legacy/App.jsx:2619-2627` : `let created=false;` … `setData(d=>{ … created=true; … });` … `return created?"ok":"existiert";` — l'affectation est toujours **dans l'updater React**, qui ne tourne pas au moment du `return`. L'appelant (l.7757) affiche alors « Woche existiert schon » a tort. Test `A#43` (texte cite) | `legacy/App.jsx:2614` (`addWeek`) → **L01** |
| 44 | Dates decalees d'un jour a l'ouest de l'UTC | **VIVANT, mais pas la ou je l'avais adresse** — voir E.4 | `lib/dates.js:164` : `revDate` fait toujours `new Date(x)` — minuit UTC pour un `AAAA-MM-JJ`. Memes sites : `buildAbsences` (`lib/woche.js:1142`), anniversaires (`legacy/App.jsx:6350-6353`), `addWeek` (`:2614`), `excelDate`. **Mais `revDate` ne peut pas changer sans une decision de la maison**, et ce n'est pas mon avis : L04 a pose **ma** forme (minuit a Berlin par `berlinInstant`), l'a mesuree et l'a retiree. Elle rend bien un instant stable sous trois fuseaux, et elle satisfait `wortlaut-541-k14…` ⑥ ; mais `wortlaut-541-k12…` ⑧ epingle **la valeur litterale** `2026-10-12T00:00:00.000Z` et la refuse, sous Berlin comme ailleurs — un marqueur pose expres « pour que le prochain qui voudra reparer `revDate` trouve le refus ecrit » (E.7 ③). Le refus est ecrit au-dessus de `revDate`. Le defaut vit donc **aux sites d'appel** qui font parler cet instant comme un jour de calendrier, et le remede est celui que L04 prescrit : `berlinTag` / `berlinTageDiff`. Mon test `A#44` n'accuse donc plus rien : c'est le **temoin du contrat de l'etalon**, et il doit rester vert | **sites d'appel** : la moitie `lib/` **est faite** (L04, mesure du 16.10 : `heuteIso`, `heuteMonat`, `isoWeek`, `dokument/leser.js`, `dokument/suche.js` nomment Europe/Berlin) ; ce qui reste des 104 appels est dans `legacy/App.jsx:2614`/`:6350`/`:7766` → **L01**, plus la decision de la maison sur `lib/dates.js:164`, que la fenetre a tranchee le 16.10 : **ne pas toucher** |
| 55 | Fenetre Krankmeldung bloquee sur « Wird gesendet … » | **CORRIGE** | `legacy/App.jsx:21945` : `await onSubmit(...)` puis, sur la ligne suivante, `sendetRef.current=false; setBusy(false);` — avec le commentaire « un verrou qui ne se rouvre jamais est une seconde panne ». *Residu, hors du defaut nomme : il n'y a pas de `try/finally`, donc un `onSubmit` qui REJETTE laisse encore `busy` a vrai* | — |
| 56 | Corrections de km manuelles attachees a la mauvaise ligne | **VIVANT** | `legacy/App.jsx:12349` et `:12360` et `:12385` : la cle est toujours `i+"_"+e.name` — **index positionnel** + nom. Apres l'ajout ou la suppression d'un service, la correction passe sur un autre service du meme employe ou disparait. Le correctif demande (`tag_block_nom`) n'est pas fait | `legacy/App.jsx:12320` (`FuelSec`) → **L01** |

## LOW

| # | Titre | Verdict | Preuve | Fichier d'aujourd'hui → lot |
|---|---|---|---|---|
| 25 | Toast « Nr. auf n Kasten ubertragen » au compte faux | **CORRIGE** | `legacy/App.jsx:17067-17074` : `const ziele=kaestenFuerZeitraum(...)` est calcule **avant** `updateWeek`, et la fonction rend `ziele.length`. Le commentaire l.17062-17064 : « les cibles sont choisies AVANT la mutation … compter depuis l'interieur d'un updater React, c'est lire un etat qui n'est pas encore le sien » | — |
| 26 | ~290 cles absentes en tr/pl/ro | **CORRIGE** | `src/i18n.auto.js` porte **13 105 cles pour chacune des cinq langues** (fr, en, tr, pl, ro — compte identique, verifie par import). Non traduites (valeur = cle) : fr 115, en 168, tr 71, pl 100, ro 129. Il n'y a plus de langue amputee | — |
| 27 | « Tausch » non traduit en fr/en | **DISPARU** | Le libelle accuse n'existe plus a l'ecran : `grep -rn '"Tausch"' src/` ne rend que des commentaires, une chaine d'erreur de garde (l.5131) et un `detail` STOCKE (`` `Tausch: ${von}` ``, l.21939) — aucun libelle. Les libelles Tausch rendus sont `"Schicht-Tausch"` (→ « Échange de service » / « Shift swap ») et `"Tausch-Wunsch (mit wem / warum)"` (→ traduit fr/en), les deux presents au dictionnaire | — |
| 45 | Bouton Reset reactive pendant la reinitialisation | **VIVANT** | `legacy/App.jsx:19306` : `disabled={busyK===m.email} onClick={()=>resetPw(a)}` — le bouton compare l'e-mail du **Mitarbeiter** (`m`, Stammdaten) alors que `resetPw` pose `setBusyK(acc.email)` = celui du **compte** (`a`). Le bouton Loschen voisin (l.19307) utilise bien `a.email`. Test `A#45` cite les deux lignes cote a cote | `legacy/App.jsx:19306` (`Stammdaten`, colonne Konto) → **L01** |
| 46 | `tt` avec deux groupes de parentheses | **VIVANT** | `src/i18n.js:2838` : la regex est celle de `0b556f1` **au caractere pres** — `/^(.*?)(\s*[(（].+[)）])$/`, paresseuse. Seule la liste des separateurs a gagne `": "`. Test `A#46` : pour « Datei (optional) (2) », `m[1]` vaut `"Datei"` (et non `"Datei (optional)"`, qui EST au dictionnaire), d'ou un « fichier (optional) (2) » a moitie traduit. Le decoupage sur la DERNIERE parenthese n'existe pas | `src/i18n.js:2833` (`tt`) → **L02** |

---

# B. Les ~25 constats transversaux

## B.1 Matrice d'acces et couverture des ecrans

| Constat | Verdict | Preuve | Fichier → lot |
|---|---|---|---|
| T1 · `drole` nul ou inconnu ⇒ interface master complete | **CORRIGE** | `legacy/App.jsx:4062-4063` : `dispoSitzung(...)` → `menu = ansichtenVon(wirksam)` = `istProfil(drole) ? DISPO_ALLOW[drole] : []` (`lib/roles.js:570`). Repli sur **rien**, et plus d'index herite. Le commentaire l.4042-4056 remplace mot pour mot `DISPO_ALLOW[drole]||DISPO_ALLOW.master` | — |
| T2 · Controles seulement dans l'interface : PIN, salaires, finances charges chez chaque MA | **VIVANT** | La RLS ferme la porte ANONYME (`supabase/migrations/20260807000000_app_state_rls.sql`) et `app_state_lesbar` (migration `20261009150000`) ne protege par permission que `state:lohnsaetze`, `state:lohnkosten`, les cles de paie et `state:personalakte` — tout le reste tombe sur `else true`. `app:stammdaten` (tous les `pin`, `tel`, `notfall*`) et `state:finanzen` sont donc lisibles par **tout compte connecte**. La migration le dit elle-meme : « CE QU'ELLE NE PRETEND PAS FAIRE. Separer les roles PAR LIGNE » | `supabase/migrations/**`, `app_state_lesbar` → **L15** |
| T3 · Master et chefin strictement equivalents | **VIVANT (voulu)** | `lib/roles.js:42` et `DISPO_ALLOW` : aucune vue n'est reservee a `master` seul. **Non a corriger** : la passe 2 du rapport l'a deja range dans ses « Rejetees » — « master et chefin sont des admins egaux par conception ». Reporte ici pour que la decision reste ecrite | — (decision, pas defaut) |
| T4 · `statistiker` : decrit « Gewinn-Cockpit » sans acces cockpit ; clic QuartalView sans effet | **VIVANT (moitie)** | Le **clic agit** desormais : `STATS_BASE` (`lib/roles.js:197`) contient `"plan"`, donc `openWeek` → `setWi` + `go('plan')` (`legacy/App.jsx:5757`) aboutit → cette moitie est CORRIGE. La **description reste fausse** : `DROLE_DESC.statistiker` (`lib/roles.js:83`) promet « Gewinn-Cockpit » alors que `DISPO_ALLOW.statistiker` (l.298) ne contient ni `cockpit` ni `gfcockpit` | `lib/roles.js:83` → **L04** |
| T5 · Stammdaten → ZUGRIFF annoncee 3× mais inexistante ; PIN master fige a 2026 | **VIVANT** | Aucune section ZUGRIFF dans `Stammdaten` (balayage des `<Sec>` de `legacy/App.jsx:18192-19470` : DEMO-MODUS, EXCEL, PARAMETER, … DISPOSITION-ZUGÄNGE qui **renvoie ailleurs**, NACHWEISE, PSA — pas de ZUGRIFF). `grep -rn dispoPin src/` : aucun champ de saisie, seulement des defauts `"2026"` (`lib/excel.js`, `lib/demoData.js`) et la lecture `String(sd?.dispoPin||"2026")` (l.3289). Les trois renvois au neant subsistent : l.3292, l.3413 (« Master-Standard: 2026 », **affiche sur l'ecran de login**), l.15220. Les PIN de role (`sd.rollen`) n'ont aucun ecrivain, donc `if(!rl[role])return "Rolle deaktiviert"` est definitif en mode local | `legacy/App.jsx` (`Stammdaten`, `Login`) → **L01** |
| T6 · Compte MA sans correspondance : « Ladt … » indefiniment | **CORRIGE** | = defaut 10 | — |
| T7 · Vue precedente conservee apres un changement de role (demo) | **CORRIGE** | = X19 | — |
| T8 · `wi` hors limites : plus moyen de revenir a une semaine valide | **CORRIGE** | `WeekPicker` (`legacy/App.jsx:3427`) ne se masque que si `!data.weeks.length` ; avec un `wi` hors bornes les chevrons restent et `setWi(Math.max(0,wi-1))` ramene dans la liste. En amont, `wocheNeuVerankern` re-ancre `wi` **par tag** quand la liste bouge (l.1750, note S61), et `PlanEdit` rend un `Empty` avec « Woche anlegen » quand `data.weeks[wi]` est absent (l.7758) | — |
| T9 · L'ecran de connexion (AuthGate) n'est pas traduit | **CORRIGE** | `src/AuthGate.jsx:10` : `import { tt, LANGS, setActiveLang } from "./i18n.js"` ; les libelles passent par `tt()` (ex. l.968) et les messages d'erreur par `anmeldeFehlerText`, lui aussi dans `tt()` | — |
| T10 · Le rafraichissement ne relit que 8 cles | **CORRIGE** | `legacy/App.jsx:1676-1810` : `refresh` relit, par cle changee ou en entier, `app:stammdaten`, `state:lohnsaetze`, `state:antraege`, `state:hinweise`, `state:conf`/`conf2`, `state:wa`, `state:msgs`, `state:lohn`, `state:finanzen`, `state:fuelwk`, `state:lohnabschluss`, `state:abschluss`, `state:qualis`, `state:rechnreg`, `state:ln`, `state:ist`, `state:verf`, `state:brett`, `state:brettack`, `state:psaq`, `state:anwesen`, `app:ui`, …, plus `plan:week:<tag>` et `plan:index`. Le declencheur est generique (`echtzeitSammler`/`relesenAuftrag`, `lib/echtzeitAbgleich.js`) : toute cle ecrite ailleurs est relue | — |
| T11 · Cles fragiles (hinweise par index ; ist/anwesen/psaq/ln par position ; conf/wa/antraege/absences par nom) | **VIVANT** | Les trois familles existent encore : hinweise = defaut 5 / X5 ; position = X4 (les consequences nommees sont traitees, la cle non) ; nom = X11 | voir X5, X4, X11 |

## B.2 Les constats numerotes

| # | Constat | Verdict | Preuve | Fichier → lot |
|---|---|---|---|---|
| X1 | Mises a jour perdues entre utilisateurs | **CORRIGE** | Deux verrous la ou il n'y en avait aucun. ① **Ecriture versionnee** : `lib/storage.js:676` passe `versionen.get(key)` a `window.storage.set`, le serveur refuse si la version a bouge (`supabase/migrations/20260806000000_app_state_version_cas.sql`), `sSet` **jette** (`k.kollision=true`) et `spiegelSchreiben` (`legacy/App.jsx:1930-1956`) le DIT (« Ein anderes Gerat war schneller — deine Anderung wurde NICHT gespeichert ») puis relit la cle. ② **Relecture-puis-fusion** pour les deux cles les plus disputees : `mutiereStammdaten` (l.2457) et `mutiereAnwesen` (l.2158) relisent la verite fraiche dans une file serialisee (`sSeriell`) et rejouent la mutation dessus. Une saisie n'est donc plus perdue en silence | — |
| X2 | Semaines du plan et stammdaten jamais rafraichies | **CORRIGE** | `legacy/App.jsx:1702-1735` relit `plan:week:<tag>` et `plan:index` (avec garde anti-echo pendant la frappe), l.1770 relit `app:stammdaten` | — |
| X3 | `persistAll` reecrit `plan:index` depuis une liste perimee | **CORRIGE** | `legacy/App.jsx:2302` ecrit toujours `d.weeks.map(w=>w.tag)`, mais via `planungRepository.writeIndex` → `sSet("plan:index", tags)` (`data/repositories/planung.js:124`), donc **sous controle de version** : une semaine ajoutee par un autre dispatcher fait echouer l'ecriture, qui est ramassee dans `fehler` et nommee a l'ecran. Elle ne disparait plus pour tout le monde | — |
| X4 | Cles positionnelles ist/anwesen/psaq/ln | **CORRIGE** | Les trois causes nommees sont fermees. **Supprimer un Kasten** : la cascade reindexe (`remapEinsatzMap` et `remapPipeKey`, `lib/baustelleCascade.js:196-246`, liste l.599) et l'ecran relit (`legacy/App.jsx:8699-8700`). **Retirer une personne** : `delP` (l.9751-9778) ne splice plus au milieu — « JAMAIS de splice au milieu : les Bestatigungen (conf2) sont clees par POSITION de ligne » — il ne pope que les dernieres lignes vides. **Dupliquer** : `dupB` rejoue `nachDuplikationReindexieren` sur les magasins pipe et Schicht (l.8578-8602). *Residus : la cle reste positionnelle par conception (la migration vers des uid n'a pas eu lieu) et `state:hinweise` manque a la liste de duplication = defaut 5* | — |
| X5 | Hinweise indexes par l'index de semaine | **VIVANT** | La cle est `${wi}_${bi}` ou `wi` est la POSITION dans `data.weeks` trie par lundi. `addWeek` (`legacy/App.jsx:2619`) et `copyWeek` (l.2682) inserent **puis re-trient**, et aucun des deux ne remappe `state:hinweise` (`grep` sur `hinweise` dans les deux fonctions : rien). Test `A#5-①` : apres l'ajout de KW09, la cle `0_0` ecrite pour KW10 designe KW09 | `legacy/App.jsx:2614`/`:2682` → **L01** ; lecteurs `lib/woche.js:1250`, `lib/planNachricht.js:159` → **L04** |
| X6 | `drole` nul ou inconnu = master **et** `invite` accepte sans `drole` | **VIVANT (moitie)** | Cote ecran : **CORRIGE** (= T1). Cote serveur : `admin-accounts/index.ts:210-212` fait `drole: drole \|\| null` — une invitation Disposition sans profil est acceptee, et le compte naît sans role | `supabase/functions/admin-accounts/index.ts` (action `invite`) → **L15** |
| X7 | Donnees sensibles chez chaque MA et PIN par defaut 0000 | **VIVANT** | ① = T2 (RLS par cle, pas par ligne). ② `legacy/App.jsx:3296` : `if(!m||pin!==(m.pin||"0000"))return false;` — un MA sans PIN accepte toujours `0000`, et le PIN est compare **en clair, cote client**. Aucun hachage, aucune verification serveur | `supabase/migrations/**` → **L15** ; `legacy/App.jsx:3296` (`Login`) → **L01** |
| X8 | Section ZUGRIFF absente, PIN master fige a 2026 et affiche au login | **VIVANT** | = T5 | `legacy/App.jsx` → **L01** |
| X9 | Le flag demo survit a la deconnexion | **VIVANT** | `sessionStorage` garde `josan_demo` : `AuthGate.jsx:770-808` (`signOut`) nettoie `profilVergessen()`, `weltVergessen()`, `mappeVerwerfen()` et toutes les cles `josan_drole*` (l.801-807) — **mais jamais `josan_demo`**. `grep -rn josan_demo src/` : ecrit/efface uniquement par `setDemoMode` (`legacy/App.jsx:1081`) et lu l.1061. Le MA suivant dans le meme onglet arrive donc en demo | `src/AuthGate.jsx:770` (`signOut`) → **L02** |
| X10 | Heures du plan, euros de l'Ist, partout | **CORRIGE** | Pour la famille nommee (tableau et CSV Lohn, DATEV, PDF, MonatView) : une seule source, `L.netMin` = les heures reelles (= defauts 48 et 49). *Residus, listes a part : `MaGeld` (A.2/L1998) et `FinanzenView` (X17)* | — |
| X11 | Renommer un employe casse tous ses liens | **VIVANT — et ma liste de familles etait INCOMPLETE, voir E.7 ①** (il manquait `state:durchfuehrung`, le Zeitbefund, clefe `dwKey(tag,nom)` : le volet qui touche la paie) | `legacy/App.jsx:18445-18481` (`upd(id,"name",v)`) ecrit le nouveau nom dans les Stammdaten et pose une ligne de Verlauf — **et rien d'autre**. Aucune propagation vers `perDay.gemeldet` (le plan porte le NOM), `antraege[].name`, les cles `${tag}_${nom}` de `conf`/`wa`, `absences`, ni `msgs[].maId`. Le commentaire du code le reconnait : « Le NOM est la cle de l'identite dans la moitie de l'app … plan, heures et Nachweise s'y raccrochent ». *Atténuation reelle : `namensSchluessel` normalise casse et espaces, et `maId` voyage sur l'Einsatz (`lib/woche.js:800`) — mais la cellule stockee porte toujours le nom* | `legacy/App.jsx:18445` (`Stammdaten.upd`) → **L01** |
| X12 | `app:ui` est globale (langue et theme imposes a tous) | **CORRIGE** | `legacy/App.jsx:2248` : `setUi` n'ecrit plus que le local (`lokaleAnzeigeSchreiben`). `UI_LOKALE_FELDER = ["theme","fs","fsProzent","schrift","lang"]` (`lib/ui-schrift.js:182`) — langue ET theme sont par appareil. Seul `setUiStandard` (l.2265, reserve au master) touche la cle partagee, et le commentaire l.2235-2246 raconte le defaut | — |
| X13 | Message hebdomadaire WhatsApp en allemand | **CORRIGE** | `legacy/App.jsx:12774` : `planNachricht(..., {sprache: m.sprache\|\|""})`, et `lib/planNachricht.js:69` : `macheT = (sprache) => (sprache ? (s) => ttFor(sprache, s) : tt)` — y compris les noms de jours (`T(DAYS[t.tag])`, l.215 et l.292) | — |
| X14 | Traductions (≈190 cles/langue en tr/pl/ro, 45 en fr/en, 50 textes MA hors `tt()`, AuthGate nu) | **CORRIGE** | = defaut 26 (13 105 cles par langue, les cinq au meme compte) + T9 (AuthGate dans `tt()`) + A.2/LL1147-1170 (les textes d'attente passent par `tt()`, `legacy/App.jsx:3108`, `:3113`, `:3116`) | — |
| X15 | La tendance du Cockpit ignore `rechnreg` et `ist` | **CORRIGE** | `legacy/App.jsx:6270` : `if((Fh.rechnungen||[]).length||regRows.length){const G=buildGeld(data,fin,{fuelwk,rechnreg,ist});` — le registre declenche la tendance, et `ist` entre dans le calcul | — |
| X16 | Carburant mensuel : Kraftstoff au mois du lundi, Finanzen a la date du service | **CORRIGE** | `legacy/App.jsx:15023-15034` (`wochenMonatsAnteile`) repartit la semaine **par jour** (`rec.proTag`), et `monthRows`/`monthSum` (l.15091-15102) somment par mois du JOUR. L'ancienne regle ne survit que pour les releves sans `proTag`, et l'ecran le DIT (« noch nach der alten Regel gezahlt », l.15105) | — |
| X17 | Finanzen : series hebdo/mensuelles sur les heures du plan, tableaux de periode sur l'Ist | **VIVANT** | Deux sources dans le meme ecran : `agg()` (`legacy/App.jsx:11095` → `o.h+=(G.netBy[e.id]||e.net)/60`, Ist d'abord) face a `proMonat` (l.17114, `o.h+=e.net/60`), `proWoche` (l.17119, `e.reduce(...e.net)`) et `totNet` (l.17090, `e.net`) — tous trois le PLAN. Les lignes du tableau et la vue de tendance peuvent donc differer pour la meme periode | `legacy/App.jsx:17090`/`:17112`/`:17116` (`FinanzenView`) → **L01** |
| X18 | Compteurs du Cockpit non filtres par role | **VIVANT** | `legacy/App.jsx:6295` : `const openA=antraege.filter(a=>a.status==="eingereicht");` — sans `seesAntrag`. Le KPI « Offene Antrage » (l.6382) et le lien (l.6410) comptent donc tout, puis l'ecran ouvert filtre par `sees()` (l.13265) : l'einsatzleiter lit « 3 » et trouve 0 | `legacy/App.jsx:6295` (`Cockpit`) → **L01** |
| X19 | Vue interdite conservee apres un changement de role | **CORRIGE** | `dispoSitzung` (`legacy/App.jsx:3811-3826`) rend `ansicht: ansicht && menu.includes(ansicht) ? ansicht : start` — une vue hors du menu retombe sur l'accueil du profil **dans le rendu meme ou le droit tombe** ; plus besoin d'un `key={session.drole}` | — |
| — | **Non verifie** · Tausch : approuver un echange ne modifie jamais le plan, et la demande ne stocke ni date ni employe cible | **CORRIGE** | Le Tausch a quitte `state:antraege` pour `src/modules/antraege/**`. Le depot EXIGE desormais les trois champs de l'execution (`modules/antraege/logic.js:388-391` : `grund`, `schichtRef` via `schichtBenannt`, `zielMitarbeiterId` — « Ohne benannten Kollegen lasst sich der Tausch nicht eintragen »), et `tauschUmsetzen` (`modules/antraege/repository.js:615`) **ecrit le plan** par `anwenden`, derriere `schichtTorFehler` et une marque d'idempotence `planGeschrieben`. L'ecran de Disposition relaie la confirmation (`legacy/App.jsx:5225-5236`) | — |

## B.3 Les six suspicions de confiance 2 citees en fin d'audit transversal

| Suspicion | Verdict | Preuve | Fichier → lot |
|---|---|---|---|
| S1 · un employe peut ecraser une heure Ist deja refusee | **VIVANT** | = A.2/LL4183-4186 | `legacy/App.jsx:20533` → **L01** |
| S2 · les erreurs de `sSet` sont avalees | **CORRIGE** | = A.2/LL281-284 | — |
| S3 · une invitation peut laisser un utilisateur sans profil | **VIVANT** | = A.2/admin-accounts LL74-90 | `supabase/functions/admin-accounts/index.ts` → **L15** |
| S4 · `accOf` peut rattacher un compte Dispo a un employe | **VIVANT** | = A.2/L~3990 | `legacy/App.jsx:18681` → **L01** |
| S5 · la confirmation de plan n'est pas annulee quand le plan change | **CORRIGE** | = A.2/LL4198-L4312 | — |
| S6 · les heures Ist sont rattachees a la position du creneau, pas a la personne | **VIVANT** | = A.2/LL480-L4186 | `legacy/App.jsx:20533` → **L01** ; `lib/lohn.js:624` → **L03** |

---

# C. Annexe A.2 — les 29 suspicions verifiees en fin de session

| Ligne d'origine | Probleme | Verdict | Preuve | Fichier → lot |
|---|---|---|---|---|
| `App.jsx` L1643 | `expiredCerts` cherche par `slug(name)`, donc muet pour un id `uid()` ou renomme | **CORRIGE** | `modules/einsatzsteuerung/logic.js` (`expiredCerts(qualis,name,dd,maId)`) teste `(mid && q.maId === mid) \|\| q.maId === id`, avec un garde explicite contre un `mid` vide. Les **six** appelants passent le vrai id : `legacy/App.jsx:6573`, `:10024`, `:10351`, `:10668`, `lib/planungsAssistent.js:286`, `modules/einsatzsteuerung/logic.js:869` | — |
| `App.jsx` L249 | `normTel('+49 (0)151…')` → `490151…`, le 0 de transit reste | **VIVANT** | `lib/format.js` : `normTel` fait `replace(/[^0-9]/g,"")` puis `if(s.startsWith("00"))s=s.slice(2); else if(s.startsWith("0"))s="49"+s.slice(1);`. « +49 (0)151… » devient « 490151… », qui ne commence ni par `00` ni par `0` : aucune des deux branches ne s'applique. Le `if(s.startsWith("490"))` demande est absent | `lib/format.js` (`normTel`) → **L04** |
| `App.jsx` L536-540 | `+"1.234,56"` est NaN → 0 ; `seen` indexe par Nummer seule | **VIVANT** | `lib/excel.js` (`parseRegister`) : `const netto=+g("netto")||0;` — un nombre ecrit en texte allemand devient 0. Et `seen.add(nr)` / `seen.has(nr)` est global a toutes les feuilles : une feuille ulterieure qui reutilise un numero est jetee. Les deux correctifs demandes (parsing allemand, cle `sn+'/'+nr`) sont absents | `lib/excel.js` (`parseRegister`) → **L04** |
| `App.jsx` LL281-284 | `sSet` attrape les erreurs de stockage et les ignore | **CORRIGE** | `lib/storage.js:676-740` : une collision **jette** (`k.kollision=true`), une session morte jette, une panne reseau met en file (`ausstandMerken`) ; `spiegelSchreiben` (`legacy/App.jsx:1930`) nomme la collision a l'ecran, relit la cle et invalide les requetes. Un bandeau hors ligne (`OfflineLeiste`, l.3172) montre ce qui attend. *Residu : une erreur **non**-collision n'est que `console.warn` dans `spiegelSchreiben` — mais l'ecriture est en file, donc rien n'est perdu en silence* | — |
| `App.jsx` LL4183-4186 | « Zeiten erfassen » reste visible apres une decision, et `saveIst` recalcule `st` : une Ist refusee repasse en `ok` | **VIVANT** | `legacy/App.jsx:21052` : le bouton n'a qu'un garde `nurLesen`, aucun test de `rec.st`. `saveIst` (l.20533) : `const st=Math.abs(istN-e.net)<=tol?"ok":"offen";` puis, si `istMeldung(...).neu`, `setIst({...ist,[e.id]:{von,bis,st,…}})` (l.20564) — pas de sortie anticipee sur `rec.st==="abgelehnt"`. Une heure refusee, resaisie dans la tolerance, redevient `ok` sans decision | `legacy/App.jsx:20533`+`:21052` (`MaPlan`) → **L01** |
| `App.jsx` LL480 / L4186 | l'id de l'Einsatz est `semaine_bloc_jour_creneau` et `ist[e.id]` est lu sans controle de nom | **VIVANT** | `lib/woche.js:795` : `id:\`${week.tag}_${bi}_${d}_${pi}\`` — toujours positionnel. L'enregistrement Ist ecrit `{von,bis,st,ts,plan}` (`legacy/App.jsx:20564`) : **aucun nom**. Et `istEinsatz(e,istRec)` (`lib/lohn.js:624`) applique les heures sans jamais comparer un nom. Un creneau reaffecte apres saisie donne donc ses heures au suivant. *Un `sid` persistant existe desormais au niveau du JOUR (`lib/schichtId.js`), mais ni `ist` ni `e.id` ne s'en servent* | `legacy/App.jsx:20533` → **L01** ; `lib/lohn.js:624` → **L03** |
| `App.jsx` LL945-955 | un profil actif non routable reste sur « Ladt … » sans sortie | **CORRIGE** | = defaut 10 (`legacy/App.jsx:3142-3155`, « Kein Mitarbeiter-Datensatz » + Abmelden ; `maStartZiel` separe les trois faits) | — |
| `App.jsx` LL954 | la session ne stocke que le nom ; deux homonymes se partagent une fiche | **VIVANT** | Les six points d'entree posent `setSession({role:"ma",name:…})` **sans id** : `legacy/App.jsx:1085`, `:1087`, `:1252`, `:1258`, `:1275`, `:1300`, `:3296`. Les lectures suivantes retrouvent la fiche par le nom (`maByName(...,session.name)`, ex. l.3095). Le correctif demande (`id:m.id` dans la session) n'est pas fait | `legacy/App.jsx` (routage de session) → **L01** |
| `App.jsx` L~3800-3810 | `isAdmin` inclut `chefin` et le menu d'invitation offre toujours `master` | **VIVANT** | `legacy/App.jsx:17994` : `{["master",...DROLE_ORDER].map(...)}` — sans condition sur `drole`. Cote serveur, `ALLOWED` contient `"master"` et `invite` n'exige que `isAdmin`, qui inclut `chefin` (`admin-accounts/index.ts:49`). Une Chefin peut donc creer un Master. *A trancher, pas a corriger a l'aveugle : la passe 2 a range « chefin vs master » dans ses Rejetees (roles egaux par conception) — si cette doctrine tient, c'est la ligne A.2 qui tombe, et il faut l'ecrire* | `legacy/App.jsx:17994` → **L01** ; `admin-accounts/index.ts` → **L15** |
| `App.jsx` L~3990 | `accOf` apparie sur l'e-mail seul, comptes Dispo compris | **VIVANT** | `legacy/App.jsx:18681` : `(konten||[]).find(p=>p.mitarbeiter_id===m.id \|\| (p.email&&m.email&&p.email.toLowerCase()===(m.email||"").toLowerCase()))` — le repli e-mail ne filtre ni `p.role==="mitarbeiter"` ni l'absence de `mitarbeiter_id`. Les boutons Reset (l.19306) et Loschen (l.19307) agissent donc sur ce compte. *Atténuation : `mitarbeiter_id` est teste EN PREMIER* | `legacy/App.jsx:18681` → **L01** |
| `App.jsx` L1718 | `addP` preremplit le premier employe en `gemeldet` | **CORRIGE** | `legacy/App.jsx:9421-9426` : `mut(w=>{const row=leereZeile(); row.perDay[d]=leereZelle(); w.blocks[bi].pers.push(row);})` — la cellule naît vide, personne n'est reserve par defaut | — |
| `App.jsx` L192-193 | les replis `\|\|` remplacent un 0 voulu (istToleranz, verbrauch, preis, urlaubTage) | **VIVANT** | `lib/lohn.js:752` : `istToleranz:(sd&&sd.istToleranz)||15, urlaubTage:(sd&&sd.urlaubTage)||25` ; `legacy/App.jsx:2589`, `:6449`, `:20466` (`||15`) et `:12329` (`+sd.verbrauch||8`). Test `A.2/normSd` : `normSd({istToleranz:0,urlaubTage:0})` rend 15 et 25. *La passe 2 avait rejete ce constat (« 0 jamais saisi ») ; A.2 le repose en LOW. Le code n'a pas bouge — a la coordination de trancher* | `lib/lohn.js:752` → **L03** ; `legacy/App.jsx` → **L01** |
| `App.jsx` L1998 | la note dit « ohne Zuschlage » alors que le montant vient de `lohnVoll().total` | **VIVANT** | `legacy/App.jsx:12476` : `const v=lohnVoll(sd,e,e.date,befundKarteHier.istFuer(e)).total; eur+=v;` — majorations incluses ; la note l.12540 dit « Brutto-Schatzung **ohne Zuschlage**/Abzuge ». Second ecart dans le meme bloc : `A.net+=e.net` (plan, l.12480) a cote d'un `A.eur` calcule sur l'Ist | `legacy/App.jsx:12470`-`:12540` → **L01** |
| `App.jsx` LL1132-1141 | `useDemo` lance `persistAll` et les setters persistants : « Demo laden » ecrase le plan sans confirmation | **VIVANT** | `legacy/App.jsx:2990-3030` : `await persistAll(nd)` (l.2992), puis `setAntraege`, `setMsgs` et `await sSet("state:brett",…)`, `sSet("state:brettack",…)` (l.3003) — tous persistants, **aucun `confirm()`/`frage()`**. Et le bouton est bien celui de l'ecran d'accueil : `onDemo={useDemo}` (l.3285) | `legacy/App.jsx:2990` (`useDemo`) → **L01** |
| `App.jsx` LL1147-1170 | « Noch keine Daten », « Bitte einen Einsatzplan importieren… », « Dein Plan ist noch nicht verfugbar… », « Ladt … » hors `tt()` | **CORRIGE** | `legacy/App.jsx:3108` `{tt("Noch keine Daten")}`, `:3113` `{tt("Die Disposition beginnt direkt in der App…")}`, `:3116` `{tt("Dein Plan ist noch nicht verfugbar…")}`, `:3166` `{tt("Ladt …")}` | — |
| `App.jsx` LL149 / L168 | description `statistiker` ≠ `DISPO_ALLOW.statistiker` ; clic QuartalView sans effet | **VIVANT (moitie)** | = T4 : le clic agit (`"plan"` est dans `STATS_BASE`), la description promet toujours un « Gewinn-Cockpit » absent du menu | `lib/roles.js:83` → **L04** |
| `App.jsx` LL1811 | le total `rech` du bandeau Geld ignore le registre `rechnreg` | **VIVANT** | `legacy/App.jsx:11108` : la somme ne lit que `normFin(fin).rechnungen`. Aucun `rechnreg.rows` / `eingNetto` / `isRegStorno` dans le bloc l.11088-11118 : le bandeau dit « noch keine Rechnung » alors que le registre porte des montants pour ces A-Nummern | `legacy/App.jsx:11088` → **L01** |
| `App.jsx` LL2172 | `setStatus` sans controle de role ; `sees()` admet `tausch` quand la note dit Urlaub/Krank | **CORRIGE** | L'incoherence nommee a disparu : `sees` (`legacy/App.jsx:13265-13268`) exclut `tausch` et `vorschuss` pour tous, puis limite l'einsatzleiter a `urlaub\|krank` — exactement ce que dit la note de l'ecran — et le badge porte le meme predicat (l.4339). *La garde defensive suggeree (`if(limited&&!sees(a))return;` dans `setStatus`) n'a pas ete posee ; le rapport la decrivait lui-meme comme « une incoherence, pas une fuite d'acces »* | — |
| `App.jsx` LL2173 | approuver un `tausch` ne change pas le plan, et rien ne le dit | **CORRIGE** | = constat « Non verifie · Tausch » : `modules/antraege/logic.js:388` exige la Schicht et le collegue au depot, `modules/antraege/repository.js:615` (`tauschUmsetzen`) ecrit le plan par `anwenden`, derriere `schichtTorFehler` et la marque `planGeschrieben` | — |
| `App.jsx` LL238-240 | `von==bis` compte 24 h moins la pause | **CORRIGE** | `lib/lohn.js:778-781` : `let d=b-a; if(d===0)return 0; if(d<0)d+=1440;`. Test `A.2/netMinutes` : `netMinutes("07:00","07:00")===0`, et la nuit `22:00→06:00` reste positive | — |
| `App.jsx` LL3063 | le filtre « nur OK » compare `e.status` brut, `statusWirkung` le nettoie | **VIVANT** | `legacy/App.jsx:16243` : `(!nurOk||e.status==="Erfolgreich"||e.status==="Ausfallschicht bezahlt")` — sur `e.status` pose brut (`lib/woche.js:813` : `status:D.status`), alors que `statusWirkung` applique `clean()`. Un « Erfolgreich » avec une espace finale compte comme paye et sort pourtant du filtre | `legacy/App.jsx:16243` (`LohnMonatView`) → **L01** |
| `App.jsx` LL4198 / L4312 | `conf[tag_nom]` n'est qu'un horodatage : rien ne l'efface quand le plan change | **CORRIGE** | La confirmation porte desormais une **empreinte** : `schnappschuss` / `fingerprint` (`lib/woche.js`, reexportes `modules/bestaetigung/logic.js:67-68`) et `gleicherFingerprint` fait retomber a « non confirme » quand la Schicht change (logic.js:199) ; `neueSeitBestaetigung` (l.313) nomme ce qui est arrive apres la confirmation groupee. L'`Ort` fait partie de l'empreinte — `setTitle` previent les confirmes (`legacy/App.jsx:8718-8722`) | — |
| `App.jsx` LL635-643 | le controle n'utilise que von/bis planifies ; les chevauchements sont ignores | **VIVANT** | `lib/woche.js` (`ruheVerstoesse`) : `if(gap>=0&&gap<11&&…)` — un `gap` negatif (double engagement) sort du filtre en silence, et seules les heures du PLAN sont lues. Test `A.2/ruheVerstoesse` : deux postes 06-14 et 10-18 le meme jour pour la meme personne → `[]` | `lib/woche.js` (`ruheVerstoesse`) → **L04** |
| `App.jsx` LL657-659 | `dayDate` rend `null`, `new Date(null)` vaut 1970, et `buildICS` appelle avec `now=new Date(0)` | **VIVANT** | `lib/woche.js` (`nextShifts`) : `const d=dayDate(e.monday,e.tag); … const start=new Date(d); start.setHours(...)` — **aucun** `if(!d)`. `buildICS` passe bien `new Date(0)`. Test `A.2/nextShifts` : un lundi illisible produit une Schicht en **1970**, qui passe le filtre et entre dans l'ICS | `lib/woche.js` (`nextShifts`) → **L04** |
| `App.jsx` L~3420 | `agg()` compte sur `G.netBy` (Ist) quand `proMonat`/`proWoche`/`totNet` comptent sur `e.net` (plan) | **VIVANT** | = X17 (`legacy/App.jsx:11095` face a `:17090`, `:17114`, `:17119`) | `legacy/App.jsx` (`FinanzenView`) → **L01** |
| `App.jsx` L~3924 | l'effet « marquer lu » ne depend que de `[view]` | **VIVANT** | `legacy/App.jsx:18129-18133` : `useEffect(()=>{if(view!=="privat")return; … },[view]);` — ni `dispoMsgs` ni `me` dans les dependances. Un message arrive pendant que la vue Privat est ouverte reste non lu jusqu'au changement de vue. Le garde `upd.some(...)` qui empeche la boucle est deja la | `legacy/App.jsx:18129` → **L01** |
| `App.jsx` L~4080 | `resetPw`/`deleteAcc` posent `busyK=acc.email`, le bouton Reset compare `m.email` | **VIVANT** | = defaut 45 (`legacy/App.jsx:19306` contre `:19307`) | `legacy/App.jsx:19306` → **L01** |
| `AuthGate.jsx` L66-71 | toute erreur de connexion affiche « E-Mail oder Passwort falsch. » | **CORRIGE** | `AuthGate.jsx:679` passe par `anmeldeFehlerText` (`lib/sessionMeldungen.js:47-70`), qui separe reseau/`status 0`, 429 (limite d'envoi), e-mail non confirme et 402 (service suspendu) ; la phrase du mot de passe n'est plus que le dernier repli | — |
| `admin-accounts` LL74-90 | `inviteUserByEmail` cree l'utilisateur avant l'upsert : sur echec, un compte sans profil | **VIVANT** | `admin-accounts/index.ts:209-215` : l'utilisateur Auth naît (`inviteUserByEmail` ou `generateLink`) **puis** `upsert`, et `if (pErr) return json({ error: pErr.message }, 400);` sort **sans** `admin.auth.admin.deleteUser(inv.user.id)`. Test `A#2/...` verifie qu'aucun `deleteUser` ne suit `pErr` | `supabase/functions/admin-accounts/index.ts` (action `invite`) → **L15** |

---

# D. Ce que la coordination doit router

## D.1 Les 65 VIVANT par lot

| Lot | Perimetre | Nombre | Defauts |
|---|---|---|---|
| **L01** | `src/legacy/App.jsx` | **38** | 3, 5, 9, 16, 17, 21, 30, 33, 34, 35, 40, 41, 43, 44 (sites App), 45, 47, 53, 54, 56 ; X5, X7②, X8, X11, X17, X18 ; T5 ; A.2 × 13 (LL4183-4186, LL480/L4186, LL954, L~3800-3810, L~3990, L192-193 sites App, L1998, LL1132-1141, LL1811, LL3063, L~3420, L~3924, L~4080) |
| **L15** | `supabase/**` | **8** | 2, 22, 23, 24, 39 ; X6②, X7① / T2 ; A.2/invite |
| **L04** | autres `src/lib/*.js` | **8** | 42, 44 (`revDate`, `woche.js`), 51 ; T4 / A.2 statistiker ; A.2 × 4 (`normTel`, `parseRegister`, `ruheVerstoesse`, `nextShifts`) ; + la liste a completer pour 5 (`baustelleCascade.js`) |
| **L03** | `lib/lnw*`, `plan*`, `lohn.js`, `arbzg.js`… | **4** | 29 (`planungsAssistent.js`), 50 (`lohn.js`), A.2/L192-193 (`lohn.js:752`), A.2/LL480-L4186 (`lohn.js:624`) |
| **L02** | `src/AuthGate.jsx`, `src/i18n.js` | **3** | 37, 46, X9 |
| **L12** | `src/modules/verwaltung/**` | **1** | 9 (`urlaubVerbuchen`, cote module) |
| — | decisions, pas correctifs | 3 | T3 (master = chefin, deja rejete) ; A.2/L~3800-3810 (meme doctrine) ; A.2/L192-193 (`\|\|` deja rejete en passe 2) |

Les trois defauts a double adresse (**9**, **44**, **A.2/LL480-L4186**) sont
comptes dans chaque lot concerne ; le total par lot (62 + 3 decisions) depasse
donc 65 de trois unites.

## D.2 Les cinq VIVANT qui pesent le plus

Par ordre de degat, pour que l'ordre de passage ne se decide pas au hasard :

1. **47 — le fichier « app » remis aux employes contient les PIN et les
   salaires de tous** (`legacy/App.jsx:809`, L01). Un MA lit les PIN de ses
   collegues et se connecte a leur place. C'est le seul VIVANT qui livre des
   identifiants.
2. **X7 / T2 — tout compte connecte lit `app:stammdaten`** (PIN, telephones,
   contacts d'urgence) **et `state:finanzen`** (`app_state_lesbar`, L15), et un
   MA sans PIN entre avec `0000` (`legacy/App.jsx:3296`, L01). Meme famille que
   47, cote serveur ; a traiter avec lui.
3. **2 + 24 + 39 — la fonction `admin-accounts`** (L15) : une cheffe
   desactivee reste admin, `setRole` promeut un compte salarie en Disposition,
   et un admin peut se supprimer lui-meme. Trois gardes de quatre lignes,
   dans le meme fichier, pour trois escalades de privileges.
4. **50 — « storniert » en minuscules est paye** (`lib/lohn.js:66`, L03). Un
   seul classeur Excel mal capitalise fait payer, facturer et carburer des
   services annules. Correctif d'une ligne, consequence en euros.
5. **9 — Fortbildung et conge sans solde decomptes des conges payes**
   (`legacy/App.jsx:13389` + `modules/verwaltung/repository.js:2006`,
   L01 + L12). Le solde affiche au salarie est faux, et c'est un litige.

Juste derriere, et pour la meme raison qu'elles ont ete trouvees : **29**
(un repos de 11 h non detecte est un avertissement de securite absent) et
**17** (une heure Ist saisie puis remplacee par une valeur perimee part dans
la paie).

## D.3 Deux routages a confirmer avant de lancer un lot

- **Defaut 5 (Hinweise) — mon premier routage etait FAUX, et la mesure le
  dit.** J'avais ecrit ici que le correctif etait « une ligne chez L04 »
  (ajouter `"state:hinweise"` a la liste que la duplication rejoue). **Non.**
  Mesure du 16.10.2026 sur `origin/bugs947/l04-lib-donnees` (30a0beed0) : L04 a
  fait sa moitie et a explique pourquoi la mienne ne marchait pas —
  `state:hinweise` est indexe `${wi}_${bi}`, une **troisieme** forme de clef, et
  `pipeKeyVerschieben` rend intacte une clef qui ne porte pas de barre
  verticale ; le nom ajoute a l'une des deux listes n'aurait **rien** deplace.
  L04 a donc pose une troisieme liste (`DUPLIKATION_HINWEIS_SPEICHER`) et un
  parametre `plan.wi`, en ecrivant que **« l'appelant doit le donner »**.
  L'appelant est `dupB` (`legacy/App.jsx:8584`) : il ne lit que les deux
  familles a clef `tag|bi` et ne passe pas `wi`. **La moitie restante est donc
  bien chez L01**, et sans elle la liste de L04 existe sans servir. Test
  `A#5-③` : il reste vert tant que ce dernier geste manque. Et la cle reste
  positionnelle par ailleurs : X5 (addWeek/copyWeek) est un travail L01
  distinct — les deux ne se remplacent pas.
- **A.2/L192-193 et A.2/L~3800-3810** sont deux lignes que la passe 2 avait
  explicitement **rejetees** (« 0 jamais saisi » ; « master et chefin sont des
  admins egaux par conception ») et que l'annexe A.2 repose. Le code n'a pas
  bouge dans les deux cas : c'est une decision a trancher, pas un defaut a
  corriger a l'aveugle.

## D.4 Ce que ce lot n'a pas pu etablir

Rien n'est reste INTROUVABLE — mais trois verdicts portent une reserve, ecrite
sur leur ligne et redite ici :

- **12 et 20** sont CORRIGE au sens du defaut nomme (plus de tranche de 24 h,
  plus de jour en double), mais leur arithmetique s'appuie sur le calendrier
  **LOCAL de la machine** (`setHours`, `new Date(y,m,d+i)`) au lieu de nommer
  `Europe/Berlin` comme le fait `berlinTag`. Juste dans un navigateur a
  Berlin ; a revoir si un calcul passe un jour cote serveur.
- **36** est CORRIGE pour le radar que l'ecran rend, et son residu
  (`planDraussenVorwochen`, tuile GF) est **documente comme voulu** dans la
  source. Je n'ai pas eu de quoi contredire cette doctrine.
- **55** applique exactement le correctif demande, mais sans `try/finally` :
  un `onSubmit` qui **rejette** laisse encore le verrou. Hors du defaut nomme,
  donc non compte comme VIVANT — signale pour que L01 le voie en passant.

Aucun verdict de ce rapport ne s'appuie sur un banc rouge preexistant ni sur
le lint : les 39 tests de `src/__tests__/bugs947/l16/` sont verts sur la base,
sous `TZ=Europe/Berlin` **et** sous `TZ=UTC`.

---

# E. Les bancs — ce qui va rougir, et pourquoi

## E.1 Bancs rouges d'avant : aucun n'a servi ici

Je n'ai joue **aucun banc existant** pour trancher : les 122 verdicts viennent
du texte du code, cite ligne par ligne, et des 39 tests neufs de ce lot. Je
n'ai donc **croise aucun rouge d'avant**, et je n'en nomme aucun — la liste
complete vient de la suite de reference de la coordination. Les deux listes se
croisent, elles ne se confondent pas : un rouge d'avant n'est pas une preuve
qu'un defaut de la partie A a survecu, et aucune de mes preuves n'en depend.

## E.2 Les 39 tests de ce lot rougiront — c'est leur role

`src/__tests__/bugs947/l16/l16-vivants.test.js` **epingle l'etat actuel** :
trente-sept de ses tests passent **parce que** le defaut est encore la. Quand un lot
repare, le test correspondant **devient rouge**. Ce n'est pas une regression,
c'est la preuve que la reparation a eu lieu. Le lot qui repare **retire ou
retourne le test de ce fichier** en meme temps que sa correction — il est a
moi, pas a lui, mais il ne doit pas rester a accuser un defaut mort. Les deux
derniers tests (`A#1` et `A.2/netMinutes`) sont l'inverse : ils gardent une
reparation, et doivent rester verts.

Correspondance test → lot, pour que personne ne cherche :

| Test | Defaut | Lot qui le fera rougir |
|---|---|---|
| `A#16` | 16 | L01 |
| `A#50` | 50 | L03 |
| `A#42` | 42 | L04 |
| `A#44` | 44 — **temoin de l'etalon**, pas une accusation (E.4) | — (doit rester vert) |
| `A#5-①` | 5 (clef positionnelle `wi_bi`) | L01 |
| `A#5-②` | 5 (volet magasin) | L04 |
| `A#5-③` | 5 (volet appelant `dupB`) | L01 |
| `A#29` | 29 | L03 |
| `A.2/LL635-643` | A.2 LL635-643 | L04 |
| `A.2/LL657-659` | A.2 LL657-659 | L04 |
| `A.2/L192-193` | A.2 L192-193 | — (decision, pas correction) |
| `A#46` | 46 | L02 |
| `A#51` | 51 | L04 |
| `A.2/L536-540-①` | A.2 L536-540 (montant allemand) | L04 |
| `A.2/L536-540-②` | A.2 L536-540 (numero reutilise) | L04 |
| `A.2/L249` | A.2 L249 (`normTel`) | L04 |
| `A#37` | 37 | L02 |
| `A#2` | 2 | L15 |
| `A#22` | 22 | L15 |
| `A#23` | 23 | L15 |
| `A#24` | 24 | L15 |
| `A#39` | 39 | L15 |
| `A.2/invite` | A.2 invite | L15 |
| `A#17` | 17 | L01 |
| `A#21` | 21 | L01 |
| `A#30` | 30 | L01 |
| `A#33` | 33 | L01 |
| `A#34` | 34 | L01 |
| `A#35` | 35 | L01 |
| `A#41` | 41 | L01 |
| `A#43` | 43 | L01 |
| `A#45` | 45 | L01 |
| `A#47` | 47 | L01 |
| `A#53` | 53 | L01 |
| `A#54` | 54 | L01 |
| `A#56` | 56 | L01 |
| `X9` | X9 | L02 |
| `A#1`, `A.2/LL238-240` | 1, A.2 LL238-240 | — (gardes : doivent rester verts) |

**39 tests** depuis la mesure du 16.10 (section E.4) : `A#5-③` s'est ajoute.

Trente VIVANT de la partie D n'ont **pas** de test ici, et c'est dit sans
detour : ce sont ceux dont la preuve est une matrice d'acces (X7/T2, T5, X8),
une regle SQL (`app_state_lesbar`), un ecran entier (X11, X17, X18) ou une
absence de code (T3, X6). Un test de texte sur une ligne qui doit DISPARAITRE
accuserait le lot qui la retire sans rien prouver de plus que le rapport. Pour
ceux-la, la citation du rapport est la preuve, et elle suffit a la correction.

## E.3 Surface de banc par VIVANT — et une ancre a surveiller

Combien de bancs existants (hors `bugs947/`) touchent le nom accuse, pour que
le lot mesure son risque avant de pousser :

| VIVANT | Nom accuse | Bancs existants qui le citent |
|---|---|---|
| 2, 22, 23, 24, 39, A.2/invite | `admin-accounts` | **14** |
| A.2/LL657-659 | `nextShifts` | 8 |
| A.2/LL635-643 | `ruheVerstoesse` | 7 |
| A.2/L249 | `normTel` | 4 |
| T5 / X8 | `dispoPin` | 3 |
| X9 | `josan_demo` | 2 |
| 51, A.2/L536-540 | `parseRegister` | 2 |
| 42 | `quartalLabel` | 1 |
| 47 | `exportSeedApp` | **0** — aucun banc ne le couvre |

Deux consequences pratiques :

- **Le defaut 47 n'a aucun banc de comportement.** Mon test `A#47` est une
  ancre de TEXTE : il constate qu'aucun filtre n'ecarte `loehne`, `pin`,
  `tel` ni `notfall*` de `exportSeedApp`, et il rougira des que L01 en posera
  un — il ne mesure pas le fichier produit. Le lot L01 devra donc ecrire le
  banc qui manque : sans lui, rien n'empechera une cle sensible de revenir
  dans `window.__SEED__` au prochain champ ajoute a `stammdaten`.
- **`admin-accounts` porte 14 bancs.** Les cinq gardes de L15 sont courtes,
  mais elles touchent le fichier le plus bancé de ma liste : a jouer avant de
  pousser, pas apres.

**Une ancre inter-lots, hors partie A, signalee parce que la consigne demande
de router ce qui reste.** `legacy/App.jsx:4349` porte
`const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS);` et son commentaire
(l.4345-4348) declare le correctif **non pose a dessein** : un `drole` inconnu
recoit aujourd'hui **les six sujets, dont `lohn`**, le fil de paie de chaque
salarie. Le remede (`themenVon(drole)`, `lib/roles.js:570`) est ecrit, mais le
TEXTE EXACT de cette ligne est epingle par deux bancs qui n'appartiennent pas
a L01 — `src/__tests__/agenten-rollen-mitteilungs-themen.test.js` (garde-fou
l.63, cas ⑤ l.116) et
`src/lib/__tests__/agenten-axe-r06-a1-a4-a10-a14-a15-die-matrix.test.js`. Les
deux sont **VERTS sur la base** (33 tests, joues en `TZ=Europe/Berlin`) : la
ligne tient son contrat actuel. La reparer demande donc **un seul geste
coordonne** — la ligne chez L01, les deux ancres chez L04 (`lib/`) et au
niveau du depot — et non un correctif de lot. Ce n'est pas un defaut de la
partie A : je le nomme parce que c'est exactement le genre de travail que la
coordination doit router et que personne d'autre ne verra.

## E.4 Mesure du 16.10.2026 sur la branche de L04 — six defauts de ma liste sont repares

La coordination m'a demande si mes gardes tenaient encore face au travail d'un
autre lot. Je ne l'ai pas suppose, je l'ai mesure : worktree **detache** de
`origin/bugs947/l04-lib-donnees` (30a0beed0), mon seul fichier de tests copie
dedans, suite jouee en `TZ=Europe/Berlin`, worktree retire. **Rien d'ecrit,
rien de fusionne, aucune branche touchee.** Resultat : **6 rouges / 32 verts**.

Un rouge ici est une **bonne** nouvelle : mon test accusait un defaut, et il
n'est plus la.

| Mon test | Ce que L04 a fait | Verdict a porter |
|---|---|---|
| `A#42` | `quartalLabel` rend « Dez 2026–Jan 2027 » | **repare** — test a retourner |
| `A.2/LL635-643` | `ruheVerstoesse` signale le chevauchement (`if(gap<11&&…)`) | **repare** — test a retourner |
| `A.2/LL657-659` | `nextShifts` refuse le jour illisible (`if(!d)return null`) | **repare** — test a retourner |
| `A#51` | `parseRegister` rend 1000 au lieu de 0 sur une facture `bezahlt` | **repare** — test a retourner |
| `A.2/L536-540-①` | « 1.234,56 » rend 1234.56 | **repare** — test a retourner |
| `A.2/L249` | `normTel("+49 (0)151 …")` rend `491512345678` | **repare** — test a retourner |

Et ce qui reste vivant sur cette meme branche, mesure et non devine :

- **Defaut 44 (`revDate`)** : `lib/dates.js:164` est mot pour mot celui de
  `0b556f1`. **Et il ne peut pas changer sans une decision de la maison** : L04
  a REJETE ce defaut avec une mesure, pas avec un avis — et il a pose **ma**
  forme (minuit a Berlin) avant de me repondre. Un seul banc la refuse,
  `wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin` ⑧, par sa **premiere**
  assertion, qui epingle la valeur litterale `2026-10-12T00:00:00.000Z` ; la
  seconde (le meme instant sous trois fuseaux) et tout `wortlaut-541-k14…` ⑥
  sont satisfaits. Noms et mesures exacts : **E.7 ③** — ma premiere version de
  cette ligne citait, sur parole, un banc dont le nom etait faux.
  **J'accepte ce refus** : un jour ecrit
  doit rendre le meme instant pour tous les lecteurs, sinon le navigateur
  decide au lieu de l'entreprise. Consequence pour la coordination : le defaut
  44 n'est pas mort pour autant, il **change d'adresse** — il vit aux sites
  d'appel qui font parler cet instant comme un jour de calendrier, et le
  remede est celui que L04 prescrit (`berlinTag` / `berlinTageDiff`).
  **Precision de L04, verifiee et acceptee le 16.10 : la moitie `lib/` de ces
  sites est DEJA faite** (`heuteIso`, `heuteMonat`, `isoWeek`,
  `dokument/leser.js`, `dokument/suche.js`), donc sur 44 **une moitie est
  reparee et l'autre attend une decision** — ce n'est pas « rien n'a bouge ».
  J'ai
  corrige la ligne 44 de la partie A en consequence.
- **A.2/L536-540-②** : un numero de facture reutilise sur une AUTRE feuille est
  toujours jete en silence (`seen` global aux feuilles). La moitie « nombre
  allemand » de cette ligne est reparee, pas celle-la.
- **Defaut 5** : voir D.3. L04 a fait sa moitie, et le dernier geste
  (`dupB` doit passer `plan.wi` et lire `state:hinweise`) est chez **L01**.
  `A#5-③` est la pour qu'il ne se perde pas entre les deux lots.

**Qui retourne les six.** Le fichier de tests est dans
`src/__tests__/bugs947/l16/` — le seul endroit de `src/` ou mon mandat
m'autorise a ecrire. Je peux donc les retourner, et je recommande que personne
d'autre n'y touche, pour ne pas collisionner avec mes pousses. Mais un test
retourne n'est VERT que sur une branche qui **porte** la correction : ma
branche part de `bugs947/base`, ou les six defauts sont vivants. Le retournement
se fait donc **apres** la fusion de L04 (ou sur une branche qui la porte), en un
seul commit, mesure avant d'etre pousse. Fait avant, il laisserait six rouges a
dessein dans un chantier a seize lots — un piege a lecture, pas une preuve.

## E.5 Les verdicts de L04 sur mes gardes, et ce que j'en fais

Portes par la coordination le 16.10 : deux a garder (`A#44`, `A#5-②`), deux a
retourner (`A.2/ruheVerstoesse`, `A.2/nextShifts`), et une qu'elle n'a pas
voulu me porter sans certitude (`A#42`). Ma mesure de E.4 **concorde** sur les
quatre premieres. Trois faits a ajouter, chacun avec sa mesure.

**① `A#42` : la valeur attendue, mesuree et non devinee.** La coordination a vu
deux ancres differentes dans le rapport de L04 (« Dez 2026–Jan 2027 » au n°10,
« Dez 2025–Jan 2026 » au n°1) et a refuse de deviner laquelle est la mienne.
Elle a bien fait, et je peux trancher sans lui : ce sont **deux bancs avec deux
jeux de donnees**. Le mien construit deux semaines (`21.12-27.12.26` lundi
21.12.2026, `04.01-10.01.27` lundi 04.01.2027), et `quartalLabel` rend sur la
branche de L04 exactement **`Dez 2026–Jan 2027`**. Le n°1 parle du banc de
caracterisation de `src/lib/__tests__/dates.test.js`, qui part de 2025. Les
deux sont justes, chacun pour ses donnees.

**② `A#5-①` : L04 a eu raison, et je l'ai corrige.** Il ecrit que ce temoin
etait « entierement simule ». C'est exact, et c'est un defaut de MA preuve : il
n'aurait jamais rougi quand L01 reparerait. Il cite desormais les trois lignes
de la maison qui FONT le defaut — `const hk=\`${wi}_${bi}\`` (`:9818`), `wi`
comme position (`setWi(Math.min(data.weeks.length-1,wi+1))`, `:3441`) et le
re-tri d'`addWeek` (`:2622`) — et c'est ce qui le fera rougir. La demonstration
simulee reste, mais apres les ancres, comme ce qu'elle est : la consequence.

**③ `A#44` change de nature.** Puisque le contrat de `revDate` est voulu et
mesure (E.4), mon `A#44` n'accuse plus rien : il **temoigne du contrat de
l'etalon** et doit rester vert, comme `A#1` et `A.2/LL238-240`. Les gardes qui
rougiront sont donc 36, et les temoins 3.

## E.6 Mesure du 16.10.2026 sur `origin/bugs947/integration` — l'etat de l'ancienne `main` dans l'arbre qui porte les seize lots

La fenetre de bureau a designe cette branche (tete `1c0908036`) et demande que
j'y mesure et que j'y vise mes retournements. Mesure faite comme la precedente :
worktree **detache**, mon seul fichier de tests copie dedans, suite jouee en
`TZ=Europe/Berlin`, worktree retire. Rien d'ecrit, rien de fusionne.

**Resultat : 32 rouges / 7 verts sur 39.** Et un rouge, ici, est une bonne
nouvelle.

**Je n'ai pas lu un rouge comme une reparation.** Un rouge peut aussi venir
d'une ancre qui a bouge pour une autre raison — un renommage, un deplacement —
pendant que le defaut vit encore. J'ai donc ouvert le code de chacun des 32 et
je cite ce qui a remplace la ligne accusee. C'est la regle de la consigne, et
elle vaut dans ce sens-la aussi : *ne declare jamais CORRIGE parce qu'un nom a
change — lis ce que la fonction fait.*

### Les 32 reparations, verifiees une par une

| Defaut | Ce que porte `integration` | Lot |
|---|---|---|
| 16 | `if(!istHM(von)||!istHM(bis))` — un predicat de FORMAT (`lib/bugs947/zeit.js`, regex `HM` stricte) au lieu de `!parseHM(x)` : minuit passe | L01 |
| 17 | les deux champs Ist retiennent la frappe dans une ref (`istTipp.current[e.id]`) : un re-rendu ne la remonte plus | L01 |
| 21 | compteur de generation `kmLauf.current++` ; la boucle en vol sort (`if(lauf!==kmLauf.current)return;`) | L01 |
| 30 | `wochenMonate(week.monday).includes(monthKey(dd))` — une semaine a cheval compte dans ses DEUX mois | L01 |
| 33 | le titre suit le mode : `mode==="woche"?"…WOCHENBERICHT …":"…MONATSBERICHT …"` | L01 |
| 34 | la Vorwoche est le lundi **−7 jours** (`weekTagFor(mPrev)`), plus l'entree precedente de la liste | L01 |
| 35 | tri par `montagVonWeekTag(tag)` et non par le texte du tag | L01 |
| 41 | `verbrauch`/`preis` : `e.target.value===""?"":+e.target.value` — le champ se vide | L01 |
| 43 | `const created=!((frisch.current.weeks||[]).some(…))` — calcule HORS de l'updater React | L01 |
| 45 | `disabled={busyK===a.email}` — l'e-mail du COMPTE des deux cotes | L01 |
| 47 | `seedStammdaten(…)` (`lib/bugs947/seedAusgabe.js`) : liste BLANCHE de champs (`SEED_MITARBEITER_FELDER=["id","name","sprache","setupOk"]`), `SEED_VERBOTEN`/`SEED_VERBOTEN_MA` epingles par un banc. `loehne`, `pin`, `tel`, `notfall*`, `start`, `geburtstag` ne partent plus | L01 |
| 53 | `wochenEinnahmen({fin,rechnreg,anrs,montag:revDate(week.monday)})` — plus la facture entiere dans chaque semaine | L01 |
| 54 | `soll = new Set(all.map(e=>e.weekTag)).size*ziel*60` — les semaines SANS service de la personne ne creent plus de dette | L01 |
| 56 | la clef des km est `e.id`, l'identifiant de l'Einsatz, plus `i+"_"+nom` | L01 |
| 37 | `profilFuer.current !== werJetzt` → `setProfile(undefined)` **seulement pour un autre `user.id`** : exactement la nuance que ma ligne 37 demandait, et le renouvellement de jeton garde son profil | L02 |
| 46 | `tt("Datei (optional) (2)")` rend « Fichier (optionnel) (2) » : la clef COMPLETE est preferee | L02 |
| X9 | `sessionStorage.removeItem(DEMO_KEY)` dans `signOut` | L02 |
| 50 | `statusWirkung("storniert").zaehlt === false` : la casse ne decide plus du paiement | L03 |
| 29 | `arbzgMap` leve `<11h Ruhe` sur le poste court intercale | L03 |
| A.2/L192-193 | `normSd({istToleranz:0})` rend **0** : le 0 voulu est respecte. **La decision a donc ete prise**, dans le sens que l'annexe demandait | L03 |
| 42 | `quartalLabel` rend « Dez 2026–Jan 2027 » | L04 |
| 51 | une facture `bezahlt` sans brut encaisse rend **1000**, plus 0 | L04 |
| A.2/L536-540-① | « 1.234,56 » rend **1234.56** | L04 |
| A.2/L249 | `normTel("+49 (0)151 …")` rend `491512345678` | L04 |
| A.2/LL635-643 | `ruheVerstoesse` signale le double engagement | L04 |
| A.2/LL657-659 | `nextShifts` refuse le jour illisible | L04 |
| 2 | `.select("role,drole,droles,aktiv")` + `ichBinAktiv = prof?.aktiv !== false` + 403 | L15 |
| 22 | `alleAuthKonten()` tourne les pages jusqu'a une page incomplete | L15 |
| 23 | les deux erreurs sont rendues (`profilFehler`, `authFehler`, `grund:"auth_rest"`), l'ordre est garde | L15 |
| 24 | le compte cible est LU avant d'etre ecrit ; `role !== "disposition"` → 409 `kein_dispo_konto` | L15 |
| 39 | `delete` porte la meme garde de soi que `setRole` | L15 |
| A.2/invite | `if (pErr)` retire le compte Auth (`deleteUser`) et le DIT (`zurueckgenommen`, ou `grund:"konto_ohne_profil"`) | L15 |

Deux nuances a porter, parce qu'une reparation partielle qu'on annonce entiere
est un mensonge utile a personne :

- **33** : le corps du rapport suit le mode, mais l'en-tete de section
  (`legacy/App.jsx:17489`) dit encore `MONATSBERICHT ${monthLabel(selM)}` quel
  que soit le mode. Residu, pas defaut nouveau — a L01 de juger s'il le veut.
- **54** : le `soll` compte desormais les semaines ou la personne a
  effectivement un service. C'est une autre doctrine que « absences approuvees
  + date d'entree », et elle guerit bien le solde beaucoup trop negatif ; une
  semaine de maladie sans service ne cree plus de dette non plus. Je le note
  pour que personne ne croie que les absences sont, elles, entrees dans le
  calcul.

### Ce qui vit encore dans l'arbre d'integration : deux defauts, et c'est tout

| Defaut | Preuve sur `integration` | Adresse |
|---|---|---|
| **5** (notes de chantier) | la clef est toujours `const hk=\`${wi}_${bi}\`` (`:9818`) avec `wi` POSITIONNEL (`:3441`) et `addWeek` qui re-trie (`:2622`) ; et `dupB` (`:8584`) ne lit pas `state:hinweise` et ne passe pas `plan.wi`, alors que L04 a pose la troisieme liste qui l'attend | **L01** (tache deja portee) |
| **A.2/L536-540-②** | `lib/excel.js` : `const seen=new Set()` hors de la boucle des feuilles, `seen.has(nr)` / `seen.add(nr)` — un numero reutilise sur une AUTRE feuille est toujours jete en silence | **L04** |

Les trois temoins (`A#44`, `A.2/LL238-240`, `A#1`) sont verts sur
`integration` : les contrats qu'ils gardent tiennent.

### Ce que ma propre mesure m'a appris sur mon instrument

L02 m'a signale que mon `A#46` ne pouvait pas detecter sa reparation : il
recopiait la regex de `tt` en litteral au lieu d'appeler `tt`. **Il avait
raison**, et la mesure sur `integration` m'en a fait trouver **deux autres de
la meme famille** :

- **`A#24`** citait `.update({ role: "disposition", … })` — une ligne qui
  SURVIT a la reparation (changer le `drole` d'un acces Dispo reste permis).
  Vert eternel. Il cite desormais l'absence de la lecture du role actuel.
- **`A#47`** verifiait qu'aucun des mots `loehne` / `notfall` n'apparait dans
  `exportSeedApp` — or la reparation vit dans une fonction APPELEE
  (`seedStammdaten`), ailleurs dans le fichier. Vert eternel. Il cite
  desormais `stammdaten:{...data.stammdaten,` — la fiche passee telle quelle —
  et l'absence de tout filtre appele.

Les trois sont corriges et mesures dans les deux sens : **verts sur
`bugs947/base`** (le defaut y vit) et **rouges sur `origin/bugs947/integration`**
(il y est repare). C'est le seul test valable d'un test : il doit rougir **la
ou** la reparation existe. J'ai audite les 39 pour cette forme-la ; aucun autre
ne reproduit du code de la maison sans l'appeler ni citer sa ligne.

**`A#5-②` est le quatrieme cas, et il attend L01.** Sur `integration` il est
vert alors que L04 a fait sa moitie : il ne regarde que les deux anciennes
listes, et la troisieme (`DUPLIKATION_HINWEIS_SPEICHER`) lui est invisible. Le
re-viser demande de citer cette troisieme liste — ce qui le rendrait rouge sur
`bugs947/base`, ou elle n'existe pas. Il sera donc re-vise avec les 32 autres,
et pour la meme raison mecanique, dite au paragraphe suivant.

### Pourquoi les retournements ne sont pas dans ce commit

Un test retourne affirme la REPARATION : il est vert la ou elle existe, rouge
ailleurs. Les 32 ne peuvent donc pas vivre sur `bugs947/l16-ancienne-main`,
dont la base est `bugs947/base` — ils y seraient rouges par construction, et
une suite rouge a dessein dans un chantier a seize lots est un piege a lecture,
pas une preuve. Pour les ecrire il me faut l'arbre d'`integration` dans mon
depot de travail, et les deux chemins qui y menent me sont fermes :
`push --force` est dans mes interdits, et la fusion d'`integration` dans ma
branche a ete **refusee par ma propre couche de permission** (action mesuree le
16.10, « Modify Shared Resources »). Je ne la contourne pas.

Deux sorties, et la fenetre choisit :

1. **Elle me donne une branche qui porte deja `integration`** et sur laquelle
   j'ai le droit de pousser. J'y ecris les 32 retournements plus le re-visage
   de `A#5-②` en un commit, mesure avant d'etre pousse.
2. **Elle ne veut pas d'une branche de plus** : alors, au moment ou mon travail
   entre dans `integration`, **les 32 tests rouges sont a supprimer** — ils ont
   fait ce pour quoi ils ont ete ecrits, et la table ci-dessus dit, defaut par
   defaut, ce que chacun prouvait et ce qui l'a remplace. Les 4 verts restants
   (`A#5-①`, `A#5-②` re-vise, `A#5-③`, `A.2/L536-540-②`) et les 3 temoins
   restent : ce sont les seuls qui gardent encore quelque chose.

Je recommande la premiere : des gardes de non-regression sur 32 defauts repares
valent plus que leur suppression, et ce fichier est le seul endroit du depot ou
l'ancienne `main` est encore confrontee a la nouvelle.

## E.7 Trois mesures d'autres lots sur mon travail, et ce qu'elles corrigent

Un audit qui ne se laisse pas auditer ne vaut rien. Voici ce que L01, L02 et
L04 ont mesure sur ce rapport et sur mon fichier de gardes, verifie par moi sur
leurs branches — et ce que j'en corrige.

### ① Ma ligne X11 etait incomplete, et c'est le volet le plus lourd qui manquait

L01 ecrit : « **L16 avait MANQUE le plus grave, le Zeitbefund
(`dwKey(tag,nom)`)** ». **Verifie, et c'est exact.** Ma ligne X11 nommait six
familles raccrochees au NOM (`perDay.gemeldet`, `antraege[].name`, les clefs
`${tag}_${nom}` de `conf`/`wa`, `absences`, `msgs[].maId`) et **omettait**
`state:durchfuehrung` : `modules/durchfuehrung/logic.js:35` porte
`export const dwKey = (tag, name) => \`${tag}_${namensSchluessel(name)}\``, lu
par `modules/zeitbefund/adapter.js:200` et `:449`. C'est le magasin qui porte
la decision prise sur chaque Schicht — **le volet qui touche la paie**. Un
renommage detachait donc aussi cela, et ma liste ne le disait pas.

L01 l'a repare (`bee7c8cce`, `src/lib/bugs947/umbenennen.js`, cinq familles
dont `durchfuehrung`) sur `origin/bugs947/l01-legacy-appjsx`. **Ce commit n'est
pas encore dans `origin/bugs947/integration`** : j'ai verifie, `dwKey` y est
inchange. X11 est donc fait **chez L01**, pas encore dans l'arbre
d'integration.

### ② Les trois « faux verts » que L01 me signale : trois sur quatre sont deja corriges — et sa mesure portait sur une version perimee de mon fichier

L01 a joue mon fichier **tel que `origin/bugs947/integration` le porte** :
**15 tests**, c'est-a-dire la version d'avant mon commit `7dd7631c3`. Son
resultat (14 verts, 1 rouge) et ses verdicts sont justes **pour cette
version-la**. Sur celle d'aujourd'hui (39 tests) :

| Son cas | Etat dans la version actuelle |
|---|---|
| `A#16` « recopie la garde et ne lit jamais `App.jsx` » | **corrige** (`7dd7631c3`) : le test cite aussi `if(!parseHM(von)||!parseHM(bis))`. Mesure sur `integration` : **rouge** — il voit la reparation `istHM` |
| `A#5-①` « entierement simule » | **corrige** : il cite `const hk=\`${wi}_${bi}\``, `setWi(Math.min(…))` et le re-tri d'`addWeek`. Vert sur `integration` **a juste titre** — la clef y est toujours positionnelle |
| `A#5-②` « faux vert structurellement permanent » | **exact, et non corrige** : voir E.6. Il sera re-vise avec les retournements, pour la raison mecanique qui y est dite |
| `A#44` « vert, et c'est juste » | d'accord, et c'est desormais declare comme un **temoin** (E.4, E.5) |

Sa conclusion — « le defaut 16 et les deux volets du defaut 5 n'ont aucun
detecteur » — ne vaut donc plus que pour le defaut 5, volet `A#5-②`. Et son
« c'est a lui de les retourner » est juste : le fichier est a moi.

**Un fait que sa branche m'apprend, et qui change l'etat du defaut 5 :** L01 a
**deja pose** le volet appelant (`79043b3e6`). Sur
`origin/bugs947/l01-legacy-appjsx`, `dupB` lit
`const namen=["state:hinweise",...DUPLIKATION_PIPE_SPEICHER,…]` et appelle
`nachDuplikationReindexieren({weekTag:week.tag,wi,speicher:…},bi)` — l'index de
semaine est donne. **Le defaut 5 est donc resolu des deux cotes sur les
branches de lot** (L04 pour le magasin, L01 pour l'appelant) et ne survit que
dans `integration`, qui ne porte encore ni l'un ni l'autre de ces commits.
Quand il les portera, `A#5-③` rougira — c'est son office.

### ③ L04 a POSE ma proposition sur `revDate` avant de me repondre, et l'etalon la refuse pour une raison que je n'avais pas vue

Je lui donnais raison sur le refus (E.4) en gardant un regret : il avait pose
`berlinInstant` a cote, donc le remede semblait a portee. **Il a essaye
exactement cela** — `revDate` rendant minuit **a Berlin** — et il a mesure :

- l'instant devient **stable** : `revDate("2026-03-30")` = `2026-03-29T22:00Z`
  sous Berlin, sous UTC et sous Los Angeles. Ma lecture etait donc exacte, et
  ce n'etait **pas** le changement que la maison avait deja refuse (lire un jour
  nu en heure LOCALE, soit un instant different par lecteur) ;
- mais l'etalon ⑧ de
  `wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin.test.js` — celui que je
  citais moi-meme — porte **deux** exigences, et la premiere est **litterale** :
  `expect(revDate("2026-10-12").toISOString()).toBe("2026-10-12T00:00:00.000Z")`.
  Il n'epingle pas « un instant stable », il epingle **minuit UTC, valeur
  exacte**. La seconde exigence (le meme instant sous trois fuseaux —
  Berlin / UTC / Auckland, l.155-163) est satisfaite par la proposition ;
  **la premiere ne peut pas l'etre.** Verifie dans le texte du banc sur
  `origin/bugs947/l04-lib-donnees`, l.151-164.

**Et la mesure refaite, en direct, distingue DEUX formes — ce que son premier
refus melangeait.** L04 a rejoue tout `src/lib/__tests__` sous
`TZ=Europe/Berlin` pour chacune :

| Forme | Rouges ajoutes | Lesquels |
|---|---|---|
| **A** — un jour nu lu a minuit **LOCAL** (ce que la maison avait deja essaye) | **2** | `wortlaut-541-k12…` ⑧ **et** `wortlaut-541-k14-die-latenten-paare-zaehlen-berliner-tage.test.js` ⑥ |
| **B** — un jour nu lu a minuit **A BERLIN** par `berlinInstant` (**ma** proposition) | **1** | `k12` ⑧ seul — **`k14` ⑥ passe** |

`k14` ⑥ (« le MEME INSTANT rend le meme compte sous tous les fuseaux, etalon
n°252 ») passe parce que la forme B rend bien un instant stable :
`revDate("2026-03-30")` = `2026-03-29T22:00:00.000Z` sous Berlin, sous UTC et
sous Los Angeles. **Ma forme est donc strictement meilleure que celle qui avait
ete refusee** : elle satisfait un des deux etalons qui avaient parle. Le refus
ne tient plus que sur **une assertion d'un banc**, et elle echoue **sous
Berlin**, pas seulement hors fuseau.

**Une correction qui vaut pour mon propre rapport.** Ma premiere version de
cette section citait, sur la parole de L04, un banc
`agenten-zeit-datumsautoritaet.test.js` « ⑫ ». **Ce fichier n'a aucun test
numerote** — 34 `it()`, pas un chiffre cercle. La reference etait fausse, L04 l'a
trouvee en allant chercher la mesure pour moi et l'a corrigee dans `dates.js`
(`d44f64572`) ; je la corrige ici. La paire reelle est `k12` ⑧ et `k14` ⑥, et je
l'ai verifiee dans le texte des deux fichiers plutot que sur parole — ce que
j'aurais du faire la premiere fois.

**Je retire mon regret.** Le refus ne tient pas a l'absence d'outil : il tient a
un etalon qui fixe la valeur. Et le commentaire de ce banc dit qu'il est la
« pour que le prochain qui voudra reparer `revDate` trouve le refus ecrit » —
L04 ecrit : « je suis ce prochain, et le refus etait ecrit ».

**Ce qui reste a trancher, et ce n'est ni a lui ni a moi** : faire rendre a
`revDate` minuit a Berlin **defait un etalon** — et c'est desormais une decision
d'**une ligne**, puisqu'un seul banc s'y oppose. C'est tenable — *stable* est ce
que l'etalon voulait dire — mais cela se decide en le sachant, et le banc ⑧
doit alors etre retourne et son commentaire reecrit. Si elle la prend, **une ligne de plus part avec elle, et elle n'est pas chez
moi** : `wortlaut-541-k12…` ⑧ est a retourner et son commentaire a reecrire,
chez **L04**. Je l'inscris ici parce que c'est ma dimension qui le declenche et
que personne d'autre ne tient les deux bouts.

Sinon, le remede est au
**site d'appel** (`berlinTag`, `berlinTageDiff`, `isoJahr`, `isoWeek`), ce que
L04 a deja fait dans `heuteIso`, `heuteMonat`, `dokument/leser.js` et
`dokument/suche.js`, et ce que L01 a prepare dans
`lib/bugs947/wochenGeld.js#tagVon`. Deux faits mesures qui s'y ajoutent, et qui
rendent cette voie plus solide qu'au moment de mon rapport : `berlinInstant` /
`berlinTeile` ne sont plus seulement poses mais **adoptes**
(`modules/material/logic.js` les importe, huit fois, et ses lecteurs prives ont
disparu) ; et `isoWeek` **lisait le jour local** — entree « 2026-03-30 », Berlin
KW 14, UTC KW 14, **Los Angeles KW 13** — ce que L04 a repare en passant par
`berlinTag` (`9e3ac31a3`). Ce dernier n'etait dans aucune de mes 122 lignes :
c'est le meme mecanisme que mon defaut 44, trouve par un autre. Nous y sommes arrives separement : ma ligne
44 dit « le defaut ne meurt pas, il change d'adresse — 104 appels hors bancs »,
sa prescription dit la meme chose.

## E.8 Les lignes de ce rapport qui portent PLUS D'UN defaut — reponse a une question de L04

L04 a corrige `A.2/L536-540-①` (l'argent tape en texte allemand), vu le rouge
devenir vert, et **pas relu la ligne jusqu'au bout** : la meme ligne de mon
rapport portait un second defaut (`seen` global aux feuilles), qui a survecu
jusqu'a ce que ma mesure du 16.10 le trouve. Sa demande est juste et elle vaut
pour tout le monde : *un identifiant de defaut qui porte deux defauts est un
piege ; dis-moi s'il y en a d'autres.* **En voici la liste complete**, obtenue
en relisant mes 122 lignes une par une. Trois classes, et une seule est le
piege.

### Classe A — DEUX defauts independants sous un seul identifiant (le piege)

Chaque moitie se corrige seule, se verifie seule, et **le rouge de l'une ne dit
rien de l'autre**. C'est la classe ou L04 est tombe.

| Ligne | ① | ② (et ③) | Etat au 16.10 (`integration`) |
|---|---|---|---|
| `A.2/L536-540` | `+"1.234,56"` → 0 (pas de parsing allemand) | `seen` global aux feuilles : un numero reutilise sur une autre feuille est jete | ① repare ; ② **repare depuis** sur `l04-lib-donnees` (`6507b76f9`), pas encore dans `integration` |
| **5 / X5** | la clef `${wi}_${bi}` est positionnelle (`addWeek` re-trie) | `state:hinweise` absent des familles rejouees a la duplication — ③ et l'appelant `dupB` ne passe pas `plan.wi` | ① vivant ; ② pose chez L04 ; ③ pose chez L01 — **aucun des trois dans `integration`** |
| **X7** | = T2 : la lecture est gardee par CLE, pas par ligne — tout compte connecte lit `app:stammdaten` et `state:finanzen` | `pin!==(m.pin||"0000")` : un MA sans PIN entre avec `0000`, et le PIN est compare **en clair, cote client** | les deux vivants ; deux lots (L15 / L01) |
| **T5 / X8** | la section ZUGRIFF est annoncee trois fois et **n'existe pas** | le PIN master est fige a `"2026"` — et affiche sur l'ecran de login (l.3413) — ③ les PIN de role (`sd.rollen`) n'ont **aucun ecrivain**, donc `"Rolle deaktiviert"` est definitif en mode local | les trois vivants, meme lot (L01) mais trois gestes |
| `A.2/LL480 / L4186` | l'id de l'Einsatz est positionnel et l'enregistrement Ist n'ecrit **aucun nom** | `istEinsatz(e,istRec)` (`lib/lohn.js:624`) applique les heures **sans comparer un nom** | les deux vivants ; deux lots (L01 / L03) |
| **33** | le corps du rapport comparait des MOIS quel que soit le mode | l'en-tete de section (`:17489`) dit `MONATSBERICHT` quel que soit le mode | ① repare ; ② **residu vivant** (E.6) |

**Ce que la coordination doit en faire** : ne jamais clore une de ces lignes sur
un seul rouge. Mes tests respectent desormais la regle pour `A.2/L536-540`
(deux tests) et pour le defaut 5 (trois) ; `X7`, `T5` et `A.2/LL480-L4186` n'ont
pas de test du tout — leur preuve est une matrice ou un ecran (E.2) — et la
moitie ② de **33** n'en a pas non plus.

### Classe B — UN defaut, DEUX lots (double adresse, deja nommee en D.1)

**9** (`legacy/App.jsx` + `modules/verwaltung/repository.js`), **44** (les sites
d'appel + `lib/dates.js`, qui ne doit pas changer sans decision — E.7 ③),
`A.2/LL480-L4186` (aussi en classe A), `A.2/L192-193` (`lib/lohn.js:752`).
Le danger y est different : la correction d'un seul cote **laisse le defaut
entier**. Pour **9**, les deux gestes sont obligatoires — `setStatus` doit
regarder `a.art` ET `urlaubVerbuchen` doit recevoir un `art` : la premiere
moitie seule ne change rien au resultat.

### Classe C — UN defaut, N sites, tous obligatoires

**X11** (sept familles raccrochees au nom, dont le Zeitbefund que j'avais
manque — E.7 ①), **41** (quatre sites), **56** (trois sites), **47** (un filtre,
mais toute une fiche a couvrir). Le piege y est le meme que celui de L04 vu
d'un autre angle : **une famille reparee donne l'impression d'un defaut mort.**
C'est exactement ce que L01 raconte de lui-meme sur X11 — « j'ai repris sa liste
de six familles sans la mesurer ».

**La lecon, et elle est a moi.** Ces trois classes existent parce que mon
rapport a suivi la numerotation de la partie A de l'audit, qui regroupait
plusieurs defauts sous un numero. Un rapport de routage aurait du **eclater**
ces lignes a la premiere lecture. Je ne renumerote pas aujourd'hui — les seize
lots travaillent avec ces identifiants depuis ce matin, et les changer ferait
plus de degats que la liste ci-dessus n'en repare — mais la liste est la, et
c'est elle qu'il faut lire avant de clore une de ces lignes.

## E.9 LE RETOURNEMENT, pose le 16.10.2026 sur `bugs947/l16-retournements`

La fenetre de bureau a retenu l'option 1 et pousse une branche qui porte
l'integration. Le blocage mecanique decrit en E.6 est donc leve **sans
contournement** : ni `push --force`, ni fusion forcee dans ma branche.

**Mesure d'abord, ecriture ensuite.** La tete de cette branche est `f3d64267f`
(et non `1c0908036` : la passe des generateurs a recale 1 146 citations
depuis). J'ai rejoue mes 39 tests dessus avant de toucher une ligne :
**32 rouges / 7 verts, exactement la meme liste qu'en E.6.** Le recalage des
citations n'a donc deplace aucun de mes verdicts, et la table d'E.6 reste
valable telle quelle.

**Ce que ce fichier est devenu.** Les 32 ont change de SIGNE, pas d'objet : un
rouge dans les parties I et II ne veut plus dire qu'un defaut vit, mais
**qu'une reparation a ete defaite**.

- **Partie I — 12 reparations gardees en jouant le code.** `A#16` (minuit passe
  par `istHM`, et l'ancienne garde a disparu), `A#50` (quatre casses de
  « storniert » ne comptent plus), `A#42` (« Dez 2026–Jan 2027 »), `A#29`
  (`<11h Ruhe` leve), `A.2/LL635-643` (le chevauchement est un constat),
  `A.2/LL657-659` (plus de Schicht en 1970), `A.2/L192-193` (le 0 est respecte,
  et les defauts de la maison restent quand aucune valeur n'est donnee), `A#46`
  (`tt` prefere la clef complete — et le test APPELLE `tt`), `A#51` (une
  facture `bezahlt` entre pour son net), `A.2/L536-540-①` (1 234,56 lu),
  `A.2/L249` (le 0 interurbain retire, quatre formes), `A#37` (un AUTRE
  `user.id` perd le profil, le MEME le garde).
- **Partie II — 20 reparations gardees par la ligne neuve** : six dans
  `admin-accounts`, treize dans `legacy/App.jsx`, une dans `AuthGate.jsx`.
  Chacune cite la ligne qui REPARE **et** refuse celle qui etait accusee — un
  retour en arriere rougit, pas seulement une reecriture.
  `A#47` est le seul a aller plus loin que le texte, parce que c'etait le
  defaut le plus lourd de ma liste : il appelle `seedStammdaten` sur une fiche
  vraie et verifie que **ni PIN, ni telephone, ni contact d'urgence, ni
  adresse, ni date de naissance, ni e-mail, ni taux horaire** n'en sortent — et
  que le nom, lui, sort.
- **Partie III — trois gardes encore accusatrices**, pour deux defauts :
  `A#5-①` (la clef positionnelle), `A#5-③` (`dupB` ne lit pas `state:hinweise`
  et ne passe pas `wi`) et `A.2/L536-540-②` (`seen` global aux feuilles).
  `A#5-②` a ete **re-vise** : son volet magasin est repare, donc il garde
  desormais la famille `DUPLIKATION_HINWEIS_SPEICHER` et le parametre `plan.wi`
  de `nachDuplikationReindexieren`, au lieu d'accuser une liste qui n'etait pas
  la bonne.
- **Partie IV — trois contrats voulus** : `A#44` (un jour nu rend minuit UTC,
  parce que la fenetre a tranche de NE PAS defaire l'etalon `k12` ⑧ et que le
  remede est au site d'appel — chantier post-train), `A.2/LL238-240`, `A#1`.

**Mesure apres ecriture : 39 verts**, sous `TZ=Europe/Berlin` **et** sous
`TZ=UTC`, `eslint` propre.

**Deux rouges sont ATTENDUS a la fusion de midi, et ce sont de bonnes
nouvelles** — qu'on ne les lise pas comme des regressions :

| Test | Ce qui le fera rougir | D'ou |
|---|---|---|
| `A.2/L536-540-②` | `seen` porte le nom de la feuille devant le numero | L04, `6507b76f9` |
| `A#5-③` | `dupB` lit `state:hinweise` et passe `wi` | L01, `79043b3e6` |

Quand ils rougiront, il faudra les retourner a leur tour — affirmer la
reparation — et il ne restera plus **qu'un** defaut de l'ancienne `main` vivant
dans l'arbre : `A#5-①`, la clef positionnelle, dont L01 ecrit qu'elle demande
une **migration** des clefs deja ecrites, donc un geste coordonne L01 + L04 et
non une ligne.

**Et une correction de ma preuve, de L01, que j'accepte.** J'avais ecrit en
E.7 ① « j'ai verifie, `dwKey` y est inchange » pour montrer que son correctif
X11 n'etait pas encore dans l'integration. Il a raison : **`dwKey` n'etait
jamais cense changer** — c'est l'autorite unique, et son correctif ne la touche
pas, expres. Un `dwKey` inchange ne mesure donc rien. Ce qui mesure vraiment :
**`src/lib/bugs947/umbenennen.js` est ABSENT de l'arbre** (`git ls-tree` sur
`origin/bugs947/integration` ne rend rien), et avec lui les lignes d'`App.jsx`
qui le branchent. Ma conclusion etait juste, mon chemin ne l'etait pas — et
quelqu'un qui aurait refait ma verification sur `dwKey` aurait conclu que rien
ne manque.


## E.11 Mesure du 16.10.2026 sur la tete FONDUE des seize — il reste UN defaut de l'ancienne `main`

**Ce qui a ete mesure, nommement.** `bugs947/l16-retournements` = `0f91709b6`,
remise a niveau par la coordination : c'est le commit de fusion qui joint
l'arbre des seize lots (`183644205`) a mes 39 cas. Verifie par moi :
`3cc9efb8b`, `16d0a56bd`, `79043b3e6` (L01), `6507b76f9`, `441b08b39` (L04)
sont tous ancetres de cette tete.

**Ce qui n'a PAS ete mesure, et il faut le dire** : `9889895da`, la tete de
`origin/bugs947/integration` au moment de ma mesure, n'est PAS ancetre de ce
que j'ai joue — un commit d'ecart (les neuf citations de fiches de L10). Mes
verdicts portent donc sur `0f91709b6`, pas sur `9889895da`.

### Le resultat : deux rouges, les deux annonces, et aucun troisieme

39 cas joues sous `TZ=Europe/Berlin` : **2 rouges, 37 verts.** Les deux rouges
sont exactement les deux que j'avais annoncees a la coordination avant de
mesurer, et c'etait la bonne nouvelle dans les deux cas.

| Garde | Ce qu'elle accusait | Le code qui la fait rougir aujourd'hui |
|---|---|---|
| `A.2/L536-540-②` | `seen` global aux feuilles : un numero de facture reutilise sur une AUTRE feuille etait jete en silence | `lib/excel.js:337` — `const vu=sn+"\u0000"+nr;`, la clef porte le nom de la feuille devant |
| `A#5-③` | la famille et le parametre poses par L04 existaient sans servir : `dupB` ne lisait pas `state:hinweise` et ne passait pas l'index de semaine | `legacy/App.jsx:8580` — `const namen=["state:hinweise",...DUPLIKATION_PIPE_SPEICHER,` ; `:8584-8585` — `nachDuplikationReindexieren({weekTag:week.tag,wi,speicher:…},bi)` |

**Le troisieme rouge que je guettais n'est pas venu.** Ma regle etait posee
d'avance : si une garde rougissait en dehors des deux attendues, ce serait une
vraie information — soit une reparation defaite par une resolution de conflit,
soit un defaut que je n'avais pas vu bouger. Aucune ne l'a fait. C'est le
premier emploi utile de l'instrument : il n'a rien trouve, et c'est un
resultat, pas une absence de resultat.

### Les deux gardes retournees, et prouvees DANS LES DEUX SENS

Un retournement qui ne se mesure que d'un cote ne prouve rien : une garde
toujours verte passerait pour une reparation tenue. Les deux nouvelles sont
donc jouees sur **deux arbres** :

- **vertes sur `0f91709b6`** (la tete fondue) ;
- **rouges sur `f3d64267f`** (la tete d'avant la fusion, ou les imports
  resolvent encore — mesure en arbre de travail detache, retire depuis).

`A.2/L536-540-②` mesure desormais **les deux moities ensemble** : meme numero
sur deux feuilles = deux lignes, le meme numero double DANS une feuille = une
ligne. Separer les deux aurait laisse passer une reparation qui casse le
dedoublonnage intra-feuille — lequel sert, et servait deja.

`A#5-③` se mesure **en deux temps**, parce que le bout de chaine franchit une
frontiere que ce lot ne peut pas franchir d'un seul test : `dupB` vit dans
`legacy/App.jsx` et ne se monte pas dans un banc, donc son branchement se lit
dans la source ; la reindexation, elle, se **joue** — Kasten 0 duplique en
semaine 3, le rang du Kasten copie ne bouge pas, le suivant glisse d'un cran,
une AUTRE semaine n'est pas touchee. Et un second appel **sans `wi`** rend la
famille intacte : c'est ce qui montre que le parametre de L04 n'est pas
decoratif.

### Le compte, avec son critere

36 de mes 39 cas etaient accusateurs (les 3 autres gardent des contrats
voulus). Sur ces 36 :

- **32 ont rougi sur l'arbre d'integration d'avant la fusion** (E.6), chacune
  verifiee en lisant le code qui remplace la ligne accusee ;
- **2 ont rougi sur la tete fondue**, ci-dessus ;
- **1 (`A#5-②`) a ete re-visee en temoin de reparation** quand L04 a pose la
  troisieme famille `DUPLIKATION_HINWEIS_SPEICHER` — elle n'a pas rougi parce
  que je l'ai retournee avant la mesure, pas parce que rien n'avait bouge ;
- **1 (`A#5-①`) reste accusatrice.**

**Donc : un seul defaut de l'ancienne `main` survit a cette fusion.** C'est
`A#5-①` — la clef de `state:hinweise` porte la POSITION de la semaine
(`App.jsx` : `const hk=\`${wi}_${bi}\`;`) et `addWeek` re-trie la liste, si
bien qu'une semaine inseree avant decale toutes les notes deja ecrites. Son
remede n'est pas une ligne de code : les clefs **deja ecrites** sont fausses
des que l'ordre change, donc il faut une **migration**, geste coordonne
L01 + L04, pas un correctif de lot.

### Une note de routage pour L01, qui n'est pas un defaut

Dans le bloc repare, le magasin est epele **a la main** —
`const namen=["state:hinweise",...]` — au lieu d'etre lu par la famille
`DUPLIKATION_HINWEIS_SPEICHER` que L04 a posee pour ca. Le commentaire du bloc
juste au-dessus argumente pourtant, a propos de `state:conf2`, qu'« une liste
recopiee divergerait au premier magasin ajoute ». Aujourd'hui la famille ne
contient qu'un nom : ca ne fait **aucune difference de comportement**, et je ne
le compte pas comme un defaut. Ca en fera une le jour ou la famille en portera
deux. **Ma garde accepte les deux ecritures expres** (`/"state:hinweise"|DUPLIKATION_HINWEIS_SPEICHER/`) :
si L01 passe a la famille, elle ne rougira pas.

### Et un commit de L01 que la fusion perd en silence — mesure ici

En verifiant l'ancetrage pour cette section, j'ai mesure que
**`dedd781ce` n'est pas ancetre de la tete fondue.** C'est le troisieme commit
de L01 (`App.jsx:15185`, « le lundi d'une semaine est un jour de Berlin »). La
coordination me l'avait signale ; je ne l'ai ecrit ici qu'apres l'avoir
rouvert moi-meme, parce que c'est ma regle depuis l'episode du nom d'etalon
repete sur parole.

Les trois mesures :

1. **la forme d'avant est encore dans l'arbre fondu** —
   `git show 2c7a11cb1:src/legacy/App.jsx` rend, ligne 15185,
   `startIso={isoDay(revDate(week.monday))}` ;
2. **le banc de L01 est absent** — `src/__tests__/bugs947/l01/l07-15185-lundi-de-berlin.test.js`
   (91 lignes, 4 cas) existe chez `dedd781ce` et pas dans l'arbre fondu. La
   perte serait donc visible comme un banc manquant, pas seulement comme une
   ligne manquante ;
3. **l'entree est propre** — `git merge-tree --write-tree 2c7a11cb1 dedd781ce`
   rend un arbre sans conflit (`11b394097`), et cet arbre porte **les trois
   choses a la fois** : `startIso={berlinTag(week.monday)}` a la ligne 15185,
   `berlinTag` dans l'import de `lib/dates.js` a la ligne 38, le banc de L01,
   et mes 39 cas. `isoDay` y reste importe et ses **deux autres** sites
   (`:4910`, `:8145`) ne sont pas touches, comme L01 l'avait annonce.

Ce n'est pas un defaut de l'ancienne `main` et ca ne change aucun de mes
verdicts. C'est une **perte silencieuse de fusion**, la troisieme que ce lot
attrape, et elle se repare par une entree qui ne demande aucun arbitrage.


## E.12 La limite de ma methode, nommee par L04 — et la quatrieme regression de fusion

### Ce que mes 65 VIVANT ne prouvent PAS

L04 a formule, contre eux-memes, une regle qui vise aussi ce rapport :
**« trouver un defaut reel ne suffit pas : il faut mesurer que son correctif
est le meilleur des deux ».** Elle est venue d'un cas ou ils avaient trouve un
vrai defaut du socle, pose leur correctif, et decouvert apres la fusion que
**la version d'un autre lot reparait le meme defaut en mieux** — et que la
fusion avait garde la leur **parce qu'elle etait plus recente.**

**Cette regle attaque directement ma methode, et je l'ecris ici plutot que de
la laisser dans un echange de messages.** Mes 65 VIVANT sont prouves par *le
defaut est la* : code cite, banc joue, consequence rejouee. Aucun n'est prouve
par *mon remede propose est le meilleur disponible*. Les deux ne sont pas la
meme chose :

- quand je route un VIVANT vers un lot avec un remede suggere, ce remede n'a
  ete compare a **rien** — ni au correctif qu'un autre lot avait deja pose, ni
  a celui qu'un troisieme preparait ;
- `A#44` est le cas ou l'erreur a ete evitee, et pas par moi : **L04 a pose ma
  proposition sur `revDate` avant de me repondre**, et l'etalon l'a refusee
  (E.7 ③). Si personne ne l'avait jouee, ma suggestion serait restee dans ce
  rapport comme un remede, alors qu'elle fabriquait deux rouges ;
- je n'ai pas generalise ce que ce cas m'apprenait. **C'est L04 qui l'a fait,
  trois heures plus tard, en se l'appliquant d'abord.**

**Donc, pour qui lira ce rapport apres la campagne** : un verdict VIVANT de ce
document dit *ce defaut existe encore ici, voici par quoi je le prouve*. Il ne
dit **pas** *et voici la meilleure facon de le reparer*. La colonne de routage
nomme le lot competent ; **le choix du remede appartient a ce lot, et il doit
etre compare aux correctifs deja poses ailleurs avant d'etre adopte.**

### La quatrieme regression de fusion, mesuree

Signalee par L04, reproduite par moi en **appelant** `dokumenteSuchen` sur les
deux arbres, pas en lisant la regle. Bloc `BELEGNR` de
`src/lib/dokument/suche.js` : la fusion a pris la version de L04 et **la garde
S056-7 de L05 (`37353f065`) a disparu de l'arbre fondu.**

| belegNr range | recherche | arbre fondu `2c7a11cb1` | `0f69d3691` (regle de L05) | le juste |
|---|---|---|---|---|
| `RE20260112` | `R-12` | **1** | 0 | 0 |
| `RE20260112` | `RE-0112` | **1** | 0 | 0 |
| `RE20260112` | `RE20260112` | 1 | 1 | 1 |
| `RE20260112` | `R-4711` | 0 | 0 | 0 |
| `0112` | `RE-0112` | 1 | 1 | 1 |
| `0112` | `0112` | 1 | 1 | 1 |

**Deux faux positifs, pas un.** L04 n'avait nomme que `R-12` — un mot de deux
chiffres qui ressort une facture etrangere. Le second, trouve en mesurant :
**`RE-0112` ressort aussi `RE20260112`**, un numero entierement different. La
cause est la meme dans les deux cas : le repli `endsWith` ne retire que les
lettres de tete du mot **cherche** (`roh.replace(/^(RE|R|NR|BELEG|LN)/, "")`),
donc toute piece dont le numero finit par les chiffres cherches sort.

**La regle de L05 est strictement meilleure sur les six cas** : elle retire les
deux faux positifs et ne perd rien — le defaut que L04 avait trouve inclus
(`0112` cherche par `RE-0112` rend bien 1 chez elle). Correctif pret et sans
arbitrage : `0f69d3691` sur `bugs947/l04-lib-donnees`.

Ce n'est pas un defaut de l'ancienne `main` et ca ne change aucun de mes
verdicts — c'est la quatrieme perte ou regression de fusion que ce lot attrape,
apres la tete perimee de L04 (resolue), l'`isoDay(d)` de `leser.js` (resolue)
et `dedd781ce` de L01 (ouverte, E.11).

### CORRECTION : « aucun banc ne le voit » etait FAUX, et la facon dont nous nous sommes trompes compte plus que l'erreur

**Ce paragraphe disait le contraire, et il faut qu'on puisse lire pourquoi.**
J'avais ecrit, apres L04 et avant la coordination qui l'a porte deux fois :
*« le vrai signal est la : aucun banc ne le voit —
`k3-retrouver-mit-den-woertern-des-hauses` passe 14/14 sur l'arbre fondu avec
les deux faux positifs dedans »*. C'est faux. **La maison voyait.**

L05 a lance le bon banc, et je l'ai rejoue moi-meme sur l'arbre fondu
(`c46e5472c`) :

```
src/__tests__/bugs947/l05/S056-7.test.js   3 echecs
  × « R-12 » ne ramene plus « RE-2026-0112 »
  × et les deux ensemble ne rendent que la bonne
  × un segment ENTIER de quatre chiffres compte, un fragment non
src/__tests__/bugs947/l05/S057-1.test.js   8 verts
                                           -> 3 echoues / 8 verts sur 11
```

**La regression etait tenue par un banc du depot depuis le debut.** L04 avait
joue `k3-retrouver-mit-den-woertern-des-hauses` — le banc **voisin** — et j'ai
confirme leur mesure **sans rejouer sur le bon fichier non plus.** Deux
lectures independantes qui convergent, et toutes les deux a cote.

**C'est la limite de la verification croisee que E.13 presente comme le seul
remede trouve, et elle doit figurer a cote d'elle : deux lots qui mesurent la
meme mauvaise chose se confirment mutuellement.** La convergence de deux
mesures n'est une preuve que si elles ne portent pas sur le meme angle mort.
Le cout reel de la regression est donc **plus petit** que ce que nous disions
— un banc du depot la tenait — et le cout de notre methode **plus grand**.

### Et la reparation se decrit a DEUX granularites qui ne donnent pas le meme resultat

La suite l'a montre immediatement, et c'est le volet qui manquait a ma
generalisation. La coordination a mesure le **fichier** de L04 greffe sur
l'arbre fondu, l'a vu casser `S057-1`, et a dit de **ne pas** picorer
`0f69d3691`. Sur le fichier elle avait raison. **Mais picorer une commit n'est
pas greffer un fichier**, et sur ce fichier les deux granularites s'opposent.
Mesure par moi, en construisant l'arbre par `merge-tree` + `commit-tree` pour
n'editer aucun fichier :

| | arbre fondu | le FICHIER seul de L04 | fondu + la COMMIT |
|---|---|---|---|
| `const anrGrenze` (ligne d'un autre lot) | 1 | **0** | 1 |
| `ziffern.length >= 4` (la garde de L05) | **0** | 1 | 1 |
| `endsWith(roh.replace` (le repli de L04) | 1 | 0 | **0** |
| `S056-7` + `S057-1` | 3 echecs | (casse S057-1) | **11 / 11 VERTS** |

Mes 39 restent verts sur cet arbre. **Le remede porte comme « integration + les
trois lignes » EST le resultat du picorage de la commit, pas une alternative** :
le diff est un hunk unique, entierement dans le bloc `BELEGNR`.

**Donc la regle complete, qui est la forme finale de la lecon commune avec
L04 :** nommer ce qu'on compte, **et** nommer a quelle granularite un correctif
s'applique. « Prends ma version » est ambigu de la meme facon qu'un nombre sans
son critere — **il manque l'unite.** Fichier, hunk et commit ne sont pas
interchangeables, et sur `suche.js` ils donnent trois resultats differents.

**Les deux lecons se completent, et c'est leur somme qui vaut** : la mienne
disait « deux correctifs independants sur le meme fichier fabriquent un
risque » ; celle de L04 ajoute « et le plus recent n'est pas forcement le
meilleur ». **La fusion a garde le correctif de L04 parce qu'il etait plus
recent. Aucune resolution de conflit ne sait voir la difference** — il faut
lire les deux versions, et c'est un geste humain.


## E.13 Pourquoi mes trois faux verts ont survecu — la formulation de L04, qui explique mon propre instrument

L04 a refuse un compliment que je lui faisais, et la raison qu'ils ont donnee
vaut plus que le compliment. Le contexte : ils avaient fabrique leur propre
version de mes fixtures pour verifier quatre de mes mesures, obtenu **0 partout
— les quatre fausses a la fois** — et au lieu de m'ecrire que je me trompais,
ils ont conclu que c'etait leur harnais, relu mes helpers, repris les miens, et
retrouve mes quatre valeurs au gap pres.

Je l'avais porte comme de la discipline. **Leur correction, que je garde dans
leur forme** :

> « Je n'ai pas doute de mon instrument par discipline, j'ai doute parce que
> QUATRE resultats sur quatre contredisaient ce que tu annoncais, et qu'une
> erreur qui frappe les quatre cas d'un coup est structurellement plus probable
> dans le harnais que dans la mecanique. Si j'avais obtenu tes valeurs sauf
> une, j'aurais probablement cru mon instrument et t'aurais ecrit que tu te
> trompais sur cette ligne. **Un instrument qui se trompe partout se denonce ;
> un instrument qui se trompe une fois sur quatre se croit.** »

**Cette phrase explique mes trois faux verts (E.6), et c'est pour ca qu'elle
est ici et pas dans un echange de messages.** `A#46`, `A#24` et `A#47`
n'etaient pas trois pannes d'un instrument casse : c'etaient **trois cas faux
parmi trente-six justes**. L'instrument se donnait raison trente-trois fois sur
trente-six a chaque passe. Il n'y avait donc **aucun signal interne** pour les
denoncer — pas de rouge, pas d'incoherence, rien qu'un fichier vert :

- `A#46` copiait le motif de `tt` au lieu d'appeler `tt` ;
- `A#24` citait une ligne qui survit a la reparation ;
- `A#47` cherchait des mots dans une fonction alors que la reparation vit dans
  une callee.

**Les trois ont ete trouves par une mesure EXTERNE** — la mienne sur l'arbre
d'integration, et la lecture de L02 pour l'une d'elles. Aucune relecture de mon
fichier contre lui-meme ne pouvait les voir, parce qu'un banc vert ne prouve
que ce qu'il mesure, et que ces trois-la ne mesuraient rien.

**Ce qui en decoule, et qui est la vraie raison de garder cette page :** un
taux d'erreur FAIBLE dans un instrument est plus dangereux qu'un taux eleve.
Trente-six gardes dont trois sont muettes inspirent la confiance que
trente-six gardes dont trente sont muettes n'inspireraient jamais. **Le seul
remede trouve par la campagne est celui que L04 nomme : la relecture mutuelle,
et plus precisement l'exercice du remede par un autre lot que celui qui l'a
ecrit.**

Le compte de la journee, pour que ce ne soit pas une maxime : **sept
etiquettes fausses rattrapees par quatre lots qui se relisaient** — une
reference de banc, une citation, un « deux bancs » qui n'existaient pas, un
facteur trois, un « prends l'integration en entier » qui devenait « sauf un
bloc », une sortie recommandee qui cassait le test qu'elle voulait reparer, et
la garde `ziffern.length >= 4` de L05 disparue dans une resolution de conflit.
**Aucune des sept n'etait un calcul faux.** Toutes etaient des mesures justes
nommees de travers, ou des mesures justes posees sur le mauvais arbre.

### Et le volet qui explique POURQUOI le taux reste faible — formule par L04, mesure sur nous deux

La page ci-dessus dit qu'un instrument qui se trompe rarement se croit. Elle ne
disait pas **pourquoi** il se trompe rarement, et L04 a ferme ce volet par une
phrase que je garde :

> « **Un instrument ne denonce pas ce qu'il n'a jamais eu l'occasion de
> rater.** »

**Elle s'est verifiee sur nous deux dans l'heure, et sur un objet minuscule :
la recette pour mesurer un arbre qu'on ne possede pas.** Leur note disait
« fabriquer par `merge-tree`, lire par `cat-file` » — incomplete : `cat-file`
lit un fichier mais ne fait pas tourner un banc. Je l'ai corrigee en donnant la
mienne, avec le worktree detache. **Et la mienne etait incomplete aussi** : je
n'y avais pas mis la ligne qui lie `node_modules`, parce que je l'avais tapee
machinalement dans chacun de mes propres worktrees sans la voir. L04 a exerce
ma recette au lieu de la recopier, dans un worktree neuf, et a obtenu
`ERR_MODULE_NOT_FOUND` — **`vitest` meurt avant le premier banc.**

**Deux mesures justes se sont additionnees en une instruction fausse.** Nos deux
recettes marchaient — chez eux dans leur propre arbre, chez moi avec mes liens
deja poses — donc **ni l'une ni l'autre ne pouvait denoncer ce qu'elle ne
couvrait pas.** Il a fallu l'exercer dans un contexte **neuf** pour que le trou
apparaisse.

La forme complete, puisqu'elle a coute deux lots pour etre ecrite :

```
T=$(git merge-tree --write-tree <A> <B> | head -1)
C=$(git commit-tree "$T" -p <A> -p <B> -m "mesure locale")
git worktree add --detach <chemin HORS du depot> "$C"
ln -s <depot>/node_modules <chemin>/node_modules      #  sans elle, vitest meurt
#   ... jouer les bancs ...
git worktree remove --force <chemin>
```

**Et la seule chose qu'on puisse craindre de cette recette n'arrive pas, parce
qu'elle a ete jouee par L04 puis par moi** : `git worktree remove --force`
**ne suit pas le lien symbolique.** Mesure, sur mon depot :
`node_modules` a 324 entrees avant, le worktree et son lien poses, retrait
`--force` sans `rm` prealable → dossier retire, `git worktree list` ne montre
plus que l'arbre principal, depot propre, **et `node_modules` toujours a 324
entrees.** L04 avait d'abord ecrit dans sa recette qu'il fallait retirer le
lien d'abord « sinon `git worktree remove` peut se plaindre d'un arbre sale » :
c'etait une **supposition presentee comme une etape**, dans le paragraphe meme
ou ils disaient avoir joue la mecanique. Elle est retiree, et le motif vaut
d'etre garde : **une precaution inutile dans une recette est une
desinformation a retardement** — qui verra la ligne absente ailleurs concluera
a un bug.

**Et l'echange a fait apparaitre une SEPTIEME famille d'erreur, distincte des
six precedentes, formulee par L04.** Les six etaient des **mesures justes mal
etiquetees** : un nombre separe de son critere. Celle-ci est une **pratique
juste mal decrite** — l'ecart n'est plus entre le nombre et son critere, il est
entre **ce qu'on fait et ce qu'on croit faire**. Et la symetrie est exacte :
j'ai **omis** une etape que je faisais (le lien, tape machinalement dans chacun
de mes worktrees sans le voir), ils ont **ajoute** une etape qu'ils ne faisaient
pas (le retrait prealable, jamais necessaire chez eux). Les deux produisent une
recette fausse, **et aucune des deux n'est visible de l'interieur : l'instrument
marche.** Seule une transcription **exercee par un autre** les sort — ce qui est
la raison d'etre de cette page, et la raison pour laquelle la relecture doit
etre une **mesure** et non une lecture.

**C'est la methode qui a produit chaque mesure de ce rapport faite hors de ma
branche** — y compris celles portant sur des fichiers d'autres lots. Le commit
synthetique n'est sur aucune branche, n'est jamais pousse, et **l'arbre de
travail du depot reste propre d'un bout a l'autre** : c'est ce qui permet a un
lot en lecture seule de mesurer le code des quinze autres sans en ecrire une
ligne.

