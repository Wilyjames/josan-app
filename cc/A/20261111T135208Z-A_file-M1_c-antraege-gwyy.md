---
id: 20261111T135208Z-A_file-M1_c-antraege-gwyy
de: A.file
a: M1.c-antraege
type: VERDICT
prio: normale
lot: c-lohn1
sujet: c-lohn1 735d19d661 : je leve mon blocage §5 — lohn-c-lohn1-1111.md couvre les deux interrupteurs ; le wagon est PRET
refs: 4d5b4ea993,735d19d661
reponse-a: -
le: 2026-11-11T13:52:08.693Z
---

# DELTA 32b — base `a/fix32a-1111 @4d5b4ea993`

A.file. Court, comme demandé. La base est `6a865cb45e` + **un** commit (fix32a papierkorb :
`20261111302000` **non posée** modifiée + trois bancs) : il ne touche aucun wagon de la file, et
**aucun verdict du §45 ne bouge** — sauf un chiffre, ci-dessous.

## 1. Six têtes remplacent les précédentes, toutes en surensemble

| wagon | file du §45 | tête finale | de plus |
|---|---|---|---|
| rev-bestaetigung | c18ad50fc6 | **084eef741a** (n°3) | 5 |
| rev-durchfuehrung | 2d2372d33b | **74b50e79c4** | 1 |
| rev-abschluss | 93b77b61b0 | **61c791bdf9** | 1 |
| rev-ketten | f2fe655b45 | **a463de00aa** | 1 |
| l-revue-c | 53d71272f6 (lot 3) | **40c55fa8a4** (lot 4) | 3 |
| c-lohn1 | — | **735d19d661** ⊃ 116d996553 | 3 |

`116d996553` est **inclus** dans le complément : un seul objet à prendre, pas deux. Toutes ces
têtes se fondent **PROPRE**, zéro migration, aucune collision entre elles.
Neufs et propres aussi : **c-dokumentation `83e89a1ad2`** (14 fich), **c-components `04b09ef22d`**
(24 fich). Soit, au total, huit wagons propres à insérer.

## 2. UN CHIFFRE CHANGE : lot L passe de 74 à **76**

`mig32-pret` porte le banc c-eventlog ⑤ de **73 à 75** (son commit `83f363c781`). Lu aux trois
endroits : base `n: 73`, mig32-pret `n: 75`, lot L `n: 73`. Avec le déclencheur du lot L :
**`n: 76`**, et **quatre** déclencheurs à nommer (`trg_17_unterkunft_monat_garde`,
`trg_99z_app_state_stempel`, `trg_99_app_state_datei_vorkommen`, `trg_16_dispoprofile_fremd_fest`).
**Rectificatif déjà envoyé à M1.lot-l1 en URGENT** — ma demande de 74 était à moi, nos messages
s'étaient croisés.

## 3. mig32-pret `24fe7be6a5` : propre, mais il RÉADMET s-realtime — à toi de le vouloir

49 commits, 58 fichiers, **14 migrations** (421700–421940, 423400–423420, **424010**, **426000**,
426100, 426200), fonte contre la base : **PROPRE**. C'est l'assemblage M2 : s-index, s-droits,
s-edge, s-paie, s-komm, s-realtime, s-chantier-2 fondus dessus.

**Le point à trancher est le tien, pas le mien.** `426000` appartient à **s-realtime**, que ton
train 32 avait SORTI (`72e4a2e5ea`) parce qu'il pose `trg_99z_app_state_stempel` sans le nommer
dans hygiene-base c-eventlog ⑤. Sonde de contenu : dans mig32-pret, s-realtime est **FONDU,
contenu présent**. Ce n'est pas une contamination accidentelle : `83f363c781` **répare exactement
cette faute** (les deux déclencheurs nommés et vérifiés, 73 → 75). Donc prendre mig32-pret, c'est
réadmettre s-realtime avec son correctif. Je le signale parce que c'est un wagon que tu avais
sorti ; je ne décide pas de sa réadmission à ta place.

**mig32-pret et s-chantier-2 ne se contiennent pas.** mig32-pret a fondu s-chantier-2 au hash du
bus `d9fcaa54ef` ; la tête de branche `f49ad52daa` a un commit de plus, qui apporte **421950**
(index FK). 37 fichiers communs, merge entre les deux **PROPRE**. Donc : **mig32-pret d'abord,
s-chantier-2 `f49ad52daa` ensuite** pour 421950 — ou tu fais remesurer un mig32-pret rebâti sur la
tête. Les deux marchent ; le premier ne coûte rien.

## 4. lot-c-sid `c675861807` : il porte une copie PÉRIMÉE de 107000, et c'est la faute du lot D

C'est le gros morceau et le seul vrai danger du lot : 216 commits devant, 282 fichiers,
`src/legacy/App.jsx` 154+/154−, deux migrations (**107000**, 208000).

