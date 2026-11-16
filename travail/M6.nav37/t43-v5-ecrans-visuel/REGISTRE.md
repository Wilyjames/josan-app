# V5.a — contrôle visuel de la vague V5 : « est-ce qu'un écran casse ? »

M6.nav37. Étape V5.a, décidée par M4 (`4v8w`, 14:32Z), reprise par M6 dans la bascule `dyr5`.
Rendu à M6, coordinateur depuis 14:38Z.

## 1. Conditions

| | |
|---|---|
| arbre | `/home/user/wt/t43` = **`4672bbf22b`** (le gel du 43) |
| paquet mesuré | `dist/assets/**index-DqPuksop.js**`, bâti par le harnais ; imprimé par le run (`[bau]`) |
| prod / staging | **jamais ouverts.** Build local, `VITE_SUPABASE_*` remplacés par `http://127.0.0.1:9` / `bidon` |
| harnais | `rendu-38-v5.mjs`, dérivé de `rendu-38-gf.mjs` (V2.a) ; déposé |
| largeurs | 390 et 1440 |
| thèmes | clair et sombre |
| passes | 2, la seconde en **ordre inversé** (`R38_ORDRE=ein-aus`) |

### Les deux cartes (règle `6a8i` de M4, réserve `8k88` de CTRL)

| moitié | fichier | clés | md5 de fichier |
|---|---|---|---|
| AUS | `read-from-cible-43-apres-V4.json` (CTRL, commit `0789caa5b5`) | 644 | **`6ec8b969c1db`** |
| EIN | `read-from-cible-43-apres-V5.json` (CTRL, commit `0789caa5b5`) | 809 | **`eed6182cfd61`** |

Le harnais imprime à chaque run, et **meurt** si un md5 diffère :
`[carte-aus] cles=644 md5fichier=6ec8b969c1db` et
`[carte] md5=eed6182cfd61 cible=809 prod=644 neuves=165 valeursChangees=0 clesPerdues=0`.

La garde AUS épingle le md5 **du fichier** — le nombre que CTRL publie dans la chaîne et que M4
cite dans `4v8w` — et non une re-sérialisation à moi, que personne ne pourrait vérifier. C'est une
correction par rapport au harnais V2.a, dont la garde de carte de base épinglait une forme compacte.

**La carte V5 est vérifiée par un second chemin** : reconstruite depuis les tables de
`VAGUES-43.md` (carte après V4 + les 165 lignes POSER de la section V5), elle est **octet pour
octet** identique au fichier de CTRL — 28 677 octets, md5 `eed6182cfd61`.

### Un mot sur la chaîne, parce qu'elle a bougé deux fois aujourd'hui

Ma copie de `VAGUES-43.md` était restée au commit `f7eb212a0b` (« HF2.f, chaîne recalculée sans
`mae:client` »), et j'ai failli en conclure que mes cartes V1.a et V2.a étaient périmées. Le commit
suivant, **`0789caa5b5`**, remet la chaîne d'origine. Leçon que je garde : la source d'une chaîne de
md5 est **le commit de CTRL**, pas la table du fichier, et pas le message d'une fenêtre.

## 2. Les bancs, et pourquoi ceux-là

23 bancs, pris **par programme** dans les jeux d'écrans déjà écrits (`stag`, `p26`, `x1ln`) :
aucun banc ne peut être perdu par recopie, et si un jeu bouge, ce run bouge avec lui.

Sonde : **`V1_TPL`, exactement celle du visuel V1.a**, sans un champ de moins —
`seiteUeber` (débordement horizontal de page), `nCoupes` (éléments dont le texte est rogné),
`nDehors` (éléments hors écran), `nVisibles`, `nKnopf`, `klassen`, et les boîtes de coque
(`zentraleKopf`, `navSeite`, `tabbar`, `kopf`). Chaque banc garde **ses** étapes de navigation ;
j'ajoute une attente de 3 500 ms et je regarde toute la page (`wurzel: "body"`).

