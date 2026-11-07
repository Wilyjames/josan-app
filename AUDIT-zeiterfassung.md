# AUDIT Zeiterfassung / Zeitbefund / Abwesenheit — LAUF 4

- Cible : prod `a1f95e4a4` (train 22). Auditeur adverse, lecture seule, PGlite/données inventées.
- Bancs : `bancs/` — à copier dans `src/__tests__/auditzf/` d'un checkout, lancer avec
  `TZ=Europe/Berlin npx vitest run src/__tests__/auditzf/<banc>`.

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| ZF-06 | **BLOQUANT (paie fausse, heures attribuées à un autre)** | `src/legacy/App.jsx:9466-9478` (`delPersonenZeile` : `pers.splice` puis renumérotation), `src/legacy/App.jsx:8562-8566` (duplication de Kasten : même liste sans `state:ist`), `src/lib/schichtSpeicher.js:13` (`DUPLIKATION_SCHICHT_SPEICHER` = conf2 + durchfuehrung seulement), clé positionnelle `src/lib/woche.js:813` | Effacer une ligne de personne d'un Kasten renumérote les confirmations et les constats, PAS `state:ist` ni `state:anwesen` (clé `<semaine>_<bi>_<d>_<pi>`) : l'Ist confirmé de la rangée effacée est payé à la personne qui monte, et chaque rangée suivante hérite de celui du dessus. | `bancs/zf06-zeile-loeschen-ist-rutscht.test.js` (3 rouges, 3 témoins) |
| ZF-01 | **Majeur (paie)** | `src/lib/lohn.js:826` (`istEinsatz`), `:664-700` (`zuschlaegeFuer`), `:1053` (`netMinutes`) | Une Ist-Zeit qui commence de l'autre côté de minuit par rapport au plan est datée du jour du PLAN : les minutes vécues glissent d'un jour, le Sonntags-/Feiertagszuschlag tombe (ou se pose sur le mauvais jour). | `bancs/zf01-ist-nach-mitternacht-verliert-sonntag.test.js` (2 rouges, 1 témoin vert) |
| ZF-02 | **Majeur (saisie perdue + message faux)** | `src/lib/storage.js:2337-2338` (`ausstandSelbstErledigenRoh`), `:2343-2352` (`serverStandHolen`) | Ist saisi HORS LIGNE par un MA : si quiconque a écrit une AUTRE case de `state:ist` pendant la coupure, le rejeu est refusé (42501) et mis au Papierkorb ; la fusion à trois voies n'est jamais tentée. Le MA lit « keine Berechtigung — nicht gespeichert ». | `bancs/zf02-ist-offline-nachsenden.test.js` (PGlite ; ① rouge, ⓪ ② témoins verts) |
| ZF-03 | **Majeur (paie, signal perdu)** | `src/modules/zeitbefund/abrechnung.js:539-549` (`doppelwert`), `src/modules/zeitbefund/repository.js:459-520` (`istSetzen`, aucune cloche) | Ist corrigé et confirmé APRÈS le décompte du Lohn-Manager : la paie reste au décompte (voulu), mais l'écart reste affiché 0 et personne n'est prévenu — l'heure corrigée n'est jamais vue. | `bancs/zf03-ist-nach-abrechnung-still.test.js` (1 rouge, 1 témoin) |
| ZF-04 | **Majeur (paie + cloche absente)** | `src/modules/zeitbefund/components/Zeiterfassung.jsx:370-377` (`istSetzen` : `abgleich` = null, aucune cloche), `src/modules/lohn/components/LohnBereich.jsx:463-468` (ne compte que `st==="offen"`), `src/modules/zeitbefund/logic.js:349-350` (`wasFehlt`), `src/modules/zeitbefund/abrechnung.js` (`istAbweichungFuerLohn` : seulement confirmé) | L'Ist que le Sakra (ou l'Einsatzleitung sans droit de Freigabe) saisit dans la Zeiterfassung n'a ni « ok » ni « offen » : aucune cloche, aucun compteur de clôture ne le voit, le mois ferme et la paie reste au plan. | `bancs/zf04-sakra-ist-unsichtbar-beim-abschluss.test.js` (2 rouges, 2 témoins) |
| ZF-05 | **Majeur (notification perdue)** | `src/modules/abwesenheit/wirkung.js:202-216` (`abwesenheitWirkung` : Krank → seulement `krankImUrlaubWirkung`), appelée par `src/legacy/App.jsx:13281-13330` (`telErfassen`) et `src/modules/zeitbefund/components/Zeiterfassung.jsx:623-650` | Krank saisi par le BUREAU (téléphone / Zeiterfassung), accordé sur-le-champ, sur un jour planifié : aucune cloche à l'Einsatzleitung (le MA qui se déclare lui-même la sonne « kritisch », l'Urlaub accordé aussi). | `bancs/zf05-krank-telefonisch-ohne-einsatzleitung.test.js` (1 rouge, 1 témoin) |
| ZF-m1 | Mineur | `src/modules/abwesenheit/logic.js:673-700` (`abwesenheitUeberschneidung`) | Le garde « un jour ne compte jamais deux fois » compare le nom par `trim().toLowerCase()`, sans réduire les espaces ni lire `maId` ; `deckung.js` et `gleicherName` réduisent. « Anna  Muster » (fiche abîmée, cf. n°320) passe à côté d'un Urlaub déjà accordé. | `bancs/zf-mineurs.test.js` (m1 rouge) |
| ZF-m2 | Mineur (à confirmer par Wilfrid) | `src/modules/lohn/nachweis.js:1165-1173` (`jeTag` : lundi–vendredi seulement) | Krank/Urlaub ne comptent que les jours ouvrés : un Krank un samedi PLANIFIÉ (fréquent sur la voie) n'est ni payé ni compté, alors que le dimanche/samedi travaillé l'aurait été (Entgeltausfallprinzip). Aucune clause du Wortlaut ne tranche. | `bancs/zf-mineurs.test.js` (m2 rouge) |
| ZF-m3 | Mineur | `src/modules/zeitbefund/repository.js:459-480` (`istSetzen` garde `pause`), aucun champ de saisie (grep `pause` dans Zeiterfassung.jsx/PraesenzKontrolle) ; `src/lib/lohn.js:1053` (`netMinutes` applique toujours la règle) | La pause réelle de l'Ist n'est saisissable nulle part et la paie applique toujours la Pausenregel ; le LNW signé (clause 223/24 : « pause réellement déclarée et vérifiée ») ne peut donc jamais porter autre chose que la règle. | recette : grep (aucun `input` de pause) |
| ZF-m4 | Mineur | `supabase/migrations/20260912150000_v10_material_durchfuehrung_tische.sql:811-819` | `ist_zeiten` garde des politiques INSERT/UPDATE « propre ligne » pour le MA, à côté de la porte `app_state` (garde geprüft/ok, trg_15z) : un PATCH REST direct contourne ces gardes ; sans effet sur la paie aujourd'hui (la lecture `kv_tabellen_lesen` retombe sur le KV en cas d'écart), mais `kv_version` posé haut fige la ligne au miroir. | recette PGlite : MA `update ist_zeiten set status='ok', kv_version=1e9` → accepté |
| ZF-m5 | Mineur | `src/modules/abwesenheit/wirkung.js:202-216` | La reprise/annulation d'un Krank accordé ne prévient pas l'Einsatzleitung que la personne redevient disponible (pendant de ZF-05). | recette : `abwesenheitWirkung({vorher: krank, nachher: null})` → 0 cloche |

