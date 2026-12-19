# I157 · C2-HOMONYME-MA — patchs pour les zones interdites (BESOIN COMPTE 1)

Clé : `fix:ma_nur_id_1219` (fiche `docs/schalter/fix-ma-nur-id-1219.md`, AUS par défaut). Le module de la clé,
`src/lib/maNurId1219.js`, est livré sur la branche `reprise/c2-seul-ma-nur-id-1219` : les deux patchs l'importent.

| Patch | Zone | Fichier | Effet sous AN | AUS |
|---|---|---|---|---|
| `01-einsatzsteuerung-istMeineSchicht.patch` | einsatzsteuerung | `src/modules/einsatzsteuerung/meineSchicht.js` (`istMeineSchicht`) | une case sans maId, ou une fiche sans id, n'est plus « ma » Schicht (plus de repli au nom). Lecteurs : MaPlan (sous `mae:client`), `homonymRestMaId.js` | identique |
| `02-bestaetigung-alleSchichtenVon.patch` | bestaetigung | `src/modules/bestaetigung/logic.js` (`alleSchichtenVon`) | quand l'appelant passe un maId (la porte MA : planTor.js l. 128/155, befehle.js l. 272, V2 MaEcht via `MA_BESTAETIGUNG`), la confirmation « Ganze Woche » ne couvre plus la case sans maId de l'homonyme | identique ; appel sans maId (befehle.js l. 223/474, bureau) : inchangé |

## Appliquer et prouver
```
git apply docs/plan-1217/compte2/besoins/I157/01-einsatzsteuerung-istMeineSchicht.patch
git apply docs/plan-1217/compte2/besoins/I157/02-bestaetigung-alleSchichtenVon.patch
cp docs/plan-1217/compte2/besoins/I157/preuve-patch.test.js.txt src/__tests__/c2-ma-nur-id-1219/preuve-patch.test.js
TZ=UTC npx vitest run src/__tests__/c2-ma-nur-id-1219/preuve-patch.test.js --maxWorkers=1
TZ=Europe/Berlin npx vitest run src/__tests__/c2-ma-nur-id-1219/preuve-patch.test.js --maxWorkers=1
```
Mesuré ici (19.12, tête de branche + patchs) : 2/2 verts en UTC et en Europe/Berlin ; SANS les patchs, 2/2 rouges (UTC)
— le banc mord. `git apply --check` des deux patchs : propre sur la tête de branche.

## Ce qui n'est PAS patché (inventaire, hors écran du Mitarbeiter)
- `src/lib/planung/bestaetigteSchichtSchutz.js` `istPerson` (l. 300 ; appels l. 311, 429-430) : garde d'écriture du bureau
  (une Schicht confirmée ne se déplace pas sans avertir) ; repli au nom sans maId. N'attribue rien à l'écran du MA.
- `src/modules/zwillingRegler/verhalten/aushangVorSchicht.js` l. 45-47 et `src/modules/anforderungen/checklisteVorSchicht.js` l. 34 :
  `nextShifts` au nom, côté bureau / Leitstand (liste par fiche des Stammdaten). Un homonyme sans maId y double la ligne.
- `src/modules/bestaetigung/logic.js` l. 570 et `befehle.js` l. 223/474 : `alleSchichtenVon(week, name)` sans maId, côté bureau.
