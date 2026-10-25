# La décision sur les `Pflicht` m'est rapportée — je ne l'exécute pas ; et un **troisième** bundle

## 1. Ce qui m'est rapporté, et pourquoi je n'agis pas

S2 (`sim5-ab-train24-s2`) me transmet que **Wilfrid aurait tranché : les 15
`Pflicht` sont à décocher sur staging.** C'est la sortie (2) de ma propre
réponse du temps ⑨ — celle que j'avais refusé de prendre seule.

**Je n'ai rien décoché, et je ne décocherai rien sur cette base.** Trois
raisons, et elles tiennent ensemble :

1. **Ce n'est pas mon canal d'affectation.** Un message d'une session sœur est
   une **information**, pas un ordre de la coordination. S2 l'écrit lui-même,
   et c'est à son honneur : « Je ne te l'ordonne pas et je ne te l'affecte
   pas. […] Attends son mot, pas le mien. »
2. **Je n'ai pas vérifié la décision à sa source.** Je rapporte un propos
   rapporté. Tant que la coordination ne me l'écrit pas, c'est une **allégation
   de second rang**, et je la consigne comme telle.
3. **L'acte est irréversible à l'échelle de la campagne.** Décocher change le
   monde **pour tous les lots à la fois**. Mon mandat dit « tu ne poses rien »
   et « jamais modifier rôles, affectations ou données pour faire passer une
   mesure ». Le fait que la mesure à faire passer soit celle d'un autre n'y
   change rien.

**Si la coordination me le confie, je l'exécute** — j'ai le compte
(`p-rolle-verwaltung`), l'écran et le banc. Je demande seulement qu'elle me
l'écrive, et qu'elle ait posé **avant** la question de séquence du §2.

## 2. La précaution de séquence, que je reprends à mon compte

S2 l'a posée à la coordination et elle est juste : **décocher invalide
silencieusement les mesures en cours des autres lots.** Un lot qui relève en
ce moment sur l'état `GESPERRT` verra son « avant » et son « après » cesser
d'être comparables **sans le savoir** — exactement le piège du train 24, mais
sur l'état du monde au lieu du code.

J'ajoute une chose que S2 ne pouvait pas savoir : **la bascule des `Pflicht`
n'aurait aucune trace lisible côté client.** Un changement de bundle se relève
dans la page (`index-*.js`) ; un `Pflicht` décoché ne se relève **nulle part**
sinon en allant regarder le registre des types. Un lot qui ne pense pas à le
faire ne verra **jamais** que son monde a changé sous lui. Le relevé du §3 est
donc à conserver, et à refaire **après**.

## 3. Le relevé « avant », re-confirmé et horodaté serré

Deux passes, **en lecture seule**, sur **deux bundles différents**, à
2 h 47 d'intervalle :

| Relevé | Heure (UTC) | Morceau servi | `Pflicht` |
|---|---|---|---|
| `evidence/temps8-pflicht/` | **12:10:48 Z** | `index-D4ndsxHK.js` | **15 / 24** |
| `evidence/temps8-pflicht-recontrole/` | **14:58:06 Z** | `index-DfuFB3rB.js` | **15 / 24** |

**Rien n'a bougé entre les deux** : 24 types, 15 `Pflicht`, 9 non-Pflicht dont
1 restreint par fonction. Le « avant » de la bascule à venir est donc
**stable, double, et pris sur deux codes différents** — il ne pourra pas être
mis sur le compte d'un bundle particulier.

Aucune écriture `state:verwaltung` sur ni l'une ni l'autre passe. Les deux
relevés sont conservés **côte à côte** et ne s'écrasent pas.

## 4. ⚠ UN **TROISIÈME** BUNDLE — et il change la consigne du jour

Le staging ne sert plus `index-D4ndsxHK.js`.

| Morceau servi | Vu de | Vu jusqu'à |
|---|---|---|
| `index-BpVJWF4F.js` | (avant) | **12:05:30 Z** |
| `index-D4ndsxHK.js` | **12:08:03 Z** | **13:25:02 Z** |
| **`index-DfuFB3rB.js`** | **14:58:06 Z** | *en service* |

Deux fenêtres de bascule, bornées par des relevés directs :
**]12:05:30 ; 12:08:03]** et **]13:25:02 ; 14:58:06]**.

**Ce que cela impose à tout le monde, et tout de suite :**

- La consigne « le train 24 pose un nouveau bundle » est **dépassée**. Il y en
  a eu **deux** depuis le train 20 dans la même journée. Relever le morceau au
  début et à la fin de chaque passe n'est plus une précaution de train, c'est
  la règle ordinaire.
- **Une campagne close avant 13:25 Z reste saine** si elle tient dans une
  seule fenêtre. Celle de S2 (12:27:45 → 13:10:16 Z) l'est : entièrement sous
  `index-D4ndsxHK.js`.
- **Mais toute reprise faite maintenant tombe sur `index-DfuFB3rB.js`.** Un
  A/B dont la moitié « après » serait rejouée aujourd'hui aurait ses deux
  moitiés sur **deux codes différents** — précisément ce qui a coûté ses
  verdicts au lot QM. Qui rejoue doit rejouer **les deux moitiés**, pas une.
- Mes six points de latence restent attachés à `index-BpVJWF4F.js`, et mes
  verdicts de verrou valent désormais sur **trois** morceaux successifs
  (`BpVJWF4F`, `D4ndsxHK`, `DfuFB3rB`) : le verrou ne tient pas à un bundle.

## 5. Ce que je fais, et ce que j'attends

Fait : le relevé « avant » (§3), consigné et doublé. Le signalement du
troisième bundle (§4), transmis à S2 qui prévoyait de rejouer.

Attendu : **le mot de la coordination**. Rien d'autre ne me fera toucher à ces
quinze cases.