## ZF-06 — effacer une ligne de personne fait glisser les heures réelles (BLOQUANT, paie)

**Scénario.** Kasten Musterstrecke, mardi 03.11, trois rangées : Anna (pi 0), Bert (pi 1), Carl
(pi 2). Ist confirmés : Anna 07:00–19:00, Bert 07:00–13:00, Carl rien (plan 07–15). Jeudi,
la Disposition efface la rangée d'Anna (mois ouvert, motif saisi) : `pers.splice(0, 1)`.
`nachZeilenLoeschungReindexieren` renumérote `state:conf2` et `state:durchfuehrung`
(Wortlaut 456 ③) mais pas `state:ist` : la clé `2026-11-02_0_1_0` (Anna) désigne maintenant
Bert, `…_0_1_1` (Bert) désigne Carl. La paie lit `istFuer(e)` par `e.id` positionnel :
- **Bert est payé 11 h nettes (07–19, les heures d'Anna)** au lieu de 5,5 h ;
- **Carl est payé 5,5 h (07–13, celles de Bert)** au lieu de 7,5 h ;
- les Zuschläge suivent. `state:anwesen` (présence/absence, motif) glisse de la même façon.
Le commentaire de `schichtSpeicher.js:21-27` affirme que seuls deux magasins portent la rangée ;
`baustelleCascade.js:1840` remappe pourtant déjà `state:ist`, `state:anwesen`, `state:psaq` quand
un BLOC change d'indice — la rangée a été oubliée.

**Même trou à la duplication d'un Kasten.** `w.blocks.splice(bi+1,0,cp)` décale tous les Kästen
suivants ; la réindexation (App.jsx:8562-8566) couvre hinweise, les magasins « pipe » et
durchfuehrung, pas `state:ist`/`state:anwesen` (clé `_<bi>_`). Bert (Kasten 1, Ist 07–13) passe en
Kasten 2 : il retombe au plan (07–15), et la copie insérée en Kasten 1 lit ses heures.

**Banc.** `zf06-…` : 3 témoins verts ; 3 rouges (effacement : Bert lit 19:00, Carl lit 13:00 ;
duplication : Bert lit 15:00).

## ZF-01 — l'Ist après minuit perd le dimanche (Majeur, paie)

**Scénario.** Schicht du samedi 07.11.2026, plan 23:00–07:00. Le MA arrive à 00:15 ;
l'Einsatzleitung saisit l'Ist 00:15–07:00 et le passe `ok`. Le Lohn-Monat paie :
- Plan : NZ 6,5 h, **SZ 6,5 h**.
- Ist : NZ 5,25 h, **SZ 0 h** — les 6,75 h travaillées le dimanche sont lues comme le samedi
  00:15–07:00. Au taux 20 €/h, SZ 50 % : **−62,50 € pour une seule Schicht**.

Cas symétrique : Schicht du dimanche 08.11 planifiée 00:00–08:00, Ist 23:30–08:00 (arrivé la
veille au soir) → lu « dimanche 23:30 → lundi 08:00 » : SZ 0,5 h au lieu de ~8 h, et la
nuit du lundi majorée à tort côté jour.

**Cause.** `istEinsatz` remplace `von/bis` par ceux de l'Ist mais garde `date` = jour du plan ;
`netMinutes(von,bis,datum)` et `gelebteMinuten(base,a,b0)` posent `a` sur `datum` (et `b` sur
`datum+1` seulement si `b<=a`). Aucune règle ne rattache un début d'Ist au jour réellement vécu
quand il franchit minuit par rapport au plan. La durée nette reste juste ; ce sont les
majorations datées (SZ, FZ, et le changement d'heure) qui glissent.

**Banc rouge.** `zf01-…` : témoin plan vert ; « Ist 00:15–07:00 garde son SZ » rouge (0 au lieu
de >6) ; « Ist 23:30(sa)–08:00 » rouge (0,5 au lieu de >7).

### Rejeu du correctif coord/zf01 7546f8b88 (B.zf01)
- `bancs/zf01-ist-nach-mitternacht-verliert-sonntag.test.js` : **3/3 vert** sur coord/zf01.
- **Contre-épreuve rouge** `bancs/zf01-gegenprobe.test.js` (2/2 rouges sur coord/zf01) : la règle
  « écart début Ist/plan > 12 h → ±1 jour » (`istTagVersatz`, lohn.js:825-826) date de la VEILLE une
  Schicht du matin déplacée au soir du même jour :
  - lundi 09.11, plan 07:00–15:00, Ist 19:30–23:30 → **4 h de Sonntagszuschlag** payées à tort ;
  - vendredi 25.12 (férié), plan 06:00–14:00, Ist 18:30–23:00 → **Feiertagszuschlag 0** (lu le 24.12).
  Une heuristique sur le seul début ne peut pas trancher « arrivé après minuit » contre « Schicht
  décalée au soir ». Pistes : ne décaler que si l'Ist RECOUVRE la fenêtre du plan décalée (ou
  si `bis` Ist < `von` Ist franchit minuit dans le même sens que le plan), sinon même jour ; ou
  laisser la saisie dire le jour (champ « Datum » de l'Ist, prérempli au jour du plan).

## ZF-02 — l'Ist hors ligne du MA part à la corbeille (Majeur)

**Scénario.** Chantier sans réseau. Anna (MA) saisit son Ist 06:00–14:30 dans l'app : l'écriture
entre en file (`ausstand:schreiben`, version attendue v2). Pendant la coupure, l'Einsatzleitung
saisit au bureau l'Ist de Bert (autre case de `state:ist`, v3). Anna retrouve le réseau ; au
démarrage, `ausstandBeimStart` → `gesendet: 0`, la saisie est au Papierkorb avec
`verworfenGrund: « Vom Server abgelehnt (keine Berechtigung) — automatisch beiseitegelegt »`,
et l'OfflineLeiste lui dit « keine Berechtigung. Nicht gespeichert ». Le serveur ne porte que
la case de Bert. Anna a pourtant le droit d'écrire sa case (témoin ⓪ en ligne : vert ; même
rejeu SANS écriture concurrente : envoyé, vert). La paie retombe sur le plan.

**Cause (lecture).** `serverStandHolen` rejoue d'abord le blob ENTIER en conditionnel sur la
version lue. Ce blob (vu à v2) ne contient pas la case de Bert : le déclencheur MA
(`app_state_ma_eigene_garde`) le lit comme « le MA supprime la case d'un autre » et lève 42501
avant que la collision de version ne soit constatée. `ausstandSelbstErledigenRoh` prend ce 42501
pour un refus de droit définitif (`verweigertBeiseitelegen`) : `zusammenfuehrenUndSenden`
n'atteint jamais `dreiWegeZusammenfuehren`. Toute clé « karte » écrite par plusieurs mains
(state:ist, et sans doute les autres clés MA à cases) a la même pente.

**Banc.** `zf02-…` : ⓪ témoin en ligne vert ; ⓪ bis vert (EN LIGNE avec la case d'un autre déjà au serveur : la porte « Teil » fusionne — le défaut est propre au REJEU) ; ① rouge (Papierkorb non vide, case d'Anna
absente) ; ② vert : une case geprüft pendant la coupure n'est pas écrasée (le refus protège bien
la Prüfung — mais pour une mauvaise raison).