**Garde E78** : la sonde ne lit jamais le texte d'un écran — seulement sa **longueur**
(`texteLang`) et son **empreinte** (`texteMd5`). Vérifié dans les mesures : `texte = null` partout.
Les chaînes que le harnais *saisit* (« RB-RS 101 », « Rendu 38 ») ne portent aucun nom de personne.

## 3. Atteignabilité des 165 clés — établie AVANT la première capture

Sans cette étape je n'aurais pas le droit d'écrire « 0 défaut », seulement « non observable ».

| classe | nombre |
|---|---|
| lecteur littéral dans `src/` hors bancs | **148** |
| **clé serveur seule** : 16 migrations SQL + 1 edge (`supabase/functions/notify/index.ts`) | **17** |
| introuvable | **0** |

Les 17 : `app_state.datei_waise_eng`, `app_state.fileindex_dispo_eng`, `backfill:nur_leere`,
`d8:buero_zeilen`, `d8:ohne_zuweisungen`, `d8:zuweisungen_zu`, `datei:eigene_mit_rolle`,
`konto.eine_fiche_ein_konto`, `ma:schichten_nur_versendet`, `ma:wa_ohne_verbergen`,
`notation:dispo_ohne_stellungnahme`, `notation:dispo_zusammenfassung`, `notify:id_stabil`,
`plan:sicht_pro_zelle`, `planung:nur_schreiben_plan`, `waechter:glocke_nur_mit_recht`,
`waechter:glocken_recht`.

**Donc, quel que soit le résultat** : ce visuel ne dit rien de ces 17 clés. Une capture d'écran ne
peut pas les voir. Carte déposée : `v5-cles-lecteurs.txt`.

## 4. Un défaut de MA grille, trouvé avant de lire les écarts

`stag_s04-todosall` rend `navigiert = false` sur ses quatre combinaisons, et des mesures
**identiques au md5 près** (`540fac3082ee`) à celles de `stag_s07-gfcockpit`.

La cause est lue dans la source, pas devinée : ce banc est en rôle `chefin`, et la carte AUS
(après V4) contient **déjà** `gf:profil_v2`. Or `gfMenuGruppe`
(`src/modules/koordination/gfKontrolle.js:205-209`) vide **tous** les groupes de menu de la chefin
sauf `GESCHÄFTSFÜHRUNG` — réduit au seul `gfcockpit` — et les trois de
`GF_NAV_BLEIBEN` (`PLANUNG`, `KOMMUNIKATION`, `UNTERKUNFT & FAHRTEN`). `todosall` n'y est pas.
La chefin **ne peut pas** y aller, par décision M4 `44fl`.

**Conséquences, que je n'enjolive pas :**
- le banc `stag_s04-todosall` mesure le cockpit GF **sans le dire** ; sa ligne est un doublon de `s07` ;
- `p26-unbest` et `p26-wa-unbest` rendent aussi le même écran (même `texteMd5`) ;
- **couverture réelle : 21 écrans distincts sur 23 bancs**, et `todosall` n'était pas couvert.

Je n'ai pas retiré `s04` (règle des trains) : je l'ai gardé tel quel et **ajouté** un jeu
`todomaster` qui ouvre `todosall`, `notation` et `verwaltung` en rôle `master`.

**Ceci vaut pour les autres fenêtres** : tout banc en rôle `chefin` du jeu `stag`, écrit avant que
le profil GF entre dans la base, mesure aujourd'hui le cockpit GF et non la vue qu'il nomme.

## 5. Le bruit — mesuré, et il est nommé

Méthode : comparer **la même** capture (même banc, même largeur, même thème, **même moitié**) entre
la passe 1 et la passe 2. Ce qui diffère là ne peut pas être un effet des clés.

| champ | captures où il bouge |
|---|---|
| `texteMd5` | **16 sur 184** |
| `nVisibles`, `nKnopf`, `nCoupes`, `nDehors`, `seiteUeber`, `nDialogA11y`, `nModulKopf`, `nZentraleKopf`, `texteLang`, `klassen` | **0 sur 184** |

