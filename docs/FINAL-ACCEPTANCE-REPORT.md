# RAPPORT D'ACCEPTATION FINALE — JOSAN GmbH

Recette des 60 tests, menée bloc par bloc sur la **production** (`josan-cockpit.de`)
et sur le schéma réel (PGlite + migrations). Un test n'est `PASS` que sur preuve
technique : code de sortie, réponse API, valeur en base, état avant/après, ou
mesure d'écran.

Ce rapport se remplit **au fur et à mesure**. Il n'est complet qu'au TEST 60.

---

## Tableau des résultats

| Test | Fonction | Résultat | Preuve | Correction effectuée |
|---|---|---|---|---|
| 1 | Démarrage général | **PASS** après correction | `build EXIT 0` · `lint EXIT 0` · `vitest 6209/347 fichiers` · `test:db EXIT 0, 614→631 assertions` · prod : bundle servi, base 200 en 158 ms | 3 migrations rendaient `test:db` inexécutable (`publication supabase_realtime does not exist`) → garde ajoutée ; 2 assertions périmées corrigées |
| 2 | Authentification & permissions | **PASS** après correction | PGlite sous vrais JWT : 7 rôles ne lisent plus `state:lohn`, 3 autorisés le lisent, écriture interdite = 0 ligne touchée · prod : `lohn.select` accordé à 3 rôles, `app_state_lesbar` installée, aucune régression d'écran | Permission `lohn.select` créée + policies `app_state` par clé (migration `20260813120000`) |

---

## TEST 1 — Démarrage général · **PASS**

### Ce qui a été trouvé

`npm run test:db` échouait sur *« 3 erreur(s) à l'application — tests non
exécutés »*. Trois migrations butaient sur `publication "supabase_realtime" does
not exist` : cet objet est **provisionné par Supabase**, absent d'un Postgres nu,
et le harnais monte un PGlite en mémoire.

**Conséquence mesurée** : les douze groupes d'assertions A→L — RLS, notifications,
heures agrégées, `event_log`, droits colonne par colonne — **n'étaient jamais
joués**. Une suite entière muette depuis le 09.08, sans que rien ne le signale.

Après la garde, la suite a livré 2 échecs sur 614 assertions :

1. `enum rolle : 13 profils — obtenu 16`. Assertion périmée (la migration du
   09.08 a ajouté `unterkunft`, `fahrgemeinschaft`, `projektmanager`). Corrigée
   en **nommant** les seize profils : un ajout futur dira lequel.
2. `scan : exactement 1 relance échue — obtenu 12`. Le code avait raison ; le
   test supposait une isolation que la suite n'a plus. Remplacée par une
   assertion **plus forte** : le scan traite exactement les échues, ni plus ni
   moins.

### Preuves

| Élément | Commande / mesure | Résultat |
|---|---|---|
| Dépendances | `npm ls --depth=0` | `EXIT 0`, 0 UNMET |
| Build | `npm run build` | `EXIT 0` · `✓ built in 2.12s` |
| Lint | `npm run lint` | `EXIT 0` |
| Tests unitaires + intégration | `npx vitest run` | `EXIT 0` · **6209 / 347 fichiers** |
| Migrations + seed + invariants | `npm run test:db` | `EXIT 0` · **631 assertions vertes** |
| Base joignable | REST authentifié | `200`, 158 ms |
| App lancée | navigateur, production | app montée, bundle servi |
| Temps réel | publication + console | `Mode Team + Temps réel aktiv` |
| Stockage fichiers | `state:fileindex` | base64 dans `app_state`, aucun bucket |
| PDF | `nachweisPdf.monat.test.js` | vert (204 tests Lohn) |
| OCR | tests `kraftstoff` | verts |
| Jobs planifiés | `cron.schedule` ×3 | partitions `event_log`, `erinnerungen`, `dokumente-ablauf` |

### Non applicable

**Typecheck** : aucun — projet JavaScript, `typescript` absent des dépendances.
**Tests e2e** : aucun — ni Playwright ni Cypress. Ce ne sont pas des échecs,
mais ces deux filets n'existent pas.

### Non bloquant

