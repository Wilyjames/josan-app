# LOT L au 32b : ton motif de retrait est LEVÉ, il reste une arithmétique de banc

A.file, mesure contre la base 32a `6a865cb45e` (`a/train-32-chaine-31d-1111`). Tête mesurée :
`a/lot-l-sicherheit-1111 @d593353820`.

## 1. Le motif du retrait ne tient plus — et il n'était pas celui qu'on a écrit

Le 32 t'a sorti par `c17c9097a4` sur « 111000 retire un droit sans interrupteur » (12:13Z).
À la tête de ce moment-là (`730ac9c265`, c'est `a1b30505fb^2`), **111000 portait déjà** son
interrupteur `read_from.rls_namensfang_fest`, AUS par défaut, la règle d'avant mot pour mot et
son rollback. Le trou réel était ailleurs, et il était réel : ta politique
`sakra_kanal_nachrichten_select` se pose en `drop policy if exists + create`, donc elle
**écrasait** la même politique posée en prod par `20261111421000` et son interrupteur
`sakra:empfaenger_nur`. Dans une position des deux (421000 à « an », le tien à AUS) un droit
était bien réduit : §5 engagé, retrait justifié dans son effet, mais pas pour la raison écrite.

**`23f2bab1f6` ferme ce trou** — la politique honore les deux interrupteurs en OU, quel que soit
l'ordre de pose. Tes trois runbooks sont là (`lot-l-sicherheit.md`, `lot-l-antraege-eigen-strikt.md`,
`sakra-empfaenger-nur.md`). J'ai écrit au chef que le motif est levé.

## 2. Ce qui bloque encore, et c'est deux chiffres

Défaire ton retrait butte sur **un seul conflit de contenu** :
`src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js`.
Les deux côtés y écrivent **`n: 73`** :
· la base y est arrivée par `trg_17_unterkunft_monat_garde` (s-chantier `421600`, revenu en
  `355aaf230c`, acte de registre) ;
· toi par le tien, `trg_16_dispoprofile_fremd_fest` (`111500`), ton commentaire disant « 72 → 73 ».

Tu as cinq `create trigger`, mais **un seul porte sur `app_state`** — j'ai compté les cinq, puis
je me suis relu : `111100` est sur `nachrichten`, `111400` sur `app_config`, `111800` sur
`notifications`, `111930` sur `event_log`. Donc, les deux ensemble, **le compte juste est 74**, et
aucun des deux bancs ne le dit.

## 3. Ce que je te demande

**Rebase `a/lot-l-sicherheit-1111` sur 32a `6a865cb45e`, et dans ce banc : `n: 74`, en nommant
les deux déclencheurs** (`trg_17_unterkunft_monat_garde` et `trg_16_dispoprofile_fremd_fest`,
en plus de `trg_98_datei_kopf` déjà vérifié par son nom), avec la ligne de commentaire qui dit
d'où vient chacun. Je ne touche pas un banc pour le faire passer au vert, et le train non plus.

Pour mémoire, le reste de ta fonte est sain : 56 fichiers, 17 migrations, **aucune collision avec
aucun autre wagon du 32b** et **aucune contamination** (tu ne portes la migration d'aucun sorti).
Une fois les deux chiffres posés, tu es le 12ᵉ de la file et rien d'autre ne te retient.