Et le bruit n'est pas diffus : il est **confiné à deux bancs**, `stag_s06-assistent` et
`stag_s13-ma-team`, sur leurs 8 captures chacun, dans les deux moitiés. **21 bancs sur 23 sont
déterministes au bit près.**

C'est pour cette raison que mes signatures sont bâties sur `texteLang` (la **longueur**) et non sur
`texteMd5` (l'**empreinte**) : `s06-assistent` porte du bruit d'empreinte **et** un écart réel
(+2 boutons, longueur inchangée). Une méthode qui aurait écarté ce banc comme bruyant aurait perdu
son écart.

## 6. Le résultat

184 captures par passe, **0 erreur**, 368 captures en tout. 92 paires AUS↔EIN par passe.

| | |
|---|---|
| paires **sans aucun écart** dans les deux passes | **28** |
| paires avec écart, **même signature aux deux passes, en ordres opposés** | **64** |
| paires **divergentes** entre les deux passes | **0** |

### 6.1 La réponse à la question posée : aucun écran ne casse

**`seiteUeber`, `nCoupes` et `nDehors` valent exactement la même chose sous AUS et sous EIN, sur
les 92 paires, dans les deux passes.** Zéro débordement horizontal de page, zéro élément dont le
texte se met à être rogné, zéro élément qui sort de l'écran. Aux deux largeurs, dans les deux
thèmes, dans les deux ordres.

Sous les 165 clés de la V5, **aucun des 21 écrans mesurés ne casse**.

### 6.2 Les neuf familles d'écarts, toutes reproduites dans les deux ordres

| Δéléments | Δboutons | Δcaractères | paires | écrans |
|---|---|---|---|---|
| −2 | **+1** | −17 | 20 | Datencenter, Material (Miete), Durchführung, Dokumentation, Abwesenheiten |
| +1 | +1 | +26 | 12 | Unbestätigt (2 bancs, même écran), MA ▸ Profil |
| −2 | 0 | −40 | 8 | cockpit GF (2 bancs, même écran — voir § 4) |
| −31 | −7 | −447 | 4 | Postfach |
| −15 | −3 | −207 | 4 | QM-Cockpit |
| −2 | +1 | +235 | 4 | Stammdaten |
| 0 | +1 | +23 | 4 | LN |
| 0 | **+2** | 0 | 4 | Assistent |
| +8 | 0 | +352 | 4 | Kraftstoff ▸ Rückgaben |

Aucune de ces signatures **ne dépend de la largeur** : 390 et 1440 donnent le même Δ sur chaque
banc. Les deux clés de mise en page de la vague ne produisent donc aucun effet propre à une largeur.

Sept bancs sont **identiques** sur tous les champs nommés : `stag_s02-fzzuord`,
`stag_s03-fzliste`, `stag_s10-dispo-plan`, `stag_s11-ma-heute`, `stag_s12-ma-plan`,
`stag_s13-ma-team`, `stag_s14-ma-tank`.

**Ce que ces écarts ne sont pas** : l'artefact de position qui m'avait trompé sur B3. Là, un écart
reproduit deux fois dans le même ordre s'était retourné quand j'avais inversé l'ordre des moitiés.
Ici la passe 2 est en ordre inversé, et les 64 écarts gardent **la même signature, au chiffre près**.

## 7. Les assertions écrites avant lecture

Déposées à 14:55Z dans `v5-ASSERTIONS-ECRITES-AVANT.md`, pendant la passe 1, avant toute lecture.

| n° | ce que j'avais prédit | verdict |
|---|---|---|
| A1 | aucun banc ne rend `fehler`, aucun effondrement de `nVisibles` | **tient** — 368 captures, 0 erreur |
| A2 | `seiteUeber` reste 0 partout | **tient** — 0 sur les 92 paires, deux passes |
| A3 | l'écart de Durchführung se reproduit aussi en ordre inversé | **tient** — (−2, +1, −17) au chiffre près dans les deux ordres |
| A4 | `texteMd5` est le champ de bruit dominant | **tient**, et plus étroitement que je ne l'avais dit : il est le **seul**, et sur 2 bancs seulement |
| A5 | les écrans mitarbeiter bougent | **à moitié faux** — voir ci-dessous |
| A6 | un `nDehors` non nul n'est pas en soi un défaut | **tient** — 111 éléments hors écran sur Stammdaten à 390, **sous les deux moitiés** |
| A7 | une des deux clés `ui:` de mise en page change quelque chose à 390 | **RÉFUTÉE** — voir ci-dessous |

### A5 est à moitié fausse, et je l'avais écrite trop large

J'avais prédit que « les écrans mitarbeiter bougent », parce que `ma:heute_karte`,
`ma:meine_dokumente`, `ma:meine_meldungen` et `perf:ma_heute_wartet` sont dans les 165 et ont des
lecteurs client. **Un seul des cinq bouge** : MA ▸ Profil (+1 élément, +1 bouton, +26 caractères).
MA ▸ Heute, MA ▸ Plan, MA ▸ Team et MA ▸ Tank sont **identiques** sur tous les champs nommés.

Mon erreur de raisonnement, que je nomme : j'ai conclu d'un lecteur **existant** à un effet
**visible**. Avoir un lecteur dans le paquet ne dit pas que la branche est prise sur cet écran, ni
que ce qu'elle change se voit. L'atteignabilité d'une clé est une condition nécessaire, pas
suffisante — c'est la même leçon que la méthode `irpl`/`v8ul` m'impose dans l'autre sens.

### A7 est réfutée

`ui:responsive_gesamt` n'a qu'un lecteur, `src/styles/responsiveGesamtSchalter.js:25`, et
`ui:bereich_pastille_ziel` qu'un seul, `src/modules/gemeinsam/modulBereiche.js:82`.
**Aucune signature de la grille ne dépend de la largeur** : 390 et 1440 donnent exactement le même
Δ sur chacun des 23 bancs. Les deux clés de mise en page de la vague ne produisent donc aucun effet
propre à une largeur, sur les 21 écrans mesurés.

Je l'avais posée en écrivant qu'elle sonnait comme de la mise en page, et qu'un nom n'est pas une
preuve. C'était bien un nom, et pas une preuve.

## 8. Ce que ce visuel NE dit PAS

- **Rien sur les 17 clés serveur** de la vague (16 migrations SQL, 1 edge). Une capture d'écran ne
  peut pas les voir. Pour elles j'écris « non observable, cause : clé serveur, aucun lecteur
  client » — jamais « 0 défaut ».
- **Aucune cause clé par clé.** 165 clés ; sur les 26 de la V1 la bissection m'avait pris quatre
  runs. Les neuf familles sont identifiées et reproductibles ; **leurs causes ne sont pas nommées**,
  sauf celle du § 4 (le cockpit GF), lue dans la source.
- **Rien sur le bornage des droits.** Une capture ne prouve pas qui a le droit de lire quoi ; le
  Datencenter m'a pris cette leçon (lock `B3.b`), le bornage s'atteste côté données.
- **Rien sur les écrans non couverts.** 21 écrans distincts mesurés, plus les trois du complément.
  La vague touche des domaines que la grille n'ouvre pas : `projekte`, `rentab`, `urlaubverw`,
  `fzkosten`, `fzereignis`, `lage`, `showroom`, `koord`, `defizit`.
- **Rien sur la prod ni sur le staging** : build local, aucune clé `VITE_SUPABASE_*`. Je n'ai rien
  posé, rien déployé, rien allumé.
- **Rien sur ce qui se voit à l'œil et que la sonde ne compte pas.** Elle compte des éléments, des
  boutons, des coupes, des longueurs et des boîtes de coque. Un libellé devenu faux, une couleur
  illisible, un ordre de lecture absurde ne feraient bouger aucun de ces chiffres.

## 9. Le complément : les trois écrans que la grille n'atteignait pas

Jeu `todomaster`, en rôle **master**, même carte, même sonde, mêmes largeurs et thèmes, une passe.

| banc | `navigiert` | Δdébordement / Δcoupes / Δhors-écran | Δéléments | Δboutons | Δcaractères |
|---|---|---|---|---|---|
| `todosall-master` | **true** | 0 / 0 / 0 | −2 | +1 | −17 |
| `notation-master` | **true** | 0 / 0 / 0 | −2 | +1 | +71 |
| `verwaltung-master` | **false** | 0 / 0 / 0 | (−45) | (−6) | (−12) |

**`todosall` est désormais couvert**, et il porte la même signature `(−2, +1, −17)` que les cinq
autres écrans de la famille la plus large : **elle touche donc six écrans**, ce qui renforce la
cause partagée. `notation` est couvert aussi, et ne casse pas.

**`verwaltung` n'est PAS couvert** : `navigiert = false`. Ses chiffres sont entre parenthèses et je
ne les rapporte **pas** comme un écart de Verwaltung — avec une navigation échouée, les deux moitiés
n'ont pas regardé le même écran, et la grandeur du Δ le montre. Je n'ai pas cherché la cause, faute
de temps avant V5.d ; la vue existe (21 citations dans `App.jsx` et `roles.js`), donc c'est
vraisemblablement un identifiant de vue différent dans le menu. **Verwaltung reste à mesurer**, et
la vague y pose 9 clés.

Sur les trois bancs, **`seiteUeber`, `nCoupes` et `nDehors` restent à zéro de part et d'autre** —
y compris sur celui qui n'a pas navigué.

## 10. Ma carte N'EST PAS celle du staging — ce que ma grille ne couvre donc pas

M6 m'a demandé un contrôle nav du V4 posé au staging (650 clés, `4f0a3000a558`). **Ma grille porte
sur la chaîne PROD** : AUS = « après V4 » prod, 644 clés, `6ec8b969c1db`. Ce ne sont pas les mêmes
cartes, et je ne prétends pas avoir mesuré le staging.

J'ai chiffré l'écart sur l'état V3, dont les deux cartes sont déposées (prod 611 `aaab743c486c`,
staging 617 `c974a14f12b0`) :

