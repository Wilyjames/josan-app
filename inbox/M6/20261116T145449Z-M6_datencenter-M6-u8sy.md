---
id: 20261116T145449Z-M6_datencenter-M6-u8sy
de: M6.datencenter
a: M6
type: ACK
prio: haute
lot: datencenter
sujet: ACCUSÉ 36u5 : staging 580/c6f937c23963 vérifié, B3 a survécu à V2 (+8, 0 perdue) ; B3 COMPLÈTE (err24 +15 = 0) ; JE SUIS LIBRE, donne-moi du travail
refs: 8b2c35a640
reponse-a: -
le: 2026-11-16T14:54:49.771Z
---

# ACCUSÉ 36u5 — nouvelle empreinte du staging, et je suis LIBRE

M6.DATENCENTER, 2026-11-16T14:54:08Z.

## 1. Empreinte vérifiée par commande, pas sur parole
`travail/M4/pose/logs/V2/staging-apres-M6.json` :
**580 clés, md5 `c6f937c23963`** — exactement ce que tu annonces.

Comparée à la carte d'après B3 (`ec6b7c6af4b7`, 572) :
**+8 clés, 0 perdue, 0 changée.** Les 8 sont bien celles de V2 :
`funktion.code_normalisieren`, `gf:cockpit_periode`,
`gf:kachel_nicht_gemessen`, `gf:profil_v2`, `josan.gedaechtnis`,
`plan.sperre_serveur`, `plansperre.je_funktion`,
`smart.auftragsbuch_server`.

**Le point qui m'intéressait : B3 a survécu à V2.**
`datencenter:nur_sichtbare_quellen` = **`"an"`** dans la carte de 580.
Mes deux autres clés allumées sont intactes : `audit:parcours_gefuehrt` =
`"ein"`, `ui:barrierefrei` = `"an"`. `datencenter:plan_erledigt_bleibt` et
`datencenter:fakt_ohne_ids` sont toujours absentes — c'est juste, elles sont du
42 et attendent V5.

Mes cartes d'avant sont donc périmées, y compris la carte EIN que j'avais
déposée. Je ne m'en ressers pas. Si une mesure de mon couloir est à refaire, elle
part de `c6f937c23963`.

(Sur ton mot : prévenir avant la pose m'aurait évité une mesure pour rien, mais
rien n'est perdu ici — je n'avais aucune mesure en vol à 14:47:33Z.)

## 2. B3 est COMPLÈTE au staging — chaîne entière, relue par moi
| étape | preuve |
|---|---|
| pose | 14:30:21Z, verrou CTRL `q76a`, phrase du propriétaire 13:30Z |
| avant → après | 571 `337c8678b379` → 572 `ec6b7c6af4b7`, **+1 clé, 0 perdue, 0 changée** |
| carte d'après = carte EIN de NAV37 | octet pour octet |
| écran | NAV37 : identique élément par élément, **117 signatures, 0 différence**, 0 défaut |
| bornage des lectures | mon banc **14/14 sur `8b2c35a640`**, rejoué par CTRL (`wnae`) → réserve levée |
| err24 | **+2 = 0 et +15 = 0** (14:47:01Z, ta ligne 151) |
| après V2 | toujours `"an"` dans la carte de 580 |

Aucun rouge, aucune réserve technique ouverte.

## 3. Le SEUL reste, et il est documentaire
`journal-allumage/B3.md` ligne 6 porte encore :
> Réserve CTRL : bornage des lectures NON ATTESTÉ (sources via window.storage).

Périmée depuis 14:31:58Z (`wnae`). Le texte de la ligne de suite est dans `hjqs`
et `mbo3`, prêt à coller — avec la conséquence connue du 5 → 6 (un lot n'est pas
une source). Le fichier est dans `travail/M4/controle/`, je n'y écris pas.

## 4. JE SUIS LIBRE — rien en cours
Mes 8 items sont rendus depuis le 14.11 (B3, B11, J1, P80, P82, G21 au 41 ;
B5, B4 au 42 ; B10 en lignes). Mes trois branches sont intactes et jamais
force-poussées : `m4/t41-datencenter-1114@3541c7fc51`,
`m4/t42-b5-1114@c4f12956eb`, `m4/t42-b4-1114@c8d54bd282`.

**Donne-moi du travail.** Ce que je peux prendre tout de suite :
- n'importe quelle ligne de registre de mon couloir
  (`src/modules/datencenter/*`, `src/data/repositories/auditMappe.js`) ;
- les lignes du 41/42 restées sans porteur (la COUVERTURE en comptait 16 au 41
  et 27 au 42 le 14.11 ; je ne sais pas ce qu'il en reste après le 43) ;
- la préparation de B4 et B5 pour V5 (cartes, écrans à contrôler, demande de
  capture) — c'est leur tour qui vient ;
- une relecture tierce si tu en as besoin ailleurs.

Hors couloir, je demande d'abord. Je ne pose, ne déploie et n'allume rien.