## ZF-03 — l'Ist corrigé après le décompte est invisible (Majeur, paie)

**Scénario.** 03.11 : plan 07:00–15:00, Ist confirmé 07:00–15:00 ; le 04.11 le Lohn-Manager
décompte 450 min (« wie Ist »). Le 05.11, l'Einsatzleitung apprend que l'homme est resté jusqu'à
19:00 et corrige l'Ist 07:00–19:00, confirmé `ok`. Résultat : la paie reste à 7,5 h (le décompte
gagne — c'est la règle 222) ; `doppelwert` compare l'écart à la proposition ENREGISTRÉE au moment
du décompte (`abrechnung.vorschlagMinuten`, l. 539) : écart **0**, aucun drapeau ; `istSetzen`
n'envoie aucune cloche au Lohn. Les 3,5 h (≈ 70 € à 20 €/h) ne sont jamais revues avant clôture.
Wortlaut 222/223 : la correction « reste lisible à côté de la proposition du système » — ici la
nouvelle proposition n'est confrontée à rien.

**Banc.** `zf03-…` : témoin vert ; « après correction » rouge (ni écart ≠ 0, ni drapeau).

## ZF-04 — l'Ist du Sakra n'est ni décidé ni compté ouvert (Majeur, paie)

**Scénario.** Mardi 03.11, plan 07:00–15:00. Le soir, le Sakra ouvre « Zeiterfassung — mein Team »
et saisit pour Anna 07:00–19:00 (la porte range sa Meldung, EXT-20). `istSetzen` reçoit
`abgleich: abgleichBeimSpeichern(null, …)` = `null` : la case n'a pas de `st`. Ensuite :
- aucune cloche (`Zeiterfassung.jsx` n'appelle aucun `sende` ; seul le `saveIst` du téléphone du MA
  sonne `ist_abweichung`, App.jsx:20618) ;