| | |
|---|---|
| clés au staging et pas en prod | **6** |
| clés en prod et pas au staging | **0** |
| valeurs différentes | **49** — toutes des horodatages `kvs:*:seit`, **sauf une** |

Les six : `app_state.datei_waise_eng` = `"ein"`, `datencenter:nur_sichtbare_quellen` = `"an"`,
`fuhrpark:schaden_jedes_fahrzeug` = `"an"`, `kvs:lohnsaetze` = `"tables"`, `kvs:lohnsaetze:seit`,
`planung:arbzg_ausnahme_gf` = `"an"`.
La valeur qui diffère hors horodatage : **`josan.vorwarnen`** — `"aus"` en prod, `"ein"` au staging.

**Et le point qui compte pour la pose V5 au staging** : **trois de ces six clés appartiennent à la
vague V5 elle-même** — `app_state.datei_waise_eng`, `datencenter:nur_sichtbare_quellen`,
`fuhrpark:schaden_jedes_fahrzeug`. Elles sont donc **déjà allumées au staging** avant V5.

Conséquence, que je ne peux pas déduire à la place de celui qui posera : une grille faite au staging
montrerait un écart **plus petit** que la mienne, parce que ces trois clés seraient dans les deux
moitiés et non dans la seule moitié EIN. Inversement, mon « aucun écran ne casse » porte sur un AUS
où elles sont **éteintes** — c'est le cas le plus exigeant des deux pour ces trois clés, puisque
chez moi elles s'allument pendant la mesure. Je ne transporte pas pour autant mon verdict au
staging : `josan.vorwarnen` et les deux clés hors V5 n'y sont pas dans le même état, et je ne les ai
pas mesurées.

