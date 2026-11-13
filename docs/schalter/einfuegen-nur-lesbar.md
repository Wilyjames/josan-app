# Interrupteur · porte `e42_43` (app_state_c15_schalter) — on ne crée pas une clé du KV qu'on ne lit pas

M2.s-droits pour S-PAIE-02 (trouvée par M2.s-paie), 11.11.2026. Migration `20261111424300_m2_droits_einfuegen_nur_lesbar.sql`. **Standard AUS.** Seul A bascule : staging d'abord, puis prod.

## Pourquoi
La policy `app_state_einfuegen` ne demande que `app_state_schreibbar(key)`. Un profil qui écrit une clé sans la lire ne la modifie pas (UPDATE = 0 ligne), mais il la **crée** quand elle n'existe pas encore. Mesuré avec les droits de prod : le Teamleiter crée `state:azkkorrektur`, `state:azkeinstellungen` et `state:monatsabschluss` (paie).

## Porte EIN
L'INSERT par la table exige en plus `app_state_lesbar(key)` (policy restrictive `app_state_einfuegen_nur_lesbar`). Le chemin « en part » (`app_state_eigen_schreiben*`, SECURITY DEFINER), l'UPDATE et la lecture ne changent pas.

## Avant de basculer
P021-F6 (client, A.l-supakv) : un profil qui lit une clé « en part » doit l'écrire en part. Sinon, avec la porte EIN, la création d'une clé absente par la table est refusée. C'était déjà le cas pour toute clé existante.

## Preuve EIN (T17, M2.t-serveur, 12.11.2026)
Banc `src/__tests__/m2-t17/t17-preuve-ein-profils-pglite.test.js` (monde de la matrice RLS, droits de PRODUCTION). Il recalcule cette liste à chaque passage et échoue si elle diverge de la fiche. Ce sont les comptes qui CRÉAIENT par la table une clé absente sans pouvoir la lire. À EIN, cette création rend 42501 :
- `einsatzleiter` : `app:stammdaten`, `demo:app:stammdaten`, `state:dokumentationen`, `state:fuelreq`, `state:personalakte`, `state:sonstige_antraege`, `state:verwaltung`, `state:zeitbefunde`
- `fahrgemeinschaft` : `state:dokumentationen`
- `fuhrpark` : `state:dokumentationen`, `state:fuelreq`
- `kraftstoff` : `app:stammdaten`, `demo:app:stammdaten`, `state:dokumentationen`
- `lnb` : `state:dokumentationen`, `state:fuelreq`, `state:zeitbefunde`
- `lohn` : `app:stammdaten`, `demo:app:stammdaten`, `state:verwaltung`
- `material` : `state:dokumentationen`
- `projektmanager` : `state:dokumentationen`
- `qm` : `state:dokumentationen`
- `statistiker` : `state:dokumentationen`
- `teamleiter` : `app:stammdaten`, `demo:app:stammdaten`, `state:azkeinstellungen`, `state:azkkorrektur`, `state:dokumentationen`, `state:fuelreq`, `state:monatsabschluss`, `state:personalakte`, `state:sonstige_antraege`, `state:verwaltung`, `state:zeitbefunde`
- `unterkunft` : `app:stammdaten`, `demo:app:stammdaten`, `state:dokumentationen`
- `verwaltung` : `app:stammdaten`, `demo:app:stammdaten`, `state:dokumentationen`, `state:fuelreq`, `state:sonstige_antraege`

Pour toutes les autres paires compte × clé, le résultat ne change pas (même banc). Le Teamleiter perd `state:monatsabschluss`, `state:azkkorrektur` et `state:azkeinstellungen` : c'est le but.
Ce que voit l'app : la porte ne joue QUE si la clé n'existe pas encore en base (une clé existante passe par UPDATE, qui ne change pas). Parmi les clés de la liste, toutes sont « en part » (`EIGEN_SCHLUESSEL`, src/lib/kvEigen.js) sauf `state:dokumentationen`, `state:azkkorrektur`, `state:azkeinstellungen` et `demo:app:stammdaten`. Pour les clés en part, le client écrit en part (P021-F6, banc VERT).
Seule `state:dokumentationen` peut donc gêner un écran, et seulement si elle est ABSENTE. Le contrôle ci-dessous doit rendre 0 avant EIN.

## Contrôle en lecture seule pour A (staging, puis prod)
```sql
select tuer, scharf from public.app_state_c15_schalter where tuer = 'e42_43';
-- clés de la liste encore absentes (doit être 0 pour state:dokumentationen ; les autres passent en part) :
select k as absente from unnest(array['state:dokumentationen','state:azkkorrektur','state:azkeinstellungen','state:monatsabschluss',
  'state:fuelreq','state:personalakte','state:sonstige_antraege','state:verwaltung','state:zeitbefunde','app:stammdaten']) k
where not exists (select 1 from public.app_state a where a.key = k);
```

## Basculer / retour
```sql
update public.app_state_c15_schalter set scharf = true  where tuer = 'e42_43';   -- EIN
update public.app_state_c15_schalter set scharf = false where tuer = 'e42_43';   -- retour, effet immédiat
```
