# MAXALTER — durée de validité proposée pour les 15 sources V2

Compte 2, fenêtre C2-MAXALTER (lot F6), 19.12.2026. Décision LISTE-RESTE-V2-1218 §H : « Durée de validité (`maxAlter`) de chaque source de données (15 sources) — proposition par défaut à écrire par la coordination ».

**Statut : proposition, rien n'est activé.** Aucune clé n'est allumée. Aucun fichier de `src/` ne lit la table (un banc le prouve). L'écran continue de dire « Gültigkeitsdauer der Quellen nicht festgelegt ». La valeur finale reste celle du propriétaire métier de chaque source.

- Table générée : `docs/v2-1216/quellen/maxalter.gen.json`, produite par `node scripts/c2-maxalter/maxalter.mjs`. L'option `--check` vérifie trois choses : la table est à jour, les 15 noms sont ceux du registre `src/modules/v2/anschluss/quellen.js`, et chaque preuve `fichier:ligne` dit encore ce qu'on lui fait dire.
- Banc : `src/modules/v2/zeit/__tests__/maxalter-1219.test.js`. Il lit la table et la passe à `quellenZeit` (compte 1, lecture seule) et à `zeitachse.quelleBewerten`.

## 0. Déjà là (non refait)

- `src/modules/v2/zeit/zeitachse.js:85` `quelleBewerten` : la source devient « veraltet » si `jetzt − stand > maxAlter`. Sans `maxAlter`, elle ne le devient jamais.
- `src/modules/v2/anschluss/quellenZeit.js:75` : la fonction prend `maxAlter: { [Quelle]: Minuten }`. Aujourd'hui, personne ne lui en donne.
- `src/modules/v2/anschluss/quellen.js` : le registre des 15 sources et les domaines pour lesquels chacune est obligatoire.

## 1. Ce que mesure l'âge (point décisif)

L'âge d'une source est `jetzt − stand`. Le `stand` est l'heure à laquelle le relais `anschluss/appStand.js:26` a reçu une **référence différente** de la source. Si une source est relue sans changement, son heure n'avance pas (TanStack garde la même référence).

Conséquence : un `maxAlter` court, par exemple 60 Min., rendrait « veraltet » toute source stable comme les Stammdaten une heure après le dernier changement, même si elle est juste. Une décision juste serait alors invalidée. La règle choisie : **le `maxAlter` suit le rythme de changement de la source et l'horizon de décision qu'elle sert (concept 13.1), pas le cycle de relecture.**

Il en sort trois paliers, chacun avec sa source :