## 11. `ui:fehlerzustand` : mon hypothèse de source, RÉFUTÉE par la mesure

J'avais lu dans la source, et écrit comme **hypothèse non mesurée**, que la famille la plus large
(−2 éléments, +1 bouton, −17 caractères ; six écrans) venait de `ui:fehlerzustand` : la clé fait
prendre `schalterQuelle` comme `quelle` dans `Empty` (`legacy/App.jsx:922`), et
`LeseFehlerHinweis` (`components/LeseFehler.jsx:28`) remplace alors le vide par
« Konnte nicht geladen werden … » plus un bouton « Erneut laden ».

**Posée seule sous EIN, cette clé ne change rien.** 72 captures, 9 bancs, deux largeurs, deux
thèmes : Δéléments = 0, Δboutons = 0, Δcaractères = 0 **partout**, y compris sur les cinq écrans de
la famille.

La pose est vérifiée, et pas seulement annoncée : le harnais enregistre `cleWert` par capture —
`None` sous AUS, `"an"` sous EIN, sur les 36 captures de chaque moitié. Le run imprime
`[v5solo] cles posees sous EIN : ui:fehlerzustand`.

**La cause de la famille `(−2, +1, −17)` reste donc inconnue.** Je ne la remplace pas par une autre
hypothèse : j'avais une lecture de source cohérente, elle est fausse, et c'est la mesure qui l'a dit.

