# Interrupteur · porte `e23` (app_state_c15_schalter) — la Verwaltung qui renomme un MA emporte ses retours en attente

M1.ba-09, décision M1 du 11.11.2026 23:07Z (point 3 de la revue bestaetigung, suite de F30). Migration `20261112418520_ba09_umbenennen_warueck_verwaltung.sql`. **Standard AUS.** Seul A bascule : staging d'abord, puis prod.

## Pourquoi
Un retour WhatsApp « Ganze Woche bestätigt » de « Ana Alt » attend. La Verwaltung renomme le MA en « Ana Neu » dans la Personalakte. `mitarbeiter_umbenennen` (F30, 20261111310000) veut emporter le retour, mais la garde des parts (`app_state_teilrecht_garde`) ne connaît à la Verwaltung aucune part de `state:warueck` : le magasin reste tel quel (`verweigert: ["state:warueck"]`), puis la Dispo valide → « 0 Schichten übernommen ». Renommer est un geste réel de la Verwaltung, il ne doit pas casser la Bestätigung.

## Porte EIN
- `mitarbeiter_umbenennen` pose en local, juste avant SON update de `state:warueck`, l'empreinte md5 de la liste qu'il a calculée (`josan.umbenennen_warueck`) et l'efface juste après. Cette liste ne change que `name` → nom neuf et `name_vorher` des retours « offen » de CE MA (même MA, même transition).
- `app_state_teilrecht_garde` laisse passer `state:warueck` seulement si : porte `e23` EIN, empreinte égale à la ligne écrite, `schreiben.verwaltung`.
- Rien d'autre : aucune part, aucune policy, aucune ligne de droits. Un PATCH du client n'a pas d'empreinte (refusé comme hier) ; un rôle sans `schreiben.verwaltung` est refusé à l'entrée de `mitarbeiter_umbenennen` comme hier ; les autres magasins du renommage donnent ce qu'ils donnaient AUS.
- `josan.*` ne se pose que par SQL : PostgREST n'expose pas `set_config` (schéma `pg_catalog`), comme pour `josan.intern` et `josan.dokument_teil`.

## Porte AUS
Le comportement de F30, à l'identique (banc).

## Banc
`src/__tests__/ba09/ba09-umbenennen-warueck-verwaltung-pglite.test.js` : rouge sans la migration (porte absente, retour refusé), vert avec. AUS = F30 ; EIN = retour renommé, validation retrouvée ; PATCH direct refusé ; Einsatzleitung refusée ; retour AUS immédiat. `rev-bestaetigung-1111/r8-f30` reste vert (porte AUS).

## Basculer / retour
```sql
update public.app_state_c15_schalter set scharf = true  where tuer = 'e23';   -- EIN
update public.app_state_c15_schalter set scharf = false where tuer = 'e23';   -- retour, effet immédiat
```

## Avant de basculer
Le repli client (`src/modules/bestaetigung/namenUmhaengen.js`, démo / hors ligne) écrit `state:warueck` par la table : il reste refusé à la Verwaltung (pas d'empreinte). Le chemin serveur est la vérité.
