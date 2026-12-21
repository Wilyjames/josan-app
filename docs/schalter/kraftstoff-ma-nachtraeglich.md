# Interrupteur · `read_from["kraftstoff:ma_nachtraeglich"]` — Kraftstoff côté Mitarbeiter (T04)

> M1.ba-12, 12.11.2026, branche `m1/ba-12-t04-1112`. Concept `coord/bus-1111:travail/concepts/T04.md` (validé par le propriétaire).
> Migration `supabase/migrations/20261113432230_t04_ma_nachtraeglich.sql`. **Standard AUS. Ce document ne bascule rien.** Seul A bascule, staging d'abord.

## Clé
`app_config.read_from["kraftstoff:ma_nachtraeglich"]` — `"ein"` = EIN ; absente ou toute autre valeur (`"an"`, `"aus"`…) = AUS.
Le client (`src/modules/kraftstoff/maNachtraeglich.js`, `nachtraeglichAn`) et le serveur (forme « schalter » de 20261111429305) lisent la même valeur.

## AUS (défaut) = l'app d'aujourd'hui
- Écran Tank du MA : aucun bouton neuf ; la liste dit toujours « Eine gesendete Anfrage kann man nicht ändern. »
- Les gestes de `maNachtraeglich.js` refusent avant toute lecture ou écriture (« Diese Funktion ist noch nicht freigeschaltet »).
- Serveur : la règle MA `state:fuelreq.anfragen` est la partie d'avant, **mot pour mot** (`aus`, lue dans la base par la migration).
  Corriger, retirer, déclarer un Beleg perdu : 42501, comme aujourd'hui.
- Côté bureau, seuls des mots s'ajoutent, et seulement sur une demande qui porte les champs neufs. Aucune demande d'aujourd'hui ne les a :
  la marque « Nachträglich, zu prüfen » et le titre de cloche « Nachträgliche Tankung — zu prüfen ».

## EIN — des droits AJOUTÉS au Mitarbeiter, sur SES demandes seulement
1. **Notfall-Tankung** (« Ohne Anfrage getankt? ») : une demande neuve « eingereicht », en Besonderheit sans Schicht. Elle porte
   `nachtraeglich` = { betrag, liter, grund, dateiIds, getanktAm }. Le ticket est aussi la pièce jointe de la demande (`dateiIds`, n°139) :
   le Leitstand exige de l'ouvrir avant la décision. Ticket, montant, litres et motif sont obligatoires.
   Elle passe par la porte `einreichen` d'aujourd'hui (idempotence, TÜV, mois, cloche, Verlauf). Elle ne paie rien d'elle-même :
   le Tank-Manager décide avec `annehmen` / `ablehnen`. Le serveur l'acceptait déjà, car une demande neuve « eingereicht » est le droit d'aujourd'hui.
2. **Corriger** une demande pas encore traitée : seulement `betragVorschlag`, `grund` et le bloc `nachtraeglich`.
3. **Retirer** une demande pas encore traitée : `status` passe à « abgelehnt » et `zurueckgezogen` = { am, grund } est posé.
   La demande est archivée, jamais effacée (kein_weg). Pas d'`ablehnungsgrund` : ce champ reste le mot du Tank-Manager.
4. **« Beleg verloren »** : le MA pose `belegVerlustGemeldet` = { am, grund } sur sa demande dont le Beleg est réclamé.
   Le **Tank-Manager décide** avec `belegverlustErfassen`, et la règle bureau est **inchangée** (seul le Tank-Manager, une fois par mois et par personne).
   La déclaration ne ferme pas la chasse au Beleg.

« Pas encore traitée » se juge ainsi, au client comme au serveur, et au serveur sur l'**ancienne** valeur : `status = eingereicht`,
sans `bearbeiter`, sans `ablehnungsgrund` (et sans `zurueckgezogen` pour corriger). Une demande angenommen, ausgezahlt, refusée par
le bureau ou rouverte par lui (elle garde son bearbeiter) est refusée en 42501, même si l'écran du MA était périmé.

Reste connu, accepté : sur une demande **qu'il a déjà retirée**, le MA peut réécrire son propre marqueur `zurueckgezogen`.
Le status ne revient pas, et aucun argent ne bouge.

## Qui perd / gagne quoi
- **Gagne (EIN)** : tout compte Mitarbeiter, sur ses propres demandes (les 4 gestes ci-dessus).
- **Personne ne perd.** Le Tank-Manager et les profils Dispo ne sont pas jugés par la règle MA (trg_16 teilrecht inchangé).

## Bancs
- `src/__tests__/t04-1112/t04-ma-nachtraeglich-pglite.test.js` (serveur, PGlite, RLS) :
  ① sans la migration ou AUS, refus ; ② EIN : corriger et retirer sa demande, refus si elle est traitée (angenommen, ausgezahlt,
  refusée, rouverte), et ni autre champ, ni effacement, ni la demande d'un autre ; ③ Beleg verloren : déclaration oui, Belegverlust non,
  le bureau écrit comme avant ; ④ migration rejouable, ROLLBACK.
- `src/modules/kraftstoff/__tests__/t04-ma-nachtraeglich.test.js` (client) : AUS ; urgence sans motif refusée ; retrait d'une demande traitée refusé ; règle bureau inchangée.
- `src/modules/maB3/__tests__/t04-tank-nachtraeglich.test.jsx` (écran) : AUS = texte d'aujourd'hui ; EIN = boutons.

## Basculer (A seul, staging d'abord)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:ma_nachtraeglich":"ein"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'kraftstoff:ma_nachtraeglich' where key = 'read_from';
```
Les champs déjà posés (`nachtraeglich`, `zurueckgezogen`, `belegVerlustGemeldet`) restent. Ils sont inertes en AUS : une demande retirée se lit « abgelehnt ».
Pour retirer la forme elle-même : la ligne ROLLBACK en tête de la migration.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20012` (`MaAntraege`).