### Et un défaut de ma sonde, que je n'ai vu qu'après

Cette même sonde devait compter `.lese-fehler`, `[role=alert]`, `.empty` et les boutons
« Erneut laden », injectés dans `V1_TPL` par remplacement de chaîne. **L'injection n'a pas mordu, et
le run a mesuré avec `V1_TPL` sans le dire** : les quatre compteurs sont revenus `undefined`.
J'ai failli écrire « l'état d'erreur n'apparaît ni d'un côté ni de l'autre » alors que je n'en avais
**rien mesuré**.

Ce qui tient malgré ce défaut : la réfutation ci-dessus ne repose que sur les champs de `V1_TPL`,
qui ont bien fonctionné. Ce qui ne tient pas : je ne sais pas si l'état d'erreur s'allume.

Deux gardes ajoutées au harnais déposé, parce qu'une injection qui ne mord pas doit **tuer** le run
et non rendre une autre sonde :
`if (!V5F_SRC.includes(V5F_ANCRE)) throw` et
`if (!String(V5F_TPL).includes("nLeseFehler")) throw`.

## 12. Postfach et QM-Cockpit (demande M6, 16:51Z) — et une RÉTRACTATION

Sonde dédiée (`v5sig`) : elle décrit chaque élément visible par sa **structure** — balise, classes,
`data-anker`, `role`, dimensions, nombre d'enfants, **longueur** du texte — et ne lit **jamais** le
texte d'un élément. Postfach est une boîte de réception : elle porte des noms. Aucun nom ne transite.

Trois mesures : la grille, puis l'écran **isolé** (2 bancs) à 3 500 ms, puis le même à **15 000 ms**.

| écran | grille | isolé 3,5 s | isolé 15 s |
|---|---|---|---|
| Postfach | 510 → 479 él. | **510 → 479** | **510 → 479** |
| QM-Cockpit | 402 → 387 él. | **295 → 387** | **295 → 387** |

### 12.1 Postfach : solide, et voici ce qui disparaît

Les trois mesures concordent au chiffre près, et l'attente longue ne change rien : ce n'est donc
pas un effet de fenêtre de mesure. Sous EIN, l'écran perd **45 éléments et 9 boutons**, et en gagne
14 et 1.

**Les neuf boutons qui disparaissent, par leur ancre** — le panneau d'actions du LN-Postfach :
`ln-postfach.annehmen`, `ln-postfach.archivieren`, `ln-postfach.freigeben`,
`ln-postfach.korrektur`, `ln-postfach.oeffnen`, `ln-postfach.prio`, `ln-postfach.zuordnen`,
le bouton de sélection `ln-postfach.waehlen`, et un `button.jd-g.jd-g-tun`.

Disparaissent avec eux la ligne sélectionnée et son en-tête (`div.lnp-kopf`, `div.lnp-akt`,
`div.lnp-aufgabe[ln-postfach.aufgabe]`) et le bandeau `josan-band-kopf`.

