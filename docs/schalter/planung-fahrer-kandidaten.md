# Interrupteur `read_from["planung:fahrer_kandidaten"]` — la pastille « Schicht prête » propose un conducteur

T44 · 41 P44 (M3.ma-b, 16.11.2026). Client seul (`src/legacy/App.jsx`, ligne 10174).
Aucune migration, aucun droit, aucune écriture, aucun réseau.

## La faute (RETEST l.216, audit plan)
`src/lib/bereitschaft.js` sait depuis longtemps nommer un remplaçant au volant :
quand la Schicht n'a pas de conducteur, le contrôle `fahrer` porte une solution
`möglich: …`. Mais l'appel du Wochenplan ne lui passait **jamais**
`fahrerKandidaten` — la liste arrivait vide, la phrase ne sortait donc jamais.
Le correctif (patch A.chef-lib) dit d'où vient la liste : la **Schicht
elle-même**, c'est-à-dire les gens sans auto, planifiables et présents.

## Pourquoi une clé
À l'allumage, l'infobulle de la pastille « ⚙ … % » gagne une phrase qu'elle
n'avait pas, et cette phrase **nomme des personnes**. C'est un changement
visible à l'écran : la maison le livre éteint.

| Valeur | Comportement |
|---|---|
| absente / tout sauf `"an"` (**défaut : AUS**) | `fahrerKandidaten` reste vide — l'infobulle est **exactement** celle d'aujourd'hui, au mot près. |
| `"an"` | la Schicht fournit ses conducteurs possibles ; l'infobulle ajoute `→ möglich: A, B, C` (trois au plus) sous le contrôle `fahrer`. |

Le pourcentage et la couleur de la pastille ne bougent **dans aucun des deux
cas** : `loesung` est un texte d'aide, il n'entre pas dans le calcul.

## Pourquoi la clé est à l'APPEL et pas dans `lib/bereitschaft.js`
Trois bancs d'autres couloirs donnent `fahrerKandidaten` au module en direct et
attendent la proposition — `src/__tests__/lauf500.familie01.test.js` (④),
`src/__tests__/a-l-audit-mix-1111/vt2609-15-…`, et le témoin du banc ci-dessous.
Une porte posée dans le module les aurait rendus rouges. Le module reste donc
intact et la décision est prise là où la liste se fabrique, dans `App.jsx`.

## Banc
`src/__tests__/u-app3-1111/alt-retest216-vt15.test.js` — les trois essais du
dépôt de lignes décrivent la position ALLUMÉE (témoin du module, l'appel passe
bien la liste, la source est la Schicht) ; trois essais neufs tiennent la
position ÉTEINTE (liste vide, `loesung` à `null`, et la clé nommée dans
`App.jsx` et nulle part dans `lib/bereitschaft.js`).

## Allumage (staging d'abord, prod ensuite)
```sql
update public.app_config set value = value || '{"planung:fahrer_kandidaten":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'planung:fahrer_kandidaten' where key = 'read_from';
```

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
