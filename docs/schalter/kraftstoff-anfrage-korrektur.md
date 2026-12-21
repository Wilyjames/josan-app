# Interrupteur · `read_from["kraftstoff:anfrage_korrektur"]` — Tankanfrage : une Schicht, une demande vivante ; corriger sa demande offen

> M4.hotfix-tank, 13.11.2026, branche `m4/hotfix-tank-1113` (base prod `1e9ec7af02`). Ordre du propriétaire du 13.11.
> Migration `supabase/migrations/20261113432670_hotfix_tank_anfrage_korrektur.sql` (numéro d'A.mig).
> **Standard AUS. Ce document ne bascule rien.** M4 bascule, staging d'abord.

## Clé
`app_config.read_from["kraftstoff:anfrage_korrektur"]` : `"ein"` = EIN ; absente ou toute autre valeur (`"an"`, `"aus"`…) = AUS.
Le client (`src/modules/kraftstoff/anfrageKorrektur.js`, `korrekturAn`) et le serveur (forme « schalter » de la règle MA
`state:fuelreq.anfragen`, et garde `kraftstoff_schicht_neu_garde`) lisent la même valeur.

## AUS (défaut) = l'app d'aujourd'hui
- Une 2e demande pour une Schicht déjà demandée passe. Elle est seulement signalée par la pastille orange « schon angefragt ».
- Pas de bouton « Anfrage korrigieren ». `anfrageKorrigieren` refuse avant toute lecture (« Diese Funktion ist noch nicht freigeschaltet »).
- Serveur : la règle MA `state:fuelreq.anfragen` est la partie d'avant, **mot pour mot** (`aus`, lue dans la base par la migration).
  La garde `trg_15u_kraftstoff_schicht_neu` rend `new` avant toute lecture.

## EIN
**(A) Après un refus**, le Mitarbeiter peut refaire une demande pour la MÊME Schicht : une demande refusée (ou retirée) ne compte plus.

**(B) Une Schicht, une demande vivante.** Une NOUVELLE demande est refusée si une de ses Schichten est déjà couverte par une
autre demande du MÊME Mitarbeiter qui n'est pas refusée (offen ou genehmigt).
- Les Schichten couvertes sont la principale (`schichtId`), les Baustellen servies (`baustellen[].schichtId`) et les jours d'une
  période (`fahrten[].schichtId`).
- « Refusée » veut dire un status parmi abgelehnt, storniert, verworfen ou zurueckgezogen. Un retrait T04 pose status abgelehnt.
- Le même Mitarbeiter se reconnaît au même `maId`. Sans `maId` des deux côtés, on compare `name`/`maName` (casse ignorée).
- Le refus est le même, en allemand, à trois endroits :
  - à l'écran : carte de la Schicht grisée, pastille rouge, refus au clic et à l'envoi ;
  - au magasin : `kraftstoffRepository.einreichen` ;
  - au serveur : 22023.

  « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die
  alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. »
- Seules les demandes NEUVES sont jugées : aucune demande déjà là n'est relue (statut, chat, correction, réécriture de la clé).
- Un rejeu d'outbox (même `clientRequestId`) rend l'existant, comme avant.
- La garde serveur vaut pour toute session client, y compris une saisie du bureau au nom du Mitarbeiter. Elle ne vaut pas pour
  les semis ni pour service_role.

**(C) Corriger sa demande offen.** Une demande est offen si elle est `status = eingereicht`, sans `bearbeiter`, sans
`ablehnungsgrund` et sans `zurueckgezogen`. C'est la définition de T04 ; le serveur la juge sur l'ancienne ET sur la nouvelle valeur.
- Écran Tank du MA, feuille de la demande : bouton « Anfrage korrigieren ». Il rouvre l'assistant prérempli, à l'étape ② ;
  la Schicht est fixée.
- Champs corrigeables : véhicule (`fahrzeugId`, `fahrzeugTyp`, `privatFahrzeug`), adresses, `hinRueck`, Umwege, Baustellen servies,
  Fahrten, km, montant proposé, remarque (`grund`, `besonderheitGrund`, `motiv`), pièces jointes. Les pièces neuves s'ajoutent aux anciennes.
- Les portes d'aujourd'hui sont rejouées : adresses, TÜV, Schicht bestätigt, période, motif, et (B) sur les Baustellen ajoutées.
- La demande reçoit `korrektur` = { am, anzahl, felder }.
- Trace : la ligne Verlauf `anfrage_ma_korrigiert`. Elle porte l'ancien et le nouveau montant, plus `details.felder`.
  La cloche « Kraftstoff-Anfrage korrigiert » part au bureau.
- Le contrôleur lit la version corrigée (même entrée), avec la pastille « korrigiert » (×n) dans le Leitstand.
- Ne bougent jamais : id, maId, name, Schicht, besonderheit, status, montant accordé, bearbeiter, notes du bureau, numéro, createdAt.
  Un autre champ → 42501.
- Après acceptation, refus, retrait ou réouverture par le bureau : plus de correction (écran et serveur, 42501), même avec un écran périmé.

## Qui perd / gagne quoi
- **Gagne (EIN)** : tout Mitarbeiter peut corriger sa demande offen.
- **Personne ne perd un droit.** (B) refuse une **donnée** (une 2e demande vivante pour la même Schicht), pas un droit.
  Le bureau garde tous ses gestes.

## Bancs
- `src/__tests__/hotfix-tank-1113/hotfix-tank-server-pglite.test.js` (serveur, PGlite, toutes les migrations, RLS) : sans la
  migration et sous AUS = aujourd'hui ; EIN (A)(B)(C) ; anon 42501 ; rejouée ; AUS = règle d'avant mot pour mot ; ROLLBACK.
- `src/__tests__/hotfix-tank-1113/hotfix-tank-porte.test.js` (porte de l'app et logique pure).

## Allumage (M4)
1. La migration est posée (staging puis prod), avec les sondes AVANT/APRÈS d'A.mig.
2. Staging : `update public.app_config set value = value || '{"kraftstoff:anfrage_korrektur":"ein"}'::jsonb where key='read_from' returning value->>'kraftstoff:anfrage_korrektur' as v` → `ein`.
3. Sonde : `select regel #>> '{teile,anfragen,schalter}' from public.app_state_ma_schreibregel where muster='state:fuelreq'`
   → `kraftstoff:anfrage_korrektur` ; `select tgname from pg_trigger where tgname='trg_15u_kraftstoff_schicht_neu'` → 1 ligne.
4. Même chose en production. Puis `err24.mjs production 0.3` après 15 min.

## Retour
- Immédiat : `update public.app_config set value = value - 'kraftstoff:anfrage_korrektur' where key='read_from'`.
- Complet : voir l'en-tête de la migration (ROLLBACK).
