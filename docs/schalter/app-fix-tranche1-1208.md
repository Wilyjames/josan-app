# Interrupteur `app:fix_tranche1_1208` — constats de la lecture complète, App.jsx lignes 1 à 5650 (08.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"app:fix_tranche1_1208"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `tranche1Fix()` (`src/legacy/App.jsx`, fin de la ligne 38 ; `backendFlag.schalterAn`). Interrupteur CLIENT, aucune migration. **État livré : AN** (règle de la propriétaire du 08.12) ; la clé reste le bouton de retour.

Source des constats : `travail/M3/AUDIT-COMPLET-1208/app-0001-5650.md` (bus). Banc : `src/__tests__/m3-fix-tranche1-1208.test.js` — chaque geste est joué sur sa source de production prise verbatim dans App.jsx, en trois versions : hier (git b27562e58a), aujourd'hui AUS, aujourd'hui AN. Le md5 du journal « hier » et du journal « AUS » est identique (preuve AUS = l'app d'avant).

| N° | AUS (hier) | `"an"` |
|---|---|---|
| 3 | `copyWeek` retient le tag copié pour toute la session : copier, supprimer, recopier la même semaine → la seconde copie n'est jamais écrite. | La garde est rendue (`kopierRef.current=null`) une fois l'écriture finie (`.finally`) : le rejeu synchrone de l'updater (StrictMode) reste gardé, un geste suivant écrit. |
| 4 | « Einsatzplanung entfernen » : si `writeWeek` échoue pour k semaines, `plan:index` est vidé quand même (semaines orphelines). | Les semaines refusées restent dans l'index et à l'écran ; pas de « ✓ Einsatzplanung entfernt » (le toast « Nicht gespeichert k/n » reste). |
| 5 | « Abmelden » de la barre du haut part sans rien demander. | Même question que le tiroir (« Abmelden, obwohl noch etwas wartet? ») quand la file d'écriture n'est pas vide. |
| 6 | L'import Dispo confirmé réécrit toutes les semaines et les Stammdaten. | `persistAll({...nd},{tags:[...ersetzt,...neu],stammdaten:false})` : l'index et les semaines importées seulement. |
| 9 | La boîte `frisch` ne porte pas `qualis` : `setQualis(f)` peut partir d'une liste périmée après une relecture temps réel. | `qualis` entre dans la boîte (et ses dépendances). |
| 10 | Le compteur `abwesenheitOffen` rapproche Antrag et Einsatz par le nom. | Par `maId` quand les deux le portent, le nom sinon. |
| 13 | Bandeau de démo globale `#B45A1B` / `#fff` en dur. | Jetons `C.amber` / `C.card`. |
| 18 | Après l'effacement, hinweise / ln / finanzen relus puis RÉÉCRITS (trois écritures inutiles, réveil temps réel). | Relus par les setters bruts, sans écriture (l'invalidation `["fin"]` reste). |
| 20 | Profil inconnu : le compteur « Nachrichten » compte tous les thèmes, Lohn compris. | Un filtre `themenVon(drole)` précède le compteur (la ligne `topics`, ancrée par deux bancs voisins, est intacte). |
| 23 | `TutorialHost bereit` cherche la fiche par le nom. | Par `session.maId` d'abord. |
| l.1349 (coordination) | Acteur MA sans `mitarbeiter_id` au compte : `maId` = première fiche du même nom (`maByName`), homonymes confondus au journal. | Une seule fiche de ce nom → son id ; deux ou plus → pas de `maId` (le nom seul). Le compte prime toujours. |
| 25 | `zaehlen` du pied de file avale l'erreur du magasin. | Un `console.warn` (une seule fois par montage). |

Sans clé (aucun effet à l'exécution) : n°14, `aria-label={tt("Menü schließen")}` — `tt` est l'identité aujourd'hui (`src/i18n.js`), le rendu est le même octet pour octet.

## Réserves
- n°1 et n°2 (Schichttausch, l.5207-5212) : corrigés sur la branche m3/dispo-verw-fix-1208 (83e8714b23) — non touchés ici pour éviter le conflit de fusion (consigne de coordination).
- n°4 : les sidecars des Baustellen sont effacés AVANT les semaines (ordre d'hier) ; une semaine refusée garde son contenu mais perd ses sidecars. Sous AN la semaine refusée est réécrite telle quelle avec l'index (elle peut être refusée à nouveau : le motif s'affiche).
- n°6 : sous AN, l'écriture partielle demande la fusion d'index (`writeIndex(…,{vereinigen:true})`), qui n'agit que si `planung:index_vereinigen_1206` est « an ».

## Vérifications sous AN (état livré)
- Bancs : `src/__tests__/m3-fix-tranche1-1208.test.js` joue chaque correctif clé AN (n°3, 4, 5, 10, 18, 20, 23, l.1349 en rejeu de la source ; n°6 par `persistTeile` + lecture de source ; n°9, 13, 25 en lecture de source), UTC puis Europe/Berlin.
- CSS : seul écran visuellement touché, le bandeau de démo globale (n°13) ; AN = `C.amber` sur `C.card`, contraste 6,37:1 (hier 4,75:1), 440 et 1280 px, clair et sombre, aucun défilement horizontal. Le bouton « Abmelden » et la croix du tiroir ne changent pas d'aspect.
- Paie : aucun montant ne bouge sous AN. Aucun correctif ne touche lohn.js, lohn/logic.js, les Stundenlöhne ou le décompte ; l.1349 ne change que la `maId` du journal (Verlauf) d'un acteur MA sans `mitarbeiter_id`.
- Données : l'allumage n'écrit rien. Les correctifs agissent au geste suivant (copie, effacement, import, Abmelden) ou sur des compteurs d'écran.

## Comptage à blanc (prod, lecture seule, comptes seulement)
Ce que l'allumage change à l'écran : homonymes (n°10, n°23, l.1349) et clé absente aujourd'hui.
```sql
begin transaction read only;
select json_build_object(
 'cle', (select c.value ->> 'app:fix_tranche1_1208' from public.app_config c where c.key = 'read_from'),
 'fiches', (select count(*) from public.app_state s, jsonb_array_elements(s.value::jsonb -> 'mitarbeiter') m where s.key = 'app:stammdaten'),
 'noms_homonymes', (select count(*) from (select lower(regexp_replace(trim(m ->> 'name'), '\s+', ' ', 'g')) n from public.app_state s, jsonb_array_elements(s.value::jsonb -> 'mitarbeiter') m where s.key = 'app:stammdaten' group by 1 having count(*) > 1) x),
 'antraege_abw_offen_avec_maid', (select count(*) from public.app_state s, jsonb_array_elements(s.value::jsonb) a where s.key = 'state:antraege' and a ->> 'typ' in ('urlaub','krank') and a ->> 'status' in ('eingereicht','in_pruefung','rueckfrage') and coalesce(a ->> 'maId', a ->> 'mitarbeiterId', '') <> ''));
rollback;
```
Non joué par la correctrice : l'accès en lecture à la prod lui a été refusé par la permission de session (08.12). À jouer par M3 avant l'allumage : `noms_homonymes = 0` → l'allumage ne change aucun compteur ni aucune `maId` ; sinon chaque nom compté est un homonyme que l'app d'hier confondait.

## Basculer
```sql
update public.app_config set value = value || '{"app:fix_tranche1_1208": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : copier une semaine, la supprimer, la recopier, recharger → elle est là. « Einsatzplanung entfernen » hors ligne pour une semaine : elle reste dans la liste après rechargement.
Retour en arrière :
```sql
update public.app_config set value = value - 'app:fix_tranche1_1208' where key = 'read_from';
```