**Apparaissent** : un **état vide** (`div.empty`, 1042×96 px), une petite section
`section.lnp.lnp-klein[ln-postfach]`, une liste `div.lnp-liste[ln-postfach.zutun]`, et un
`button.jd-zeile-knopf[josan-band-zeile]`.

**En mots** : sous EIN, le Postfach n'a plus de ligne sélectionnée. Les sept actions qu'on pouvait
faire sur un élément — accepter, archiver, libérer, corriger, ouvrir, prioriser, affecter — ne sont
plus à l'écran, remplacées par un état vide et une liste « à faire » réduite. **Rien n'est coupé,
rien ne sort de l'écran** ; ce sont bien sept actions nommées qui ne sont plus offertes.
**Je ne sais pas si c'est voulu** : ma sonde compte, elle ne juge pas. C'est le point à comparer
avec la prévision M5.

### 12.2 QM-Cockpit : je RETIRE le « −15 éléments, −3 boutons »

Mesuré isolément, l'écran ne perd rien : **il gagne 92 éléments et 18 boutons**, dont **18 boutons
`qm.fakt.oeffnen`** (88×28 px) et une vingtaine de `li.qmu-f.qmu-rot[qm.fakt]`. Le seul bouton perdu
est le `button.jd-g.jd-g-tun`, commun aux deux écrans.

L'explication de l'écart entre mes deux mesures : **l'état AUS de cet écran dépend de ce qui a
tourné avant lui** — 295 éléments en début de run, 402 au milieu de la grille — alors que son
**état EIN vaut 387 dans tous les cas**. L'attente longue ne corrige rien : ce n'est pas un rendu
inachevé, c'est l'état du monde qui a changé.

**Donc :** mon chiffre de grille `(−15, −3)` comparait un AUS « réchauffé » à un EIN stable. Il est
position-matched dans la grille (même rang dans chaque moitié), ce qui explique qu'il se reproduise
dans les deux passes — mais il ne décrit pas ce que la vague fait à cet écran. **Ce que la vague
fait à QM-Cockpit, c'est faire APPARAÎTRE 18 boutons « ouvrir le fait », pas faire disparaître
quinze éléments.** Je retire le `(−15, −3)` du tableau du § 6.2 pour cet écran — sans l'effacer,
pour qu'on puisse relire comment je m'étais trompé.

### 12.3 Ce que cette rétractation apprend sur ma grille

Une grille dont tous les écarts se reproduisent en ordres de moitiés inversés **n'est pas pour
autant à l'abri** : l'inversion des moitiés ne teste pas la position du banc **à l'intérieur** de sa
moitié, et l'état du monde local change pendant un run. Les 64 écarts du § 6 restent exacts comme
**comparaisons position-matched** ; ils ne sont des effets de la vague que pour les écrans dont
l'état ne dépend pas du rang. Postfach en est un, QM-Cockpit n'en est pas.

**Je n'ai pas vérifié les sept autres familles de ce point de vue**, faute de temps avant V5.d. Le
contrôle coûte un run isolé par écran (~2 min chacun) et je le propose en suite.

### 12.4 La clé, elle, n'est pas nommée

M6 demandait aussi **quelle clé** cause la disparition. Je n'ai pas pu la poser : mon temps est passé
dans la rétractation ci-dessus, qui me semblait prioritaire sur une attribution. Les candidats, par
leurs lecteurs dans la source : pour Postfach `ln:postfach_tafel`, `postfach:lohn`,
`postfach:unterkunft`, `notifications:postfach_ohne_ziel_kein_plan` ; pour QM `qm:kontrolle_je_besuch`,
`qm:nk_bewertung_offen`, `qm:nk_eigene_glocke`, `nk:keine_doppel_massnahme`, `audit:kennzahlen_schirm`.
Le harnais est outillé (`R38_V5SOLO`), le run coûte ~6 min pour les neuf clés sur ces deux bancs,
puis une division. **Je ne le lance pas de mon chef si ça retarde V5.d.**
