# V10 · DIGEST (machine : généré le 2026-09-02 23:15 · main : relu le 2026-09-03 matin par le tick docs-digest-bilan, après la fin de la campagne)

L'état du chantier en une page. Le corps est CALCULÉ par
`scripts/v10/greffier/greffier.mjs` ; les blocs marqués « ✍ MAIN » ne le
sont PAS encore et le Greffier les EFFACERA à sa prochaine passe.

> ✍ MAIN · 03.09, tick doc-DIGEST. Fait mesuré ce matin : le Greffier ne
> sait rien de la nuit des agents (32 mesureurs, 245 défauts, K-1452..K-1542)
> ni de l'état de la suite ; il ne calcule que 4 organes, les dossiers et
> l'arbre. Tant que `greffier.mjs` (hors de ma propriété) n'apprend pas à
> les compter, ces blocs sont tenus à la main et se re-perdent à chaque
> `node scripts/v10/greffier/greffier.mjs`. C'est nommé, pas caché.

> ✍ MAIN · 03.09 matin, tick docs-digest-bilan. **LA CAMPAGNE EST FINIE**,
> et cette page racontait encore son milieu. Ce qui est re-mesuré ci-dessous
> l'a été FICHIER PAR FICHIER ce matin (Glob/Grep, aucun git, aucun réseau),
> pas repris d'un rapport : 57 migrations au dépôt, 790 fichiers de test,
> 118 bancs `agenten-*`, **7** `it.fails(` restants dans tout `src/`,
> registre à 1675 lignes / dernier id **K-1670** / 261 `clot`. Les chiffres
> d'avant sont gardés à côté avec leur date — ils ne s'effacent pas, ils
> deviennent datés.

ÉTAT DES ORGANES — chaque verdict porte SON heure, jamais celle de la page
(un VERT de 15h56 ne dit rien de la nuit qui a suivi) :

| organe | verdict | mesuré le | ce que le verdict dit vraiment |
|---|---|---|---|
| complétude (G1/G4/G6/G7) | ROUGE | 2026-09-03 (rejoué par ce tick) | `node scripts/v10/gardes/vollstaendigkeit.mjs` sort 1 |
| Porte | ROUGE | 2026-09-03 00:46 UTC (DEPLOY) | P1..P4 VERTS, **P5 SCHIRM local ROUGE** : 4 sondes jouées, tout le reste SAUTÉ. Lu dans `PORTE-LETZTER-LAUF.json` ce matin |
| P1 eslint | VERT | 2026-09-03 00:46 UTC | 371 fichiers, « liste trop longue pour le shell, **repli INTÉGRAL** » — le repli de K-1587 marche, P1 juge de nouveau le code |
| P2 vitest (dans la Porte) | VERT | 2026-09-03 02:55 Berlin | 772 fichiers, **10 626 passés · 98 expected fail**, 274 s. Photo de la NUIT, avant les 15 agents d'implémentation du matin |
| Œil (P4) | VERT | 2026-09-03 ~01:00 UTC | matrice vs référentiel, `anmeldung.*` pixels IDENTIQUES |
| SCHIRM PRODUCTION | INJOUABLE | 2026-09-03 01:20 puis ~02:30 | la production rend **HTTP 402 « exceed_egress_quota »** (K-1577) : aucun verdict d'écran authentifié n'est mesurable tant que Wilfrid ne lève pas le plafond. **Mesuré deux fois par les ticks K-1333 et K-1363, PAS par ce tick-ci** (interdit de réseau) : c'est un fait repris, daté, et il se re-mesure avant d'être cru |

> ✍ MAIN · 03.09 matin, tick docs-digest-bilan. Trois lignes de ce tableau
> étaient FAUSSES et racontaient une panne disparue.
> ① La Porte n'est plus rouge au P1 : « Die Befehlszeile ist zu lang » a été
> réparé la nuit même (repli sur `eslint src scripts`, K-1587), et le rapport
> du 03.09 00:46 montre P1 VERT sur 371 fichiers. Le rouge a **déménagé au
> P5**, et son motif n'est pas le code non plus.
> ② Le VERT SCHIRM du 02.09 15:56 ne vaut plus rien : depuis le 03.09 01:20 la
> production répond 402 sur `/auth/v1/health` comme sur `/rest/v1/app_state`.
> Un instrument qui rejoue une sonde d'écran aujourd'hui mesure un quota, pas
> l'app. **`josan-cockpit.de` rend HTTP 200 (coquille Cloudflare) et
> `/auth/v1/*` sans clef rend 401 : deux feux verts qui mentent.** On sonde
> avec les mêmes en-têtes que l'application, ou on ne sonde rien.
> ③ Le P2 porte SON heure : 98 expected fail à 02:55, **7 ce matin** — la
> ligne de la suite plus bas dit l'état d'après les réparations.