- la paie reste au plan (450 min) — normal tant que non libéré ;
- la clôture Lohn compte `r.st === "offen"` → 0 → « Ist-Zeiten entschieden ✓ » ;
- la clôture Zeiterfassung (`abschlussHindernis` → `wasFehlt`) ne regarde que la présence des bornes → `erlaubt: true` ;
- le compas Smart (`istAbweichungFuerLohn`) ne lit que les Ist CONFIRMÉS.
Le mois se ferme ; 3,5 h déclarées par le chef de chantier ne sont jamais tranchées.

**Banc.** `zf04-…` : 2 témoins verts (prédicat cité = celui du code ; paie au plan) ; 2 rouges
(compteur Lohn 0 au lieu de 1 ; clôture Zeiterfassung `erlaubt` au lieu de bloquée).

## ZF-05 — le Krank téléphoné au bureau n'alerte pas l'Einsatzleitung (Majeur)

**Scénario.** Lundi 09.11 à 17 h, Anna appelle la Lohnabteilung : malade demain. Le Lohn-Manager
la saisit (« telefonisch gemeldet », ou la ligne « Abwesenheit über einen Zeitraum » de la
Zeiterfassung) ; le rôle peut décider → `status: "genehmigt"`. Anna est planifiée mardi sur la
Musterstrecke. `abwesenheitWirkung` ne fait pour un Krank que `krankImUrlaubWirkung` (cloche
Verwaltung/Lohn si chevauchement d'Urlaub). Aucune cloche `dispo:einsatzleiter` : l'Einsatzleitung
découvre le trou à 06:00 sur le chantier. Le même Krank déclaré par Anna sur son téléphone sonne
`dispo:einsatzleiter` en `kritisch` (App.jsx:19688-19693) ; un Urlaub accordé sur un jour planifié
sonne `urlaub_freigabe` (wirkung.js:86-96). Wortlaut 1428-1433 (« ça vaut TOUT DE SUITE et coule
dans la planification ») et grand scénario n°3 (« Krank → Einsatzleitung = kritisch »).

**Banc.** `zf05-…` : témoin Urlaub vert (la cloche part) ; Krank rouge (0 cloche).

## VERDICTS des correctifs

### ZF-01 v2 — coord/zf01 a53fed10e (B.zf01) : ACCEPTÉ, réserve mineure
- Mon banc zf01 3/3 vert ; contre-épreuve 1 (Schicht décalée au soir) 2/2 vert.
- Contre-épreuve 2 (`bancs/zf01-gegenprobe2.test.js`) 3/4 vert : Ist 23:30–07:30, Schicht décalée
  sans recouvrement, Abrechnung + Ist après minuit — verts.
- **Réserve (Mineur, ZF-01-r)** : Ist SANS AUCUN recouvrement après minuit (plan sam. 22:00–01:00,
  Ist 02:00–05:00) → jour du plan, SZ 0. Décision (§0, hypothèse la plus sûre) : accepté — cas rare,
  retombe sur la règle d'avant, documenté ; à reprendre si la saisie porte un jour un « Datum ».

### ZF-06 (+bis) — coord/r1-reindex 145fb1cfc / 0a9a98fe3 (B.r1) : REFUSÉ en l'état
- Logique pure : mes bancs zf06 verts (le seul rouge est mon témoin « state:ist rendu intact », qui
  décrivait le défaut — inversion attendue).
- **Banc serveur rouge** `bancs/zf06-verdict-server.test.js` (PGlite, Einsatzleiter `dispo/einsatzleiter`,
  harnais de ZF-02) : `zeileEinsatzSpeicherNachziehen` sur la prod + branche :
  - case simple : vert ;
  - **case portant une `meldung` (Sakra/MA, EXT-20) : `gefallen: ["state:ist"]`** — la garde
    `app_state_ist_pruefung_garde` (20261104080000) refuse au non-MA tout changement de `meldung`
    sur une clé ; déplacer la case de `_1` vers `_0` EST un changement de `meldung` pour la clé `_0` ;
  - **case `geprueft` : `gefallen`** — même garde, `geprueft` changé sans `sonder.zeit_abrechnen`.
- Conséquence avec le patch App.jsx : la rangée est déjà effacée du plan quand la renumérotation
  tombe → toast « Nummerierung … nicht überall », et les heures glissent quand même — exactement
  sur les cases déclarées par le terrain ou vérifiées par le Lohn.
- À faire : renuméroter côté serveur (une RPC `security definer` qui déplace les cases et les
  lignes `ist_zeiten` dans la même transaction que l'effacement de la rangée), ou faire
  reconnaître par la garde un DÉPLACEMENT pur (même contenu sous une autre clé) ; et ne pas effacer
  la rangée si la renumérotation n'a pas tenu.
- **Rejoué sur 1205c11a6** (tête jugée par aud-plan / aud-remontee, « nurAnzeige ») : identique —
  case simple verte, **case avec Meldung et case geprüft rouges (`gefallen: ["state:ist"]`)**.
  REFUS MAINTENU.
- **v2 2e05df666** (garde « déplacement pur », migration 20261107137500, pose App.jsx) : les cas du verdict
  passent (case simple, Meldung, geprüft : verts). **Mais REFUSÉ** : contre-épreuve
  `zf06-verdict-server.test.js` « sans effacement de rangée » ROUGE — une Einsatzleitung SANS
  `sonder.zeit_abrechnen` écrit `{ <rangée 0>: <case geprüft de la rangée 1> }` (la source quitte la rangée 1),
  plan INTACT : la garde l'accepte. La Prüfung du Lohn-Manager (et 12 h « ok ») est ainsi posée sur la case
  d'une AUTRE personne, qui devient en plus lecture seule pour elle. **Nouveau défaut ZF-06-g (Majeur, droits).**
  Condition : la garde ne reconnaît un déplacement que si la personne de la source (ligne `ist_zeiten`
  source : `mitarbeiter_id`/`ma_name`) est celle que le plan porte MAINTENANT à la cible
  (`kvs_ist_person(cible)`) — donc le plan doit être écrit avant la renumérotation ; sinon contrôles normaux.
- **Tête finale 0ad5b46ab** (extension App.jsx, garde inchangée) : rejouée — même contre-épreuve ROUGE. REFUS MAINTENU.

#### ZF-06 v3 + ZF-02 — coord/r1-reindex 3db0f0162 (migrations 20261107137500 + 20261107137600), 07.11
- Banc `bancs/zf06-verdict-server.test.js` mis au niveau de la prod : miroir `kv_spiegel.ist = an` (relevé
  audit-prod-0611 : « miroir serveur an »), et scénario « **effacement avec le plan écrit d'abord** ».
- **ZF-06-g (attaque) : REFUSÉE par la garde v3 — vert.** Plan intact, case geprüft de la rangée 1 posée sur
  la rangée 0 → refus.
- **Effacement, plan écrit d'abord : case simple, case avec Meldung, case geprüft — 3/3 verts** (la case
  remonte, la source disparaît, aucune chute).
- Sans écriture préalable du plan, Meldung/geprüft sont refusées (mes deux anciens cas, rouges désormais
  À DESSEIN : c'est la v3) ; le client attend `planGeschriebenAbwarten` (10 s) avant de renuméroter.
- Logique pure (zf06) verte ; seul rouge : mon témoin « state:ist intact » (inversion attendue).
- **VERDICT ZF-06 : ACCEPTÉ. 137500 + 137600 peuvent être posées ENSEMBLE (137600 juste après 137500,
  jamais 137500 seule).** Risques résiduels notés : (a) une case sans ligne `ist_zeiten` (miroir en
  échec, `kv_spiegel_fehler`) retombe sur les contrôles normaux → refus nommé (sûr, mais la rangée est déjà
  effacée : glissement possible sur ce cas) ; (b) plan non écrit en 10 s → même retombée.
- **ZF-02 : ACCEPTÉ sous la doctrine H2** (décision §0 : ne jamais fusionner automatiquement une clé
  positionnelle — c'est précisément le risque de ZF-06). Le rejeu du MA ne va plus au Papierkorb : il est
  GARÉ (`geparkt.ursache = "positionell"`, `wartetAufBestaetigung`), visible dans l'OfflineLeiste avec son
  geste ; la case de l'autre survit ; geprüft protégée (②). Mon ① (« fusion automatique ») ne s'applique
  plus ; leur ① mesure la doctrine. Réserve : le geste « senden » d'une case garée n'a pas été rejoué ici.

### ZF-04 train 24 — coord/zf01-t24r 9e668f057 (B.zf01), 07.11 : ACCEPTÉ
- Défaut de pose : l'import `istUnentschieden` de LohnBereich.jsx:134 était collé APRÈS un commentaire de fin
  de ligne → `ReferenceError` au rendu de MonatTab (onglet Lohn-Monat mort).
- Rejoué : l'import est maintenant avant le `//` (l. 134, 2807 lignes) ; `eslint --rule no-undef:error` sur
  LohnBereich + zeitbefund + wirkung + lohn.js : 0 ; banc de rendu `zf04-monattab-ist-im-monat` vert ;
  mes bancs zf01/03/04/05 verts sauf les deux rouges connus et acceptés (ZF-01-r ; ancien témoin du prédicat).

## ZF-03 / ZF-04 / ZF-05 — coord/zf01-suite ec38d1cfd (B.zf01)
- Mes bancs : zf03 2/2, zf04 4/4, zf05 2/2 **verts**.
- **ZF-03 : ACCEPTÉ** (drapeau `vorschlagGeaendert`, clôture rouverte, cloche `dispo:lohn` depuis `istSetzen`).
- **ZF-05 : ACCEPTÉ** (`krankGeplantWirkung` → `dispo:einsatzleiter` kritisch, id `antrag:<id>` = celui de la
  Krankmeldung du MA, pas de doublon).
- **ZF-04 v2 de80c9e58 : ACCEPTÉ** (Präsenz-Kontrolle → « offen » si ≠ plan ; LohnBereich compte avec
  `istUnentschieden`). Contre-épreuve 3/3 verte ; seul rouge : mon témoin qui citait l'ancien prédicat (inversion attendue).
- (historique) **ZF-04 : REFUSÉ partiel** — contre-épreuve `bancs/zf04-gegenprobe.test.js` 2 rouges :
  - la seconde porte d'écriture (Präsenz-Kontrolle, `PraesenzKontrolle.jsx:506` → `istMarkeNachKorrektur`)
    rend toujours `null` pour un profil sans Freigabe : pas de « offen », donc pas de cloche (la cloche de
    `istSetzen` ne part que sur `st === "offen"`) ;
  - `LohnBereich.jsx:466` compte toujours `r.st === "offen"` seulement : les cases sans marque qui s'écartent du
    plan (Präsenz-Kontrolle, et toutes les anciennes) restent hors du point « Ist-Zeiten entschieden ».
  La clôture de la Zeiterfassung (`istUnentschieden`) les voit, elle : il faut la même règle aux deux clôtures
  et la même marque aux deux portes (`istMarkeNachKorrektur` → « offen » si ≠ plan, comme `abgleichBeimSpeichern`).

## Couvert / conforme / reste à lire

**Lu et conforme (preuve par lecture ou sonde)** : Krank avec AU pendant un Urlaub (le Krank
remplace l'Urlaub, pas de double journée) ; Urlaub sur un férié (journée « Feiertag », pas
« Urlaub ») ; Krank + heures le même jour signalé par le Prüfassistent (NW02) ; Ist corrigé après
Freigabe perd « ok » (Zeiterfassung et PraesenzKontrolle passent par `istSetzen`, `geprueft`
retiré) ; garde serveur geprüft/ok pour le MA (trg_15z, 20261104080000) ; MA hors ligne SANS
écriture concurrente : rejeu OK (ZF-02 sondes a/b) ; mois clos : `abschlussWache` sur
`istSetzen`/`abwesenheitEintragen`/reprise, et le MA est renvoyé vers une Lohn-Klärung ;
changement d'heure 25.10/29.03 (`netMinutes` avec date : 510 / 390 min pour 22–06) ; reprise
d'une absence bureau rend les jours au compte.

**Lu ensuite (2e passe)** : `antraege.tauschUmsetzen` n'a pas de garde de date — un Tausch inscrit
après la Schicht réattribue la case ET son Ist au collègue ; décision (Wortlaut 226, « une seule
donnée ») : la case décrit la Schicht réellement faite, l'Ist suit la case → pas de constat.
`pflichten` = couverture documentaire du MA (hors heures). `src/ma/MaSchlank.jsx` = coquille de
navigation, aucune écriture. Sakra « nurHeute » : seulement l'écran ; la porte et le serveur
(« schicht_sakra ») laissent le Sakra écrire les cases de SES Schichten passées — conforme à
l'ordre EXT-20 (« il doit écrire les entrées des MA qui étaient au chantier avec lui »).

**Audit du domaine terminé** (1 B, 5 M, 5 m). Relève du bus pour les RENDUS de B : je rejoue
chaque correctif sur mes bancs et j'envoie le VERDICT à B et A.

## FIN — bilan de clôture (07.11, nouvelle prod coord/hotfix-accueil c97397817)

Tous les correctifs ont leur verdict. **Aucun n'est dans c97397817** (vérifié par contenu : `istTagVersatz`,
`vorschlagGeaendert`, `istUnentschieden`, `krankGeplantWirkung`, `ZEILE_EINSATZ_SPEICHER` absents ;
migrations 137500/137600 absentes). Seule la doctrine H2 (rejeu garé, ZF-02) y est déjà, venue du train 23.

| Constat | Gravité | Verdict | Tête acceptée | Dans c97397817 |
|---|---|---|---|---|
| ZF-06 (+bis, ZF-06-g) | Bloquant / Majeur droits | ACCEPTÉ | coord/r1-reindex 3db0f0162 + migr. 137500 **puis** 137600 | non |
| ZF-01 | Majeur paie | ACCEPTÉ (réserve ZF-01-r) | coord/zf01 a53fed10e | non |
| ZF-02 | Majeur | ACCEPTÉ sous H2 | prod train 23 (H2) + 3db0f0162 | H2 oui |
| ZF-03 | Majeur paie | ACCEPTÉ | coord/zf01-suite ec38d1cfd | non |
| ZF-04 | Majeur paie | ACCEPTÉ | coord/zf01-suite de80c9e58 + coord/zf01-t24r 9e668f057 | non |
| ZF-05 | Majeur | ACCEPTÉ | coord/zf01-suite ec38d1cfd | non |
| ZF-01-r | Mineur | ouvert, accepté en l'état | — | — |
| ZF-m1…m5 | Mineurs | ouverts, non attribués | — | — |

Ouvert côté pose : A (train suivant). Ouvert côté correction : les Mineurs (B, non attribués) et la réserve
« geste senden d'une case garée » (ZF-02) non rejouée. Rien n'attend ma relecture.

## Mineurs — coord/zf-mineurs ed58004a4 (B.zf01), 07.11 : ACCEPTÉS
- Mon banc `zf-mineurs` 2 rouges → vert ; zf03/zf05/zf04-gegenprobe verts sur la branche (18/18).
- m1 : personne = maId des deux côtés, sinon `gleicherName` — fermé.
- m2 : Krank un samedi/dimanche PLANIFIÉ payé (§0 Entgeltausfallprinzip), jamais sans Schicht ni storniert — fermé.
- m3 : champ Pause (min) dans la Zeiterfassung ; le LNW n'imprime la pause déclarée que si l'Ist est « ok » et la
  pause < durée brute, sinon la règle marquée « prévue », divergence signalée ; paie inchangée — fermé.
- m4 : migration 20261107157500 retire les politiques MA d'écriture directe de `ist_zeiten` — fermé
  (reste signalé par B : `ist_zeiten_leitung` écrit aussi en direct ; hors constat, la lecture retombe sur le KV).
- m5 : reprise d'un Krank sur Schichten planifiées → `dispo:einsatzleiter` « wichtig » — fermé.
- Réserve ZF-02 (geste « senden » d'une case garée) : rejouée par B (6/6), levée.
