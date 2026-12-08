# `projekte:fix_gros3_1208` — correctifs de la lecture complète « gros-3 » (Projekte, Komm-Team, NK-Register, Audit-Parcours)

**Lot** M3 · 08.12.2026 · branche `m3/fix-gros3-1208` · base `b27562e58a` (= front prod).
**Source** : `bus/travail/M3/AUDIT-COMPLET-1208/gros-3.md` (constats sur ProjekteBereich.jsx, KommTeam.jsx,
NkRegister.jsx, AuditParcours.jsx ; ceux de LnPostfach.jsx et LnManagementView.jsx relèvent du lot LN).
Client seul : aucune migration, aucun droit neuf.

Code : `src/lib/fixGros31208.js` (lecteur de la clé et fonctions pures), un appel par endroit dans les quatre écrans,
`src/modules/audit/parcours.js` (`korrekturZuweisen` accepte `verantwortlichId`), `src/legacy/App.jsx`
(l'annuaire des Mitarbeiter passe à l'Audit-Mappe, propriété ignorée tant que la clé est AUS).
Bancs : `src/__tests__/m3-fix-gros3-1208/aus-md5.test.jsx` (AUS = base, md5) et `fix-gros3.test.jsx` (AUS / EIN).

## Ce que fait la clé
- AUS (standard, aucune entrée) : les écrans d'avant, octet pour octet (banc md5 contre la base).
- EIN (`"an"`) :
  - **n°6 NK-Register › Maßnahme hinzufügen** : l'option « Verantwortlich » porte l'ID du Mitarbeiter ; la mesure part avec
    son nom ET `verantwortlichId`. Deux homonymes restent deux personnes ; la cloche (`qm:massnahme_ma_glocke_1130`) sonne
    la bonne. Annuaire non lu : la saisie libre d'hier reste.
  - **n°44 NK-Register › Dossier schließen** : l'infobulle et le panneau disent la règle réelle (Wirksamkeit bestätigt, sinon
    seulement une Ausnahme begründet).
  - **n°7 Audit-Parcours › ⑥ Prüfmappe** : Art, Zeitraum et Anforderungen se lisent sur la Mappe ENREGISTRÉE, plus sur une
    saisie du pas ① non sauvée.
  - **n°8 Audit-Parcours › ⑤ Korrektur zuweisen** : « Verantwortlich » se choisit dans l'annuaire, par ID (même règle que le
    registre) ; `verantwortlichId` part avec la mesure. Annuaire absent : le champ libre d'hier.
  - **n°28 Projekte › SOLL-Raster** : Soll/Preis/Ist n'écrivent au blur que si la valeur a changé depuis le focus
    (`fokusMerken` / `feldGeaendert`, comme Budget et Zeitraum).
  - **n°29 Projekte › Nachtrag-Schritte** : un seul pas à la fois par Nachtrag (le double appui ne part plus).
  - **n°31 Projekte › Anlegen** : désactivé avec le motif « Titel oder Projekt-Nr angeben » tant que les deux sont vides
    (la porte le refusait).
  - **n°9 Komm-Team › fil Postfach** : le Mitarbeiter de l'en-tête se trouve par ID ; par nom seulement si aucun ID ne
    répond et que le nom est unique.
  - **n°11 Komm-Team › Aufgabe erledigt** : le todo se ferme APRÈS le message, et seulement si le message l'a été.
  - **n°12 Komm-Team › Als gelesen markieren (fils ma:)** : la quittance part en FONCTION de la liste ; `setMsgs`
    l'applique à la liste fraîche (et la rejoue sur collision) au lieu d'écrire la copie locale entière.
  - **n°32 Komm-Team › pièce jointe d'un DM** : l'ID du fichier dérive de l'ID stable du message (un nouvel essai réécrit
    le même fichier, pas un orphelin).
  - **n°33 Komm-Team › marques « ungelesen » et fonds** : clés localStorage suffixées par le compte.
  - **n°35 Komm-Team › bulle de groupe** : le nom entier quand deux membres partagent le prénom.
  - **n°38 Komm-Team › Weiterleiten** : « Alle » n'est plus proposé à un compte de test (la porte le refusait, 42501).
  - **n°40 Komm-Team › Anforderungen erinnern** : un échec de la seule relecture ne dit plus « Nicht gesendet ».

Sans clé (aucun changement de comportement, rendu identique) : n°39 (alias `berlinTagKurz` de l'import
`chat/geburtstagFeier.berlinTag`, homonyme de `lib/dates.berlinTag`).

## État livré : AN (règle de la propriétaire du 08.12)
La clé est livrée ALLUMÉE ; elle reste le bouton de retour. Vérifié sous AN : bancs `fix-gros3.test.jsx` (UTC et
Europe/Berlin), captures CSS 440 / 1280 px, clair et sombre (Audit-Parcours ⑤, NK-Register › Maßnahme, Projekte ›
Anlegen), aucun débordement horizontal.
Ce que l'allumage change sur les données : rien d'écrit à l'allumage (client seul, aucune migration, aucune reprise).
Les gestes suivants écrivent autrement dès qu'on les fait : la mesure porte `verantwortlichId` (une cloche d'information
de plus si `qm:massnahme_ma_glocke_1130` est AN), la quittance des fils ma: passe en fonction, l'ID de la pièce jointe
d'un DM devient stable. Paie : aucun fichier de paie touché, aucun montant ne change.
Comptage à blanc (lecture seule, comptes seulement) : `zaehlen.sql` ci-dessous — l'outil de sonde a été refusé à
cette session ; à faire tourner par la coordinatrice.
```sql
with ma as (select e->>'id' id, e->>'name' n from public.app_state s, jsonb_array_elements(coalesce(s.value::jsonb->'mitarbeiter','[]'::jsonb)) e where s.key='state:stammdaten')
select json_build_object('ma_gesamt',(select count(*) from ma),'ma_ohne_id',(select count(*) from ma where coalesce(id,'')=''),
 'namen_doppelt_gruppen',(select count(*) from (select n from ma where coalesce(n,'')<>'' group by n having count(*)>1) x));
```
(`ma_ohne_id` > 0 : ces Mitarbeiter ne sont plus proposés comme « Verantwortlich » sous AN ; `namen_doppelt_gruppen` :
les cas que les n°6, n°8, n°9 corrigent.)

## Einschalten
```sql
update public.app_config set value = value || '{"projekte:fix_gros3_1208": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst (vite, Überschreibung `v2:read_from`), dann Staging, dann Produktion.

## Rücksprung
```sql
update public.app_config set value = value - 'projekte:fix_gros3_1208' where key = 'read_from';
```
Effet du retour : les marques « ungelesen » et les fonds choisis SOUS la clé restent rangés sous la clé du compte et
ne se relisent plus (on retrouve ceux d'avant) ; rien d'autre n'est stocké.

## Beweis
- NK-Register : deux Mitarbeiter homonymes, Maßnahme an den zweiten → `ma:<ID des zweiten>` reçoit la cloche (Glocke-Schalter an).
- Audit-Parcours : changer la période au pas ①, sauter au pas ⑥ sans « Weiter » → la Prüfmappe montre la période enregistrée.
- Projekte : formulaire vide → « Anlegen » grisé avec le motif.