DOSSIERS : 26/26 rédigés.

> ✍ MAIN · 03.09, tick doc-DIGEST. Né du fait que la page annonçait
> « Porte ROUGE » sans dire POURQUOI : le rapport
> `PORTE-LETZTER-LAUF.json` porte `etapes[0].queue = "Die Befehlszeile ist
> zu lang"`. Un lecteur pressé lisait « le code est cassé » là où l'outil
> n'avait rien pu lire. Même cécité pour Œil et SCHIRM, dont l'heure
> n'apparaissait pas : c'est corrigé au tableau ci-dessus.

LA CAMPAGNE EST FINIE — CHIFFRES FINAUX DU 03.09 (✍ MAIN, non calculé par
le Greffier). Sources : `AGENTEN-BILAN-2026-09-02.md`,
`AGENTEN-REPARATION-2026-09-02.md`, `AGENTEN-98-PREUVES-2026-09-03.md`,
`AGENTEN-V10-NACHT-2026-09-03.md`, `ENTSCHEIDUNGEN-31-2026-09-03.md`.

| ce qui a été fait | combien |
|---|---:|
| défauts mesurés le 02.09 | **245** |
| — graves | 112 (73 CONFIRMÉS · 39 réfutés) |
| — moyens et bas | 133 |
| réparés par 45 agents | **194** |
| refusés — scénario sans producteur, devenus des tests SAINS | 37 |
| puis 42 agents, **un par banc** : preuves réparées | 146 |
| — bancs déclarés SAINS | 39 |
| — preuves laissées debout | 13 |
| — questions de règle posées | **31** |
| règles tranchées par Wilfrid, posées par 15 agents | 31 / 31 |
| clefs de campagne FERMÉES au registre | **69 / 73** |
| clefs de campagne encore OUVERTES | **4** |
| migrations au dépôt | **57** |
| preuves encore debout | **7** |

**LES 4 CLEFS OUVERTES**, nommées pour qu'on cesse de les chercher — lues
dans `KONSTATE.jsonl` ce matin, pas reprises d'un rapport :

  · `K-1462` · R08 · `R08|agenten-spur-fermer-ou-rouvrir-un-mois-de-paie-n-atteint-jamais-le-verlauf-de-la-maison`
  · `K-1463` · R08 · `R08|agenten-spur-notation-schuldentscheiden-declare-un-homme-fautif-et-note-son-malus-sans-une-li`
  · `K-1468` · R04 · `R04|agenten-r04-la-correction-manuelle-d-un-compteur-d-urlaub-n-a-ni-humain-ni-trace`
  · `K-1469` · R04 · `R04|agenten-r04-l-ecran-promet-tage-zurueckgebucht-avant-de-savoir-et-l-echec-d-ecriture-ne-se-d`

Les quatre sont de la MÊME famille — une écriture sans témoin — celle que
la nuit avait nommée. Elles ne sont pas oubliées : elles sont les dernières.

LA NUIT DES AGENTS (02→03.09) — ✍ MAIN, non calculé par le Greffier.
Source : `docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md`.

  · 32 territoires, 144 agents (chasseurs + réfutateurs), 245 défauts
    rapportés — 112 graves, dont **73 CONFIRMÉS** par un réfutateur et
    39 réfutés ; 133 moyens/bas ; 362 mesures « sain » ; 85 fichiers de
    test écrits ; 59 questions de RÈGLE.
  · Registre : `K-1452..K-1524` portent les défauts (75 entrées de clef
    `agenten|…` mesurées dans KONSTATE.jsonl, de K-1452 à K-1542) ; le
    dossier des RÈGLES `K-1525..K-1542` est CLOS — Wilfrid a retenu
    TOUTES les recommandations.
  · Puis 45 agents de réparation ont réparé la quasi-totalité. Ordres :
    `INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json` (183) et `-2.json` (40)
    — 223 ordres au total, comptés ce matin.
  · Le registre a continué de courir après le bilan : dernier id mesuré
    **K-1576** (1581 lignes, 186 clôtures) le 03.09 au soir précédent.
    Le bilan de la nuit n'est donc PAS la fin de l'histoire — relire le
    registre, pas la page.

> ✍ MAIN · 03.09 matin, tick docs-digest-bilan. Le registre a encore couru
> pendant la nuit et la matinée : **1675 lignes, dernier id `K-1670`,
> 261 `clot`** (re-comptés ce matin par Grep sur `KONSTATE.jsonl`). Le
> K-1576 ci-dessus reste, daté ; il n'est plus la fin. La règle tient
> toujours : **on relit le registre, jamais la page.**

