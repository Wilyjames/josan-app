# Interrupteur `app:fix_tranche1_1208` — constats de la lecture complète, App.jsx lignes 1 à 5650 (08.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"app:fix_tranche1_1208"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `tranche1Fix()` (`src/legacy/App.jsx`, fin de la ligne 38 ; `backendFlag.schalterAn`). Interrupteur CLIENT, aucune migration. M3 allume.

Source des constats : `travail/M3/AUDIT-COMPLET-1208/app-0001-5650.md` (bus). Banc : `src/__tests__/m3-fix-tranche1-1208.test.js` — chaque geste est joué sur sa source de production prise verbatim dans App.jsx, en trois versions : hier (git b27562e58a), aujourd'hui AUS, aujourd'hui AN. Le md5 du journal « hier » et du journal « AUS » est identique (preuve AUS = l'app d'avant).

| N° | AUS (hier) | `"an"` |
|---|---|---|
| 3 | `copyWeek` retient le tag copié pour toute la session : copier, supprimer, recopier la même semaine → la seconde copie n'est jamais écrite. | La garde retient le GESTE (un objet par appel) : un updater rejoué (StrictMode) n'écrit qu'une fois, un nouveau geste écrit. |
| 4 | « Einsatzplanung entfernen » : si `writeWeek` échoue pour k semaines, `plan:index` est vidé quand même (semaines orphelines). | Les semaines refusées restent dans l'index et à l'écran ; pas de « ✓ Einsatzplanung entfernt » (le toast « Nicht gespeichert k/n » reste). |
| 5 | « Abmelden » de la barre du haut part sans rien demander. | Même question que le tiroir (« Abmelden, obwohl noch etwas wartet? ») quand la file d'écriture n'est pas vide. |
| 6 | L'import Dispo confirmé réécrit toutes les semaines et les Stammdaten. | `persistAll(nd,{tags:[...ersetzt,...neu],stammdaten:false})` : l'index et les semaines importées seulement. |
| 9 | La boîte `frisch` ne porte pas `qualis` : `setQualis(f)` peut partir d'une liste périmée après une relecture temps réel. | `qualis` entre dans la boîte (et ses dépendances). |
| 10 | Le compteur `abwesenheitOffen` rapproche Antrag et Einsatz par le nom. | Par `maId` quand les deux le portent, le nom sinon. |
| 13 | Bandeau de démo globale `#B45A1B` / `#fff` en dur. | Jetons `C.amber` / `C.card`. |
| 18 | Après l'effacement, hinweise / ln / finanzen relus puis RÉÉCRITS (trois écritures inutiles, réveil temps réel). | Relus par les setters bruts, sans écriture (l'invalidation `["fin"]` reste). |
| 20 | Profil inconnu : le compteur « Nachrichten » compte tous les thèmes, Lohn compris. | Le compteur suit `themenVon(drole)` (la ligne `topics`, ancrée par un banc voisin, est intacte). |
| 23 | `TutorialHost bereit` cherche la fiche par le nom. | Par `session.maId` d'abord. |
| l.1349 (coordination) | Acteur MA sans `mitarbeiter_id` au compte : `maId` = première fiche du même nom (`maByName`), homonymes confondus au journal. | Une seule fiche de ce nom → son id ; deux ou plus → pas de `maId` (le nom seul). Le compte prime toujours. |
| 25 | `zaehlen` du pied de file avale l'erreur du magasin. | Un `console.warn` (une seule fois par montage). |

Sans clé (aucun effet à l'exécution) : n°14, `aria-label={tt("Menü schließen")}` — `tt` est l'identité aujourd'hui (`src/i18n.js`), le rendu est le même octet pour octet.

## Réserves
- n°1 et n°2 (Schichttausch, l.5207-5212) : corrigés sur la branche m3/dispo-verw-fix-1208 (83e8714b23) — non touchés ici pour éviter le conflit de fusion (consigne de coordination).
- n°4 : les sidecars des Baustellen sont effacés AVANT les semaines (ordre d'hier) ; une semaine refusée garde son contenu mais perd ses sidecars. Sous AN la semaine refusée est réécrite telle quelle avec l'index (elle peut être refusée à nouveau : le motif s'affiche).
- n°6 : sous AN, l'écriture partielle demande la fusion d'index (`writeIndex(…,{vereinigen:true})`), qui n'agit que si `planung:index_vereinigen_1206` est « an ».

## Basculer
```sql
update public.app_config set value = value || '{"app:fix_tranche1_1208": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : copier une semaine, la supprimer, la recopier, recharger → elle est là. « Einsatzplanung entfernen » hors ligne pour une semaine : elle reste dans la liste après rechargement.
Retour en arrière : supprimer l'entrée.