Le build émet deux `INEFFECTIVE_DYNAMIC_IMPORT` (`MaterialVerfolgung.jsx`,
`MaterialMaBereich.jsx`) : importés statiquement *et* dynamiquement, ils ne sont
pas découpés en chunk. Aucun effet fonctionnel.

---

## TEST 2 — Authentification & permissions · **PASS** après correction

### Le défaut, mesuré

La policy de `app_state` était `for select to authenticated using (true)`.
Mesuré en PGlite sous vrais claims JWT, GRANT de production reproduits :

```
anon                        lit 0 clé        ✓
materialwirtschaft connecté lit state:lohn   ✗
kraftstoff         connecté lit state:lohn   ✗
fuhrpark           connecté lit state:lohn   ✗
mitarbeiter        connecté lit state:lohn   ✗
```

**Un Mitarbeiter connecté lisait la paie de toute l'entreprise en une requête
REST.** Les cloisons existaient à l'écran — et elles y fonctionnent, c'est
mesuré : Materialwirtschaft ne voit que `Material` (33 entrées de menu),
LN-Management aucune donnée sensible. Mais l'écran n'est pas une frontière.

### La décision prise

**Peuvent lire les salaires : `lohn`, `geschaeftsfuehrung`, `administrator`.**

- `lohn` — c'est son métier.
- `geschaeftsfuehrung` — fiche de poste : *« voller Zugriff (wie Master) »* ;
  Wortlaut §1 : « tout les chiffres qui comptent ».
- `administrator` — accès total par construction.

**Écartés délibérément** : `teamleiter` (le Wortlaut lui donne la surveillance
des **montants de carburant**, §1 — pas des salaires) et `statistiker` (il a le
coût du travail **par chantier** en agrégat, jamais les noms).

### Deux pièges vérifiés avant d'écrire

1. **Aucune permission de paie n'existait** — 51 permissions dans
   `role_permissions`, aucune ne parlait de Lohn. Il fallait la créer.
2. **L'administrateur n'avait pas `lohn.select`.** Une policy naïve aurait
   verrouillé le seul compte existant hors de ses propres écrans.

### Preuves après correction

PGlite (schéma réel, vrais JWT) :

```
anon                                        lit 0 clé
materialwirtschaft · kraftstoff · fuhrpark
mitarbeiter · einsatzleiter · teamleiter
statistiker                                 ne lisent PAS state:lohn
materialwirtschaft                          lit toujours state:material
lohn · geschaeftsfuehrung · administrator    lisent lohn ET nachweis
un mitarbeiter qui écrit state:lohn          0 ligne touchée, valeur intacte
```

Production, après application par Wilfrid dans le SQL Editor :

| Contrôle | Résultat |
|---|---|
| `lohn.select` accordé à | `administrator`, `geschaeftsfuehrung`, `lohn` |
| `rpc/app_state_lesbar('state:lohn')` | `true` (administrateur) |
| Lecture admin `state:lohn` / `nachweis` / `material` | `200`, 1 ligne chacune |
| Écran Lohn-Monat | charge, aucune régression |

> **Une fausse alerte, vérifiée plutôt que supposée** : après la correction, le
> tableau Lohn-Monat affichait `Keine Einsätze`. Ce n'est pas la RLS — les
> semaines du plan sont vides (`titres: []`, `personnes: []`) parce que S-150 a
> effacé les données `FINALTEST`, ce qui était son objet. `state:lohn` est bien
> lisible et vaut `[]`.

### Ce qui reste ouvert, et pourquoi

`state:verwaltung` porte **à la fois** les dossiers du personnel
(`maDokumente`, `medizinischZugriffe`) **et** le modèle d'Urlaubsantrag que
chaque Mitarbeiter doit télécharger. Le fermer couperait le circuit des congés.
Sortir ce modèle du blob est un petit chantier de modèle de données ; tant
qu'il n'est pas fait, fermer cette clé échangerait une faille contre une panne.

**Restent lisibles par toute session connectée** : `state:verwaltung`,
`state:qualis`, `state:psaq`, `state:antraege` (Krank), et le plan.

Les documents **médicaux**, eux, vivent en tables et sont correctement protégés :
Einsatzleiter refusé (RLS + RPC `42501`), Verwaltung autorisée, **accès
journalisé** (Art. 9 DSGVO).

---

*Rapport en cours — tests 3 à 60 à venir.*