CE QUE L'INSTRUMENT DOIT SAVOIR AVANT DE LIRE UN VERT OU UN ROUGE
— ✍ MAIN, né des 245 défauts de la nuit : plusieurs sondes et plusieurs
lectures de bilan mentaient sans le savoir.

  · **`it.fails` n'est pas un rouge.** Les bancs des agents
    (`src/**/__tests__/agenten-<territoire>-*.test.js`, **118 fichiers**
    ce matin, 97 la nuit du 02.09) prouvent un défaut par `it.fails(...)` :
    le test PASSE tant que le défaut existe et se RETOURNE en `it(...)` le
    jour de la réparation. Il en reste **7** dans tout `src/`, comptés ce
    matin, dans **cinq** fichiers seulement :
    `agenten-rollen-lohnsaetze-am-netz` (3),
    `agenten-r06-das-entzogene-recht-wartet-auf-morgen` (1),
    `agenten-r06-monatsabschluss-uebergeht-die-uebersteuerung` (1),
    `agenten-sentinelle-brutto-tuer` (1),
    `agenten-r10-ist-zeiten-ampel` (1).
    Ce sont les **7 preuves encore debout**, et ce ne sont PAS des échecs.
    Toute lecture d'un bilan vitest qui les compte comme rouges MENT.
    (469 le 02.09, 98 dans la Porte de 02:55, 7 ce matin : le chiffre
    tombe à chaque vague, il se re-mesure, il ne se recopie pas.)
  · **Taille de la suite** : **790 fichiers** de test (compté ce matin),
    **~10 975 tests** (chiffre du dernier lauf complet du matin, PAS
    re-mesuré ici : jouer la suite pendant qu'une vague écrit est
    précisément ce qui est interdit deux lignes plus bas).
    Elle tourne en **2 à 3 minutes machine libre**, et **6 à 10 minutes
    sous charge**. Un timeout de 2 minutes est taré, pas prudent — et un
    verdict rendu pendant que des agents écrivent ne vaut rien non plus :
    **on ne joue jamais la suite complète pendant qu'une vague écrit**,
    elle mesure une cible mouvante et rougit des bancs sains.
  · **Le mois se lit à l'horloge, jamais en dur.** La barre des mois porte
    TOUJOURS le mois courant (K-1417) ; une sonde CHOISIT son mois avant
    de lire, par l'outil partagé `scripts/v10/schirm/lohn-monat-suchen.mjs`
    (`monatMitZeileSuchen`, `monatSuchenNachLabel`), qui recule dans les
    mois. Aucune sonde ne compare le mois courant à une date figée : c'est
    gardé par le banc `v10.keine-sonde-friert-ein-datum-ein`.
  · **Écrans, tels qu'ils sont cette nuit** : Q25 — « + Mitarbeiter » ne
    pré-choisit plus 100 SI, la carte affiche « (offen) ». Q27 — les
    `<select>` de Kfz-Kosten / Versicherung / Ereignisse portent
    « — ⚠ TÜV abgelaufen ». Q22 — la loi du pouce se mesure sur le LABEL
    qui active, pas sur la case. Q06/Q41 — un profil inconnu ouvre
    « konto » avec `KEIN_PROFIL_TEXT`, JAMAIS le menu master. L'écran de
    connexion passe toutes ses chaînes par `tt` (six langues).

  · **LES 31 RÈGLES SONT POSÉES — une sonde mesure la règle NOUVELLE,
    jamais l'ancienne.** ✍ MAIN · 03.09 matin. Wilfrid a répondu en bloc
    (« toutes ont comme réponse ta recommandation ») et 15 agents les ont
    câblées ce matin. Une sonde écrite avant elles mesure un écran mort :

    Q1 un Einsatz à date illisible apparaît dans **Lohn ▸ Klärung** avec
    le motif exact `"Datum unlesbar — Schicht ohne lesbares Datum: Stunden
    und Euro zählen nirgends mit"` et le drapeau `datumUnlesbar: true`
    (`src/modules/lohn/klaerung.js`). ·
    Q2 rallumer une démo **déjà allumée** ne fait RIEN. ·
    Q3 le bouton `« Nur Protokolle leeren »` (`DiagnoseView.jsx`) exige un
    motif ET un auteur réel. ·
    Q4 la mention `« Stunden gerundet angezeigt — der Lohn rechnet mit der
    exakten Dauer. »` est sous Lohnkosten (`LohnBereich.jsx`, `BueroTab.jsx`,
    traduite dans les 5 langues d'`i18n.auto.js`). ·
    Q5 aucun mois clos n'est retouché ; outil
    `scripts/v10/balayage/avances-doppelt.mjs`. ·
    Q6 la sentinelle **S3 compare au BRUTTO** (Lohnarten brutes seules). ·
    Q7 les **quatre** décisions d'argent du carburant tracent AVEC le
    montant. ·
    Q8 `_setStatus` / `_setStatusErstmals` ne tracent PAS. ·
    Q9 les trois profils de `DARF_RECHTE_AENDERN` sont **unentziehbar** là
    où le standard les porte. ·
    Q10 le PDF du Nachweis porte la case `(offen)` — elle compte comme les
    autres (`src/modules/lohn/nachweis.js`). ·
    Q11 un mois **sans heures mais avec coupe** ouvre sa ligne : Brutto 0,
    Auszahlung négative. ·
    Q12 repose après retrait : **pas** de notification. ·
    Q13 `unterkunft` / `fahrgemeinschaft` / `projektmanager` ont leurs
    permissions miroir (migration `20260903090000`). ·
    Q14 **deux** sujets de Mitteilungen. ·
    Q15 permission `lohnsatz.select` (migration `20260903091000`) : les
    taux nominatifs restent aux 3 rôles d'hier, l'Einsatzleitung garde les
    euros du suivi. ·
    Q16 `BueroTab` affiche les euros du suivi à l'Einsatzleitung et son
    bandeau **ne nomme plus** `lohn.select`. ·
    Q17 `kraftstoff` et `fuhrpark` lisent le bloc **04**. ·
    Q18 `material` lit **06**, `lnb` **07 et 08**. ·
    Q19 `teamleiter` : **8 blocs, sans 04**. ·
    Q20 les droits se **relisent à chaque changement d'écran** ; la phrase
    du panneau a changé. ·
    Q21 la cloche vise un COMPTE (adresse `konto:<id>`,
    `rechtEntzogenNotif`). ·
    Q22 les jours de janvier mis de côté se reprennent au passage d'année. ·
    Q23 le carburant se range **jour par jour** (`calcFuelWeek.proTag`). ·
    Q24 les trois phrases d'erreur de l'écran de connexion passent par
    `tt`, dette à **zéro**. ·
    Q25 domaine `« buero »` dans la matrice. ·
    Q26/Q29 garde **OBLIGATOIRE** des deux verrous du mois — un appel sans
    profil est REFUSÉ (113 appels de service signés dans 17 bancs). ·
    Q27 le chip du Wochenplan exige une **Ist-Zeit à partir du
    01.09.2026**. ·
    Q28 `gueltigBis` sur les documents qui expirent. ·
    Q30 la trace de clôture nomme le **profil réel**. ·
    Q31 un Stundenlohn orphelin se retire **à la main**. ·
    **Q49** la photo de clôture prend `summe.brutto` — vérifié ce matin
    dans `src/modules/abschluss/logic.js` (l.202 et l.256, repli prudent
    sur `bruttoGerundet` seulement si `brutto` est nul).
  · **Garde n158 élargie** : « aucune écriture sans Verlauf » ne couvre
    plus deux modules mais TOUS les repositories, par une liste `BEKANNT`
    (`src/__tests__/n158-kein-akt-ohne-spur.test.js`).
  · **Migrations : 57**, garde à 57 — RE-COMPTÉ ce matin, fichier par
    fichier, dans `supabase/migrations/` (53 le 02.09 au soir : le chiffre
    d'hier est daté, pas faux). Les **quatre** du 03.09 sont APPLIQUÉES :
    `20260903031700` (`rolle_aus_drole`, les 3 profils perdus),
    `20260903090000` (Q13, permissions miroir),
    `20260903091000` (Q15, `lohnsatz.select`),
    `20260903092000` (`kosten_zuordnung_manuell` accepte le TEXTE).
    Garde des migrations **VERTE**, référence re-posée : le rapport
    `MIGRATIONS-WACHE-LETZTER-LAUF.json` du 03.09 06:13 UTC rend
    `REFERENZ_EVOLUTION` et nomme les quatre — c'est une empreinte qui a
    bougé POUR UNE RAISON LUE, pas une garde qui rougit.
    Empreinte des droits : `e1334423811b`.
    `scripts/v10/balayage/migration-anwenden.mjs` applique UNE migration
    nommée (`--pruefen` dit sans écrire).
  · **Profil Chrome : chemin ABSOLU, toujours**, sous
    `~/JosanV10/couloirs`. Les chemins relatifs ont fabriqué `R08/` et
    `UserswilfrJosanV10profil/` à la racine du dépôt (K-0997).
  · **Un fichier de `proben/` ne contient qu'UNE sonde `*.schirm.mjs`**
    (K-0087). Une écriture rend TOUJOURS le sol dans un `finally`.

PRÉ-PHASE CORRECTIONS : 21 lignes ouvertes héritées de la v6
(détail : VORPHASE.md — les 21 lignes OPEN de `docs/TEST-ULTIME/RETEST-QUEUE.md`
re-comptées ce matin : 21, la page dit vrai), plus l'ADOPTION du worker 88 :
211 fichiers modifiés non commités dans l'arbre :

> ✍ MAIN · 03.09, tick doc-DIGEST. Cette liste date de la génération du
> 02.09 23:15 et se calcule par `git status --short` : ce tick a l'interdit
> git, il ne l'a donc PAS re-mesurée. Elle a très probablement bougé (les
> 45 agents de réparation ont écrit après elle). À traiter comme une photo
> datée, pas comme l'arbre de maintenant.

> ✍ MAIN · 03.09 matin, tick docs-digest-bilan. **Cette liste est
> PÉRIMÉE, et on peut le prouver sans git.** Elle ne cite AUCUN des
> fichiers nés depuis : ni les 21 bancs `agenten-*` neufs (97 → 118
> ce matin), ni `src/modules/lohn/klaerung.js` (Q1), ni les quatre
> migrations du 03.09. Deux commits sont passés dessus depuis
> (`2de37825`, `bb017ec2`, 90 fichiers) et la Porte de 00:46 a mesuré un
> périmètre de **469** fichiers, pas 211. Elle est donc conservée comme
> photo du 02.09 23:15 — elle ne dit plus rien de l'arbre, et un lecteur
> qui s'en sert pour savoir « ce qui reste à commiter » se trompe de jour.
> La re-mesurer demande `git status --short`, interdit à ce tick.
  docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-II.md
  docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-III.md
  docs/AUTOPILOT/V10/DIGEST.md
  docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl
  docs/AUTOPILOT/V10/SCHIRM-RONDE-A.json
  docs/AUTOPILOT/V10/VORPHASE.md
  docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md
  index.html
  public/manifest.webmanifest
  public/sw.js
  scripts/v10/moteur/ausgang.mjs
  scripts/v10/moteur/schleuse.mjs
  scripts/v10/porte/baumbewegung.mjs
  scripts/v10/porte/porte.mjs
  src/AuthGate.jsx
  src/__tests__/agenten-r01-datev-buchungsstapel.test.js
  src/__tests__/agenten-r06-die-rolle-die-nur-im-prototyp-existiert.test.js
  src/__tests__/agenten-r06-unbekanntes-profil-erbt-den-master.test.js
  src/__tests__/agenten-r08-adresse-und-repli.test.js
  src/__tests__/agenten-r13-faelle-blind-fuer-andere-baustelle.test.js
  src/__tests__/agenten-r22-stammdaten-spur-und-waisen.test.js
  src/__tests__/agenten-r23-anmeldeschirm-sechs-sprachen.test.js
  src/__tests__/agenten-r23-sitzung-passwort-und-profil.test.js
  src/__tests__/agenten-r24-die-schale-die-offline-luegt.test.js
  src/__tests__/agenten-r26-werksreset-und-ueberleben.test.js
  src/__tests__/agenten-rollen-geerbte-rolle.test.js
  src/__tests__/agenten-rollen-konto-ohne-profil.test.js
  src/__tests__/agenten-speicher-kollision-und-wiederherstellung.test.js
  src/__tests__/agenten-spur-stille-schreibungen.test.js
  src/__tests__/agenten-spur-verlauf-kern.test.js
  src/__tests__/i18n.coverage.test.js
  src/__tests__/n158-kein-akt-ohne-spur.test.js
  src/__tests__/n422-der-name-im-plan-hinterlaesst-eine-spur.test.js
  src/legacy/App.jsx
  src/lib/__tests__/agenten-zeit-anzeige-der-zeit.test.js
  src/lib/__tests__/agenten-zeit-monatsgrenze-und-mitternacht.test.js
  src/lib/__tests__/n404-die-tote-sitzung-schickt-nichts-nach.test.js
  src/lib/__tests__/roles.test.js
  src/lib/backup.js
  src/lib/baustellen-adresse.js
  src/lib/export/datev.js
  src/lib/format.js
  src/lib/geld.js
  src/lib/lohnsaetze.js
  src/lib/roles.js
  src/lib/storage.js
  src/lib/verlauf.js
  src/lib/woche.js
  src/modules/abschluss/__tests__/agenten-r05-verrous.test.js
  src/modules/abschluss/__tests__/agenten-r06-monatsabschluss-uebergeht-die-uebersteuerung.test.js
  src/modules/abschluss/__tests__/n240-die-fotografie-vergass-die-auszahlung.test.js
  src/modules/abschluss/components/MonatsAbschluss.jsx
  src/modules/abschluss/logic.js
  src/modules/abschluss/repository.js
  src/modules/abwesenheit/__tests__/agenten-r04-uebersicht-und-mahnung.test.js
  src/modules/abwesenheit/components/AbwesenheitWaechter.jsx
  src/modules/abwesenheit/components/AbwesenheitenView.jsx
  src/modules/abwesenheit/logic.js
  src/modules/anschlaege/__tests__/agenten-r16-aushang-identitaet.test.js
  src/modules/anschlaege/hooks.js
  src/modules/anschlaege/logic.js
  src/modules/anschlaege/repository.js
  src/modules/antraege/__tests__/agenten-r03-faelligkeit-am-fuenfzehnten.test.js
  src/modules/antraege/__tests__/agenten-r18-antrag-magasin.test.js
  src/modules/antraege/__tests__/agenten-r18-checkin-und-orphelins.test.js
  src/modules/antraege/__tests__/logic.test.js
  src/modules/antraege/logic.js
  src/modules/antraege/repository.js
  src/modules/antraege/timeline.js
  src/modules/bestaetigung/__tests__/agenten-r09-bilanz-zaehlt-doppelt.test.js
  src/modules/bestaetigung/__tests__/agenten-r09-nachtraegliche-woche.test.js
  src/modules/bestaetigung/__tests__/agenten-r09-relance-doppelt.test.js
  src/modules/bestaetigung/__tests__/rueck.test.js
  src/modules/bestaetigung/befehle.js
  src/modules/bestaetigung/components/UnbestaetigtBoard.jsx
  src/modules/bestaetigung/logic.js
  src/modules/bestaetigung/repository.js
  src/modules/bestaetigung/rueck.js
  src/modules/bestaetigung/versionierung.js
  src/modules/chat/__tests__/agenten-r16-chat-backends.test.js
  src/modules/chat/components/MaChatSchichten.jsx
  src/modules/chat/hooks.js
  src/modules/chat/logic.js
  src/modules/chat/repository.js
  src/modules/dateien/__tests__/agenten-r21-dokumentenqualitaet.test.js
  src/modules/dateien/__tests__/agenten-r21-postfach-und-fotos.test.js
  src/modules/dateien/components/BaustellenPostfach.jsx
  src/modules/dateien/logic.js
  src/modules/dateien/qualitaet.js
  src/modules/dateien/repository.js
  src/modules/datencenter/__tests__/agenten-r22-nachweise-des-entfernten.test.js
  src/modules/datencenter/__tests__/agenten-r22-zuordnung-korb-und-rolle.test.js
  src/modules/datencenter/hooks.js
  src/modules/datencenter/logic.js
  src/modules/datencenter/repository.js
  src/modules/demo/__tests__/agenten-r25-dichtigkeit.test.js
  src/modules/durchfuehrung/__tests__/agenten-r10-grund-und-glocke.test.js
  src/modules/durchfuehrung/__tests__/agenten-r10-ist-zeiten-ampel.test.js
  src/modules/durchfuehrung/__tests__/agenten-r10-massenkonstat.test.js
  src/modules/durchfuehrung/abschluss.js
  src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx
  src/modules/durchfuehrung/repository.js
  src/modules/einsatzsteuerung/__tests__/agenten-plan-abgerechnet-und-homonyme.test.js
  src/modules/einsatzsteuerung/__tests__/agenten-plan-tag-loeschen-kaskade.test.js
  src/modules/einsatzsteuerung/__tests__/agenten-r08-wochenkopie-und-kasten.test.js
  src/modules/einsatzsteuerung/components/SaatPanel.jsx
  src/modules/einsatzsteuerung/logic.js
  src/modules/fahrgemeinschaft/__tests__/agenten-r14-fahrerwechsel.test.js
  src/modules/fahrgemeinschaft/__tests__/agenten-r14-spur-und-wiederholung.test.js
  src/modules/fahrgemeinschaft/__tests__/agenten-r14-zeit-und-geld.test.js
  src/modules/fahrgemeinschaft/__tests__/konzept-logik.test.js
  src/modules/fahrgemeinschaft/__tests__/n347-der-fehlende-schein-verweigert-wie-der-abgelaufene.test.js
  src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx
  src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx
  src/modules/fahrgemeinschaft/logic.js
  src/modules/fahrgemeinschaft/repository.js
  src/modules/fuhrpark/__tests__/agenten-r12-periode-spur.test.js
  src/modules/fuhrpark/__tests__/agenten-r12-protokoll-kilometer.test.js
  src/modules/fuhrpark/__tests__/agenten-r12-tuev-stufen.test.js
  src/modules/fuhrpark/__tests__/agenten-r12-zuordnung-konkurrenz.test.js
  src/modules/fuhrpark/__tests__/agenten-spur-fahrzeug-loeschung.test.js
  src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx
  src/modules/fuhrpark/components/FuhrparkBereich.jsx
  src/modules/fuhrpark/components/FuhrparkWaechter.jsx
  src/modules/fuhrpark/logic.js
  src/modules/fuhrpark/repository.js
  src/modules/koordination/__tests__/agenten-r20-aufgaben-schreibtor.test.js
  src/modules/koordination/__tests__/agenten-r20-organisation-spur.test.js
  src/modules/koordination/__tests__/agenten-r20-zaehler-und-posten.test.js
  src/modules/koordination/logic.js
  src/modules/koordination/repository.js
  src/modules/kraftstoff/__tests__/agenten-r15-adresse-genau.test.js
  src/modules/kraftstoff/__tests__/agenten-r15-monatsschnitt.test.js
  src/modules/kraftstoff/__tests__/agenten-r15-nullfreigabe.test.js
  src/modules/kraftstoff/__tests__/agenten-r15-ocr-grossbeleg.test.js
  src/modules/kraftstoff/__tests__/n267-der-monat-schrumpfte-wenn-die-belege-kamen.test.js
  src/modules/kraftstoff/logic.js
  src/modules/kraftstoff/plausibilitaet.js
  src/modules/lohn/__tests__/agenten-lohnkern-name-im-verlauf.test.js
  src/modules/lohn/__tests__/agenten-lohnkern-regel-vor-der-tat.test.js
  src/modules/lohn/__tests__/agenten-lohnkern-rundung-auszahlung.test.js
  src/modules/lohn/__tests__/agenten-r01-exportfelder-und-dateiname.test.js
  src/modules/lohn/__tests__/agenten-r01-rundung-euro-bricht-die-tuer.test.js
  src/modules/lohn/__tests__/agenten-r02-schirm-panne-und-tastenschlag.test.js
  src/modules/lohn/__tests__/agenten-r03-abzug-negativ-und-namenlos.test.js
  src/modules/lohn/__tests__/agenten-r03-pruefassistent-offene-abzuege.test.js
  src/modules/lohn/__tests__/agenten-r05-bueroabschluss.test.js
  src/modules/lohn/__tests__/n113-abzuege-lohn-monat.test.js
  src/modules/lohn/__tests__/n231-die-exporttuer-liest-den-abschluss.test.js
  src/modules/lohn/__tests__/n238-die-fuenfte-tuer-schwieg-ueber-den-monat.test.js
  src/modules/lohn/buero.js
  src/modules/lohn/components/BueroTab.jsx
  src/modules/lohn/components/LohnBereich.jsx
  src/modules/lohn/logic.js
  src/modules/lohn/pruefassistent.js
  src/modules/lohn/repository.js
  src/modules/material/__tests__/agenten-r11-lagerwert-und-schnellfeld.test.js
  src/modules/material/__tests__/agenten-r11-qr-einheit-obergrenze.test.js
  src/modules/material/__tests__/n289-ein-knopf-versprach-eine-etikette.test.js
  src/modules/material/components/MaterialAktionSheet.jsx
  src/modules/material/components/MaterialMaBereich.jsx
  src/modules/material/logic.js
  src/modules/material/repository.js
  src/modules/notation/__tests__/schuldfrage.test.js
  src/modules/notation/repository.js
  src/modules/notifications/__tests__/agenten-r17-aufraeumen-und-tisch.test.js
  src/modules/notifications/__tests__/agenten-r17-glocke-und-panel.test.js
  src/modules/notifications/__tests__/agenten-r17-schlummern-und-quittung.test.js
  src/modules/notifications/__tests__/n344-das-wort-hoch-trug-keine-pflicht.test.js
  src/modules/notifications/aufraeumen.js
  src/modules/notifications/components/NotificationCenter.jsx
  src/modules/notifications/logic.js
  src/modules/notifications/repository.js
  src/modules/statistik/__tests__/agenten-r19-aufteilen-modell.test.js
  src/modules/statistik/__tests__/agenten-r19-bords-argent.test.js
  src/modules/statistik/__tests__/agenten-r19-zuordnung-verlauf.test.js
  src/modules/statistik/logic.js
  src/modules/statistik/repository.js
  src/modules/todo/__tests__/agenten-r20-kalender-und-vorschlaege.test.js
  src/modules/todo/components/TodoEcke.jsx
  src/modules/todo/logic.js
  src/modules/unterkunft/__tests__/agenten-r13-je-kopf-ohne-nenner.test.js
  src/modules/unterkunft/__tests__/agenten-r13-manuelle-aufteilung-normalisiert.test.js
  src/modules/unterkunft/__tests__/agenten-r13-teilzahlung-repropose-das-ganze-soll.test.js
  src/modules/unterkunft/components/UnterkunftHaeuser.jsx
  src/modules/unterkunft/components/UnterkunftVertraege.jsx
  src/modules/unterkunft/logic.js
  src/modules/unterkunft/repository.js
  src/modules/verwaltung/__tests__/agenten-r04-konto-spur-und-uebertrag.test.js
  src/modules/verwaltung/__tests__/agenten-r07-die-halb-rueckgaengige-lieferung.test.js
  src/modules/verwaltung/__tests__/agenten-r07-die-schulung-mit-zwei-enden.test.js
  src/modules/verwaltung/__tests__/agenten-r07-die-unbefristete-erneuerung.test.js
  src/modules/verwaltung/__tests__/n430-der-entfernte-hat-keine-waisen.test.js
  src/modules/verwaltung/components/VerwaltungBereich.jsx
  src/modules/verwaltung/hooks.js
  src/modules/verwaltung/logic.js
  src/modules/verwaltung/repository.js
  v10-n382-chrome-material-handy.jpeg
  v10-r01-a1-freigabe-01-document-bloque.jpeg
  v10-r01-a1-freigabe-03-refus-abgerechnet.jpeg
  v10-r01-a1-freigabe-04-debloque-case-cliquable.jpeg
  v10-r01-a10-zuschlagregel-avant-suppression.jpeg
  v10-r01-a12-bord-mois-annee.jpeg
  v10-r01-a13-trace.jpeg
  v10-r01-a5-taux-point.jpeg
  v10-r01-a5-taux-virgule.jpeg
  v10-r01-test50-buerolohn-doppelzugehoerigkeit.jpeg
  v10-r01-test51-klaerung.jpeg
  v10-r01-vorschuss-uebersicht.jpeg

FICHIERS DE WILFRID, jamais touchés par le chantier : .claude/launch.json,
package.json, package-lock.json, capacitor.config.json, la Stellungnahme.

L'ORDRE DU CHANTIER : ① le Greffier (cette page) · ② la pré-phase
corrections, adoption du worker 88 en premier, chaque clôture par la
Porte · ③ la Campagne Zéro s'ouvre par R1 quand la pré-phase est vide.

> ✍ MAIN · 03.09, tick doc-DIGEST. Cet ordre raconte un état DISPARU et se
> met à jour sans s'effacer : la Campagne Zéro a commencé, elle ne
> « s'ouvre » plus. `docs/AUTOPILOT/V10/KAMPAGNE-STAND.json` porte
> `revier = "R08"` ce matin. Le ③ se lit donc : la Campagne COURT au R08,
> la pré-phase et elle avancent côte à côte.

> ✍ MAIN · 03.09 matin, tick docs-digest-bilan. Encore un cran : le ③ ne
> COURT plus non plus. **La campagne est FINIE** — 69 des 73 clefs fermées,
> 4 nommées plus haut, 31 règles tranchées et posées. Ce qui reste après
> elle n'est pas un Revier suivant, c'est une liste courte : les 4 clefs,
> les 7 preuves debout, les 82 points « offen » des agents
> d'implémentation (`ENTSCHEIDUNGEN-31-2026-09-03.md`, section du bas), la
> réadaptation finale de la V10, le **402 de production** et le
> **déploiement** — les deux derniers étant des gestes de Wilfrid, pas des
> ticks.

LES DÉCISIONS DE RÈGLE (Q…) : le dossier des 59 questions de règle posées
par les agents de la nuit est CLOS (registre `K-1525..K-1542`) — Wilfrid a
retenu TOUTES les recommandations. Q18..Q31 sont écrites une par une dans
`docs/AUTOPILOT/V10/FRAGEN/`. Celles que l'instrument doit connaître pour
ne pas mesurer un écran périmé sont listées plus haut (Q22, Q25, Q27,
Q06/Q41).

> ✍ MAIN · 03.09 matin, tick docs-digest-bilan. Un SECOND dossier de règles
> est né APRÈS celui-là et se referme le même matin : les **31 questions**
> laissées par la vague des 42 (un agent par banc). Même réponse en bloc,
> même jour, 15 agents d'implémentation. Elles sont écrites une par une
> dans `ENTSCHEIDUNGEN-31-2026-09-03.md`, et **résumées plus haut, Q1 à
> Q31 plus Q49**, parce que c'est là que l'instrument les cherchera. Les
> deux dossiers ne se confondent pas : les 59 de la nuit ont leurs numéros,
> les 31 du matin ont les leurs, et un même numéro peut désigner deux
> questions différentes selon le dossier — **on cite toujours le dossier
> avec le numéro.**

LES CINQ DÉCISIONS DE DOCTRINE de Wilfrid (concept, ch. 15) restent
ouvertes, sans urgence : liste blanche de l'Exécuteur, fréquences de la
Beweisrunde, horizon de la Morgenlage, environnement d'essai jetable,
approbation du référentiel de l'Œil (posée le 28.08, à confirmer).
(✍ MAIN · 03.09 : ces cinq-là ne sont PAS les Q… de la nuit — elles n'ont
pas été touchées par la clôture K-1542, et restent ouvertes.)