| Palier | Valeur | Source |
|---|---|---|
| Handeln | 30 Min. | `src/modules/zwillingRegler/conceptReste/frische.js:22` `REGELKREIS_FRISCH_MIN = 30` ; concept 13.1 l. 937 : « Les actes réels retrouvent obligatoirement l’état présent avant toute exécution » |
| Betrieb | 24 Std. | `src/modules/zwillingRegler/stundenKette.js:115` `FRISCH_STUNDEN = 24` (Q1 #66 « veraltet ab 24 Std. ») ; `zeit/zeitachse.js:28` horizon « 24h » ; concept 13.1 l. 932 « Prochaines 24 h » |
| Stamm | 7 Tage | `zeit/zeitachse.js:29` horizon « 7t » ; concept 13.1 l. 933 « 7 jours : planning complet, repos, hébergement, stock, effectifs » |

## 2. Les 15 sources

Conséquence commune (concept 13.3, l. 954) : une source « veraltet » ne compte plus comme lue pour le verdict (`fuerVerdikt: "nicht gelesen"`). Pour un domaine où elle est obligatoire, le verdict ne peut plus dire « bereit » ; les décisions qui en dépendent fermement sont invalidées. Une source « nicht erlaubt » reste « nicht erlaubt », sans heure ni détail.

| Quelle | maxAlter | Palier | Obligatoire pour | Source (fichier:ligne) | Conséquence |
|---|---|---|---|---|---|
| Wochenplan | 1 Tage | Betrieb | personal, fahrzeug, betten, material | `src/modules/zwillingRegler/stundenKette.js:115` · `src/modules/v2/zeit/zeitachse.js:28` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932` · `src/lib/echtzeitKarte.js:287` | Au-delà de 24 Std. : « veraltet » ; les verdicts Personal, Fahrzeug, Betten, Material (sources obligatoires) ne peuvent plus dire « bereit ». |
| Stammdaten | 7 Tage | Stamm | personal | `src/modules/v2/zeit/zeitachse.js:29` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:933` | Au-delà de 7 Tage : « veraltet » ; le verdict Personal ne dit plus « bereit ». |
| Qualifikationen | 7 Tage | Stamm | personal | `src/modules/v2/zeit/zeitachse.js:29` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:933` | Au-delà de 7 Tage : « veraltet » ; le verdict Personal ne dit plus « bereit ». |
| Mitarbeiter-Dokumente | 7 Tage | Stamm | — | `src/modules/v2/zeit/zeitachse.js:29` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:933` | Au-delà de 7 Tage : « veraltet » ; source non obligatoire : aucun verdict bloqué, l'écran le dit. |
| Abwesenheiten | 1 Tage | Betrieb | personal | `src/modules/zwillingRegler/stundenKette.js:115` · `src/modules/v2/zeit/zeitachse.js:28` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932` · `src/lib/echtzeitKarte.js:154` | Au-delà de 24 Std. : « veraltet » ; le verdict Personal ne dit plus « bereit ». Jamais de motif affiché, seulement « abwesend ». |
| Schulungen | 7 Tage | Stamm | — | `src/modules/v2/zeit/zeitachse.js:29` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:933` · `src/modules/v2/anschluss/quellen.js:17` | Au-delà de 7 Tage : « veraltet ». Aujourd'hui sans effet : la donnée n'est pas encore dans le relais (« nicht gelesen »). |
| Verfügbarkeit | 1 Tage | Betrieb | — | `src/modules/zwillingRegler/stundenKette.js:115` · `src/modules/v2/zeit/zeitachse.js:28` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932` · `src/lib/echtzeitKarte.js:266` | Au-delà de 24 Std. : « veraltet » ; source non obligatoire : aucun verdict bloqué, l'écran le dit. |
| Fahrzeuge | 7 Tage | Stamm | fahrzeug | `src/modules/v2/zeit/zeitachse.js:29` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:933` · `src/lib/echtzeitKarte.js:201` | Au-delà de 7 Tage : « veraltet » ; le verdict Fahrzeug ne dit plus « bereit ». |
| Fahrzeug-Zuordnungen | 1 Tage | Betrieb | fahrzeug | `src/modules/zwillingRegler/stundenKette.js:115` · `src/modules/v2/zeit/zeitachse.js:28` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932` · `src/lib/echtzeitKarte.js:201` | Au-delà de 24 Std. : « veraltet » ; le verdict Fahrzeug ne dit plus « bereit ». |
| Führerscheine | 7 Tage | Stamm | — | `src/modules/v2/zeit/zeitachse.js:29` · `src/lib/zwilling/drahtT15.js:37` | Au-delà de 7 Tage : « veraltet » ; source non obligatoire : aucun verdict bloqué, l'écran le dit. |
| Unterkünfte | 1 Tage | Betrieb | betten | `src/modules/zwillingRegler/stundenKette.js:115` · `src/modules/v2/zeit/zeitachse.js:28` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932` · `src/modules/v2/anschluss/zusatz.js:18` | Au-delà de 24 Std. : « veraltet » ; le verdict Betten ne dit plus « bereit ». |
| Material | 7 Tage | Stamm | material | `src/modules/v2/zeit/zeitachse.js:29` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:933` · `src/modules/v2/anschluss/zusatz.js:18` | Au-delà de 7 Tage : « veraltet » ; le verdict Material ne dit plus « bereit ». |
| Material-Bewegungen | 1 Tage | Betrieb | material | `src/modules/zwillingRegler/stundenKette.js:115` · `src/modules/v2/zeit/zeitachse.js:28` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932` · `src/modules/v2/anschluss/zusatz.js:18` | Au-delà de 24 Std. : « veraltet » ; le verdict Material ne dit plus « bereit ». |
| Vertretungsplan | 1 Tage | Betrieb | buero | `src/modules/zwillingRegler/stundenKette.js:115` · `src/modules/v2/zeit/zeitachse.js:28` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:932` · `src/modules/v2/anschluss/zusatz.js:11` | Au-delà de 24 Std. : « veraltet ». Aujourd'hui sans effet : la V2 ne le lit pas (« nicht gelesen »), sauf s'il est déposé par un appelant (Planspiel). |
| Zwilling-Katalog | 30 Min. | Handeln | autonomie | `src/modules/zwillingRegler/conceptReste/frische.js:22` · `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md:937` · `src/modules/v2/anschluss/zusatz.js:18` | Au-delà de 30 Min. : « veraltet » ; le verdict Autonomie ne dit plus « bereit » tant qu'on n'a pas relu (« neu lesen »). |

Le « pourquoi » de chaque valeur est écrit dans la table JSON, au champ `warum`.

## 3. Comparaison avec les valeurs déjà proposées ailleurs

| Où | Valeurs | Verdict |
|---|---|---|
| `reprise/c2-chiffres-1219` · `modell/achsen62.js` `STANDARD_FRISCHE` | frisch 5 Min. · veraltet 60 Min. | **Désaccord, tranché.** Ces seuils mesurent la fraîcheur d'une seule mesure (second axe du concept 6.2, `modell/messung.js` `frische`). Ce n'est pas l'âge de lecture d'une source. Utilisé comme `maxAlter`, 60 Min. rendrait « veraltet » toute source stable une heure après son dernier changement (`appStand.js:26`, §1). Je le rejette donc pour `maxAlter`. Comme seuil de `frische` dans son propre module, il peut rester. |
| `reprise/c2-einstellen-a-1219` · `modell/voreinstellung.js` | frisch 30 Min. · veraltet 24 Std. | Cohérent : même source pour les 24 Std. (`stundenKette.js:115`) et pour les 30 Min. (`frische.js:22`). Ce sont nos paliers Betrieb et Handeln. Désaccord entre ce fichier et c2-chiffres (60 Min. contre 24 Std. pour le même `veraltetMin`) : **tranché par la source** pour 24 Std. (`stundenKette.js:115`, déjà en prod, Q1 #66). Les 60 Min. de `HORIZONTE.jetzt` délimitent un horizon d'affichage, pas une péremption. |
| `reprise/c2-zeit-1219` · `zeit/genau.js` `ALTER_STUFEN` | 60 Min. · 1 440 Min. | Pas de contradiction. Le score de fiabilité (13.3) enlève des points selon l'âge et laisse « veraltet » à un `maxAlter` décidé. Cette table fournit ce `maxAlter`. |
| compte 1 · `anschluss/quellenZeit.js:75` | `maxAlter[name]` en minutes entières | Format respecté : clés = noms du registre, valeurs = minutes entières. |

## 4. BESOIN COMPTE 1 (`src/modules/v2/anschluss/**`, zone interdite pour moi)

1. **Brancher la table** : pour l'allumer, passer `maxAlter` à `quellenZeit` depuis `QuellenBand.jsx`, derrière une clé (proposée : `concept:v2_maxalter_1219`, AUS, fiche `Empfehlung: an` après accord des propriétaires). Aujourd'hui, rien ne la lit.
2. **Heure de lecture confirmée** : `appStand.js:26` n'horodate que les changements de référence. Si l'on veut des `maxAlter` plus courts que 24 Std. pour les sources du jour, il faut horodater aussi une relecture réussie sans changement (`zusatz.js` : fin de `zusatzLesen` ; TanStack : `dataUpdatedAt`). Sans cela, les 30 Min. du Zwilling-Katalog demandent un « Neu lesen » avant tout acte. C'est voulu par le concept 13.1 (l. 937) et l'écran le dit.
3. **Signal** (`signale1216/signalPlan.js`, zone interdite, lu seulement) : une source obligatoire « veraltet » pourrait devenir un signal « Quelle veraltet » (destinataires : le profil propriétaire de la source ; délai : à l'échéance de `maxAlter`). Aucune entrée n'est créée ici.

Lohn/Projekte : manuell, auf Wunsch des Chefs. Aucune source de paie n'est dans le registre, et aucune n'est lue ici.
