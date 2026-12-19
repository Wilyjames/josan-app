# `fuhrpark:glocke_ohne_uebergabe_1124` — cloche quotidienne « Fahrzeug ohne Übergabe-Protokoll »

**Lot** n°1065f Fuhrpark lot 2 (24.11.2026) · branche `m8/lot-1124-fuhrpark-lot2` · base `95d7347405`
**État livré** ÉTEINT. Client seul, **aucune migration**.
Décision M8 (délégation du propriétaire, ordre 18.11 : « le compte approprié doit recevoir la notification ») ;
sujet « Véhicule sorti sans Übergabe en cloche » du plan `fuhrpark-fahrzeug-akte-lot2-plan.md`.

## Ce que fait la clé

| | AUS (absente, autre valeur, carte illisible) | AN |
|---|---|---|
| Sentinelle `FuhrparkWaechter` | aucune cloche, aucun appel (l'écart reste seulement affiché dans l'Akte) | une cloche par véhicule et par jour au Fuhrpark quand le véhicule est sorti sans Übergabe-Protokoll ; retirée quand l'écart est réglé (ou le jour passé) |

La cloche : `an: "dispo:fuhrpark"` (seul destinataire — jamais `ma:*`, jamais un Mitarbeiter),
`typ: "fz_ohne_uebergabe"`, `prioritaet: "hoch"`, id stable `fp-ohne-uebergabe:<fahrzeugId>:<JJJJ-MM-TT>`,
titre « Fahrzeug ohne Übergabe-Protokoll », texte « <Kennzeichen> · <Name> — ausgegeben, aber ohne
Übergabe-Protokoll (<TT.MM.JJJJ>). », `ziel: { view: "fzprotokoll" }`.

## Quand un véhicule est « sorti sans Übergabe » (écarts DÉJÀ affichés, aucun calcul neuf)

Véhicule non `stillgelegt`, au jour de Berlin :
- `halterAbweichung` (`fahrzeugAkte.js`) = `ohne_protokoll` (attribué au dossier, jamais remis par
  protocole) ; ou
- `planGegenIst` = `ohne_uebergabe` ce jour-là : le Wochenplan le fait rouler (Einsatz « mit Auto »
  rattaché par `fahrtenJeFahrzeug`/Zuordnung) et personne ne le tient au protocole.

Ne sonne PAS (décision M8, 24.11) : `frei_laut_protokoll` (rendu au protocole, encore attribué au
dossier), `anderer`, `nicht_zugeordnet` — ce ne sont pas des véhicules sortis sans Übergabe ; ils restent
affichés dans l'Akte et le Fahrtenbuch.

## Envoi, retrait, pas de résurrection

- Chemin existant des sentinelles : `notificationsRepository.sendeAlle` puis `raeumeAuf` (préfixe
  `fp-ohne-uebergabe:`), derrière `waechterTor` (pas de tour identique, pas de tempête).
- Le texte ne dépend que du véhicule et du jour : réémis dans la journée, il est IDENTIQUE. Une cloche
  retirée (écart réglé) reste retirée si l'écart revient le même jour (`glocke:keine_auferstehung_1064`,
  AN en prod : la réémission identique garde le retrait). Le lendemain : un id neuf.
- Pas de tour tant qu'une source n'est pas lue (`fp.geladen`, véhicules, protocoles, Wochenplan) : un soll
  vide sur une donnée absente ne retire rien.
- Qui sonne : un compte qui porte `fuhrpark.write` (prod 24.11 : administrator, fuhrpark) — un seul cercle
  qui voit tout, pas de ping-pong entre profils (leçon `fz_bedarf`).

## Lecteurs de la clé

`src/modules/fuhrpark/akteLot2.js#ohneUebergabeAn/#ohneUebergabePlan`, appelé par
`ohneUebergabeGlocke.js#useOhneUebergabeGlocke`, monté dans `components/FuhrparkWaechter.jsx`.

## Banc

`src/modules/fuhrpark/__tests__/n1065f-fuhrpark-lot2.test.js` (③ : AUS = aucun appel ; hors cercle = aucun
appel ; AN = une cloche par véhicule et jour, au seul `dispo:fuhrpark`, texte stable, retrait par `raeumeAuf`).

## Allumer

```sql
update public.app_config set value = value || '{"fuhrpark:glocke_ohne_uebergabe_1124":"an"}'::jsonb where key = 'read_from';
```

## Retour

```sql
update public.app_config set value = value || '{"fuhrpark:glocke_ohne_uebergabe_1124":"aus"}'::jsonb where key = 'read_from';
```
Ne jamais retirer la clé, jamais de DELETE. Les cloches déjà posées restent (elles se retirent d'elles-mêmes
quand la clé revient AN et que l'écart est réglé, ou à la main dans la cloche).

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5557` (`FuhrparkWaechter`).
