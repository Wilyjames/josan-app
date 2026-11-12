# Interrupteur `read_from["funktion.sipo_425"] = "ein"` (HOTFIX Sipo ⇒ 425, 12.11.2026)

Ordre du propriétaire, mot pour mot : « celui qui a les Voraussetzungen pour le Sipo a automatiquement les
Voraussetzungen pour 425 ; et celui qui a Sipo dans ses Funktionen a automatiquement le 425 dans ses Funktionen ».
Sipo = **« 100 SI »** (Sicherungsposten ; lu aussi SIPO, SI, SICHERUNGSPOSTEN, ASP). 425 = **« 425 WS HFE »**.

Source unique : `src/modules/verwaltung/sipo425.js`. Bancs : `src/__tests__/m2-sipo425/sipo425-hotfix.test.js` (20 tests, 16 profils) et
`sipo425-anzeige.test.js` (5 tests : affichage, porte de planification), sans navigateur. État : **AUS partout** (clé absente). Toute valeur autre que `"ein"` = AUS.

## Ce que l'interrupteur change (règle DÉRIVÉE : aucune donnée n'est écrite)
- **Funktionen** : `funktionenWirksam` = la liste du salarié + 425 si elle contient 100. Lue par les listes de
  noms du plan (`einsatzsteuerung/namen.js`) et « qui tient la fonction » (`verwaltung/plansperreLage.js`).
  Les éditeurs, les écritures et la Funktionsliste lisent la liste **brute** (`funktionenVon`) : un
  « Speichern » n'écrit jamais 425 dans les données. Un 425 seulement dérivé n'ajoute aucun motif de blocage.
- **Voraussetzungen** : `maPlanbar` — si la personne a les Voraussetzungen du Sipo (au moins une pièce exigée
  pour 100, valable et contrôlée, et aucun motif qui ferme 100), un motif qui ne ferme QUE 425 tombe ; un motif
  425 + autre fonction garde l'autre. Pflicht (ferme tout) : inchangé. Vaut aussi pour les contrôles « [425] »
  (plan, Zwilling, prévision).
- **Ce qui se voit** (exigence du propriétaire, 11:02Z) : Funktionsliste de la Verwaltung (`FunktionsListe.jsx`) —
  pastille « 425 WS HFE · automatisch (Sipo) », SANS bouton de retrait ; dossier Verwaltung (`VerwaltungBereich.jsx`,
  état par fonction) — ligne 425 marquée « automatisch (Sipo) ». Le champ d'édition des fonctions garde la liste brute.
- **La Schicht en 425** : les listes déroulantes offrent déjà tout le catalogue (dont 425) ; la porte de
  planification (`darfEingeplantWerden` → `maPlanbar`) accepte un Sipo couvert sans motif « fehlt », et la liste des
  noms ne le marque plus « nicht für diese Funktion eingetragen » (violet).
- **Assistant** : `planungsAssistent.scheineFuer` — pour 425, un Schein Sipo valable compte (PATCH A.chef-lib).
- **Jamais l'inverse** : 425 ne donne ni Sipo ni ses Voraussetzungen.

## Ce qui NE change PAS : la paie
Le taux d'une Schicht vient de la fonction de la Schicht (`rateFor` / `zusatzFuer`), pas de la liste du
salarié : aucun taux, aucune Zulage, aucune ligne de paie ne change. La porte de la paie juge comme avant,
interrupteur ou non : `maPlanbarFuerEinsaetze` (mois travaillé) et les replis `maPlanbar` de
`lohn/repository.js` / `lohn/sammelfreigabe.js` passent `lohn: true`. Prouvé par le banc (④, 16 profils).

## Allumer
```sql
update public.app_config set value = value || '{"funktion.sipo_425": "ein"}'::jsonb where key = 'read_from';
```
Staging d'abord. Le client relit `read_from` toutes les 5 minutes, sans deploy.

## Contrôler (LECTURE SEULE, comptages)
```sql
-- 1. l'interrupteur (attendu avant bascule : null ; après : "ein")
select value -> 'funktion.sipo_425' from public.app_config where key = 'read_from';
-- 2. combien de salariés ont Sipo dans leur Zuordnung sans 425 (ceux que la règle touche)
select count(*) as sipo_ohne_425
  from public.app_state a,
       lateral jsonb_each(coalesce((a.value::jsonb) -> 'maFunktionen', '{}'::jsonb)) e(ma, fn)
 where a.key = 'state:verwaltung' and jsonb_typeof(e.fn) = 'array'
   and exists (select 1 from jsonb_array_elements_text(e.fn) f where upper(f) ~ '^(100( |$)|SIPO|SI$|SICHERUNGSPOSTEN|ASP$)')
   and not exists (select 1 from jsonb_array_elements_text(e.fn) f where f ~ '^425( |$)' or upper(f) in ('WS HFE', 'HFE', 'WSHFE'));
-- 3. le même compte doit rester identique après bascule (rien n'est écrit)
```

## Retour
```sql
update public.app_config set value = value - 'funktion.sipo_425' where key = 'read_from';
```
Immédiat (≤ 5 min), sans deploy. Rien à nettoyer : aucune donnée n'a été écrite.

## Limites connues
- Sans aucun type de document exigé pour 100, les Voraussetzungen du Sipo ne sont pas « prouvées » : 425
  garde alors ses propres règles (prudence voulue).
- La liste des noms du Wochenplan est mémorisée à l'ouverture : après bascule de l'interrupteur, rouvrir le plan.
- Aucun écran « profil » du salarié ne montre ses fonctions aujourd'hui (rien à brancher).
- `verwaltung/logic.js` est cité par numéro de ligne : il garde 1473 lignes ; la logique vit dans `sipo425.js`.
