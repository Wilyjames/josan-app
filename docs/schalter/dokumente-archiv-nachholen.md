# dokumente:archiv_nachholen

- **Clé** : `dokumente:archiv_nachholen` (carte `app_config.read_from`) — valeur allumée : `"an"` (lecteur `schalterAn`, `src/lib/schalterKarte.js`). Absente ou autre valeur : éteinte.
- **Lecteur** : `src/lib/dokument/ablage.js` (`vorgaengerAuslagern`) ; la boucle est `archivNachholen` dans `src/lib/dokument/versionenArchiv.js`.
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF13). Allumage après R9 au staging.
- Ne sert que si `dokumente:archiv` est allumée (elle l'est en prod).

## Constat (prod, lecture seule, 17.11.2026)

`state:dokumente` pèse 7,6 Mo : 846 fiches, dont 529 versions dépassées **archivables** (4,6 Mo). Dernier archivage
automatique : 11.11 14:13Z ; 138 versions neuves depuis. Le geste demande l'archivage de la version dépassée UNE
fois, juste après l'écriture. À ce moment le blob est « veraltet » (écriture par lignes, rattrapée par le cron de la
minute) : sous `dokumente:archiv_ohne_warten`, la porte répond `nachzug_ausstehend`. La fiche de cette clé dit
« le client réessaie plus tard » — aucun code ne le faisait. La clé grossit, et tout le circuit Dokumente avec elle.

## Ce qu'elle change

- **Éteinte** : comme avant (une seule demande).
- **Allumée** : après un refus DOUX (`nachzug_ausstehend`, `beschaeftigt`, `kollision`), la demande repart 75 s plus
  tard avec la version RELUE de la clé (`sKopf`), au plus trois fois. Un refus qui tranche (`gehalten`,
  `fiche_fehlt`, `unlesbare_fiche`, porte en panne) arrête tout de suite. Le geste n'attend pas : c'est un ménage.
  Le serveur rejuge chaque demande (signature, sortie, Umlauf, version en vigueur) : rien ne part qui ne partait pas.
- **Allumée, aussi (R9 staging 17.11, M6.DIAG)** : quand l'onglet ne connaît pas la version de la clé juste après son
  écriture (`gelesenVersion` vide ou `v` nul → sortie `ohne_version`, AVANT la porte), la même boucle part : elle relit
  la version (`sKopf`) puis demande. Éteinte : sortie muette, comme avant. Au staging, la R9 a vu trois versions
  dépassées d'un LN sans AUCUNE demande d'archivage : c'est la seule sortie silencieuse que la clé ne couvrait pas.
  Mesuré ensuite (17.11 soir) avec la carte de la prod ENTIÈRE : sous `schreib_zeile.dokumente` = ein, le LN s'écrit
  par `dokumente_zeilen_setzen`, qui ne pose aucune version dans l'onglet — c'est le chemin du staging. Le rattrapage
  relit la tête après son attente (la tête de `state:dokumente` est en cache ≤ 15 s sous `lesen:frische_15s`, l'attente
  de 75 s la dépasse) et archive. Banc : `src/__tests__/hf13-karte-1117/` (rouge sur 4ed30914fe, vert ici).

## Ce qu'elle ne fait pas

Elle ne rattrape pas l'arriéré : les 529 versions déjà dépassées partent par le passage de lot existant
(`dokumente_vorversionen_auslagern`, comme `prod-4s-1` du 31.10, avec sa sauvegarde et son `rueckweg`) — geste de
déploiement, pas de code.

## Preuve

`src/__tests__/hf13/hf13-dok-archiv-nachholen.test.js` ; `src/__tests__/hf13-tables-1117/` (pglite, clés de la prod :
le chemin du planFolger archive ; version inconnue → rattrapée sous la clé, muette sans elle).

## Retour arrière

Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes).