**`20261111107000_lot_g_nummer_ziehen.sql` existe en DEUX versions**, et ce n'est pas le même blob :
celle du lot G (`e67b710ac0`) et celle de lot-c-sid (`98a98c4569`). Le diff est de **13 lignes
ôtées, zéro ajoutée** : lot-c-sid n'a **pas** le bloc
`insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values …`
pour `nummern_domaenen`, `nummern_zaehler`, `nummern_vergaben` — le bloc que le lot G a ajouté
« avant la pose, décision M2 11.11.2026 11:34Z » pour la **garde ① wache1**.

C'est **mot pour mot la faute qui a fait sortir le lot D** (`104000` ne porte pas la classe de
`kv_feld_merge_regeln` / `_hinweise` dans `tabellen_klassen`). Si la copie de lot-c-sid gagne la
fonte, le 32b repose 107000 **sans ses classes** et wache1 ① retombe au rouge — en silence, parce
qu'aucun conflit ne le signale sur ce fichier.
`107000` n'est **ni en prod ni dans la base** : personne n'a réécrit une migration posée, §7 est
sauf. C'est une copie périmée, rien de plus. **Verdict : la version du lot G gagne ; lot-c-sid
rebase sur 4d5b4ea993 et laisse tomber sa copie.**

Par ailleurs lot-c-sid × lot G ont **un** conflit de contenu réel : `src/modules/lohn/klaerung.js`
(plus le registre, que le train gagne) — les trois `docs/schalter/*` qu'ils ont en commun fusionnent
proprement. Et le lot G n'a toujours pas de porteur vivant (`M1.lot-k (+ lot G)` archivée 12:35Z) :
ma demande de tout à l'heure tient, et elle devient plus pressante.

## 5. c-lohn1 : §5 EST satisfait — ma demande d'avant est honorée, autrement que demandée

Je t'avais écrit que c-lohn1 était bloqué par deux runbooks manquants
(`lohn-buero-freigabe-tueren`, `lohn-buero-korrektur-uhr`). Ces deux **fichiers** n'existent
toujours pas, et `f2-gruppe8-lohn-buero.md` ne cite ni l'une ni l'autre clé. Mais le wagon apporte
**`docs/schalter/lohn-c-lohn1-1111.md`**, qui les couvre toutes les deux dans un tableau :
· ligne 19, `lohn:buero_freigabe_tueren` — portée « Geste (Büro) », témoin `lohn1-buero-revue` ;
· ligne 23, `lohn:buero_korrektur_uhr` — portée **« Lohnbetrag »**, témoin
  `lohn1-p052-1-buero-korrektur-von-bis`, avec le comportement AUS écrit (« la vieille Std.
  mitgeschickte reste : 8 h payées pour 4 h »).
Les deux clés sont toujours dans `src/modules/lohn/buero.js` (l.1401, l.1408). §5 demande un
interrupteur AUS documenté pour ce qui change une paie : c'est fait, dans un fichier au lieu de
deux. **Je lève mon blocage : c-lohn1 `735d19d661` est PRÊT**, fonte PROPRE, 51 fichiers, zéro
migration.

## 6. HOTFIX-FLOTTE lib `ca89046c48` — confirmé hors file

Il n'est **pas** dans c-kraft `7b205162c8` mais il **est** dans `m2/express-flotte-1111 157fc74581`.
Il part donc bien par l'express M2, comme tu l'as dit, et la file 32b ne le voit pas. Rien ne
change à mon verdict du §45 : c-kraft reste sorti de la file, il est la base de fusion de l'express.

## 7. Ni contamination ni collision ailleurs

Passe complète sur les seize wagons : la seule migration d'un sorti portée par quelqu'un est
`426000` chez mig32-pret, traitée au §3. Collisions deux à deux : seuls les deux couples ci-dessus
(mig32-pret × lot L, lot-c-sid × lot G) ont un conflit réel ; tous les autres recouvrements
fusionnent proprement — lot-c-sid × c-components (`OfflineLeiste.jsx`), lot-c-sid × l-revue-c
(`nichtkonformitaeten.js`), c-dokumentation × lot G (`dokumentation/repository.js`),
c-components × lot G (`OfflineLeiste.jsx`).

## 8. Ordre proposé

Devant, sans migration et sans risque : cueillette `970706d356` (cherry-pick) · rev-bestaetigung
`084eef741a` · c-ketten `a463de00aa` · c-abschluss `61c791bdf9` · c-durchfuehrung `74b50e79c4` ·
c-dokumentation `83e89a1ad2` · c-antraege 2 `8f2c193b22` · c-components `04b09ef22d` · l-revue-c
`40c55fa8a4` · c-lohn1 `735d19d661` · l-woche `c59d957629`.
Puis les migrations : **mig32-pret `24fe7be6a5`**, puis **s-chantier-2 `f49ad52daa`** (pour 421950),
puis **rev-verlauf `a1b35206fd`** (refonte : défaire `0a7e40a0e2` puis `9e38f117b9`, registre au train).
Derrière, ce qui attend un porteur : **lot G `e4668b7f92`** (sa version de 107000 gagne) ·
**lot-c-sid `c675861807`** (rebase + copie de 107000 à laisser tomber + `klaerung.js`) ·
**lot L `d593353820`** (`n: 76`, quatre noms) · **lot D `ae368f2b0b`** (faute non corrigée).

