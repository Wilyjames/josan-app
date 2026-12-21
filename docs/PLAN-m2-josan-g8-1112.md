# PLAN G8 — la mémoire et les veilles de Josan sur le compte (sans code)

12.11.2026 · M2.smart-f2, sur l'ordre de M2 (14:42Z). Suite JOSAN ASSISTANT, point G8 du RAPPORT
`docs/RAPPORT-m2-josan-suite-1112.md`. Ce document est un PLAN : il ne contient ni SQL ni code.

## 0. Ce qui existe aujourd'hui (lu sur @b18578a25a)

| Clé de l'appareil | Fichier (règle pure, stockage injecté) | Qui écrit | Qui lit |
|---|---|---|---|
| `josan:assistent:verlauf` (50 au plus) | `src/lib/assistent/gedaechtnis.js` | `AssistentFrage.jsx` (`verlaufMerken`, à chaque réponse) | `AssistentFrage.jsx` (onglet Verlauf) |
| `josan:assistent:favoriten` (20 au plus) | même fichier | `AssistentFrage.jsx` (★) | `AssistentFrage.jsx` |
| `josan:assistent:veilles` (40 au plus) | `src/lib/assistent/veille.js` | **App.jsx**, porte `veilleSetzen` → `wacheMerken(smartSpeicher())` | personne en prod (aucun tour ne relit les veilles ; noté par l'audit 2 S5 dans `auftragKatalog.js`) |

Le point clé : **les deux hôtes prennent le même stockage**.
- `AssistentFrage.jsx` prend `geraeteSpeicher()`.
- App.jsx prend `smartSpeicher`, qui est le même `geraeteSpeicher` (`src/modules/smart/speicher.js`).

CH3 a déjà montré le chemin : derrière `geraeteSpeicher`, l'enveloppe `kontoSpeicher` (`src/modules/smart/auftragRepository.js`) range deux listes sur le compte. Ce sont `auftraege` et `aufschuebe`, dans la table `smart_konto_ablage` de la migration 20261112420100, avec `stand`, fusion et retry 40001. Les fonctions de `src/lib` n'ont pas changé d'un octet.

**G8 reprend ce modèle tel quel, pour trois clés de plus.** Il n'y a aucune ligne à changer dans App.jsx ni dans src/lib : les veilles posées par la porte d'App.jsx passent par la même enveloppe.

## 1. Table, clés, droits, RLS

**Une table neuve.** On ne touche pas à celle de CH3 : la migration 20261112420100 est posée, et la contrainte `art in ('auftraege','aufschuebe')` reste telle quelle.

`public.josan_gedaechtnis` — une ligne par compte et par liste :

| Colonne | Type | Règle |
|---|---|---|
| `konto` | uuid | → `profiles(id)` **on delete cascade** ; c'est le compte connecté, jamais un paramètre |
| `art` | text | `in ('verlauf','favoriten','wachen')` |
| `wert` | jsonb | un tableau ; au plus 50 / 20 / 40 éléments selon `art` ; au plus 64 Ko |
| `stand` | integer | version optimiste : une écriture avec un `stand` périmé est refusée (40001), comme CH3 |
| `geleert_am` | timestamptz null | « Verlauf leeren » : les entrées plus anciennes ne reviennent plus d'un autre appareil |
| `geaendert_am` | timestamptz | `now()` |

La clé primaire est `(konto, art)`.

**Droits.** C'est la même forme que CH3 et JA8 :
- table : RLS active, `revoke all` de `public`, `anon` et `authenticated`, `grant all` à `service_role` seul ; aucun accès direct depuis le client ;
- `josan_gedaechtnis_lesen(p_art)` et `josan_gedaechtnis_schreiben(p_art, p_wert, p_stand)` : `security definer`, `search_path = ''`, `execute` à `authenticated` seulement (revoke `public` et `anon`) ;
- la garde `josan_gedaechtnis_garde(p_art)`, sans `execute` pour personne, qui vérifie trois choses :
  - l'interrupteur est sur « ein » côté serveur ;
  - `auth.uid()` est un profil actif ;
  - `art` est connu.

  La ligne lue ou écrite est **toujours** celle de `auth.uid()`.
- Aucune fonction ne lit la ligne d'un autre compte : ni la direction, ni le master, ni l'Administrator. Il n'y a pas de lecteur « admin ».
- Une ligne dans `tabellen_klassen` (`betrieb`) : réglage personnel, sans effet sur la paie ni sur le plan.

**Qui.** J'ai lu « seul le MA, ses propres lignes » comme **seul le titulaire du compte, ses propres lignes**. Cela vaut pour tout profil qui utilise l'assistant, Mitarbeiter et bureau, puisque l'historique et les veilles existent pour tous. **Si M2 veut vraiment le Mitarbeiter seul**, la garde ajoute `p.role = 'mitarbeiter'`, et les profils de bureau restent sur l'appareil. C'est à trancher (voir §5).

**Contrôles dans `schreiben`** :
- forme minimale de chaque élément :
  - `verlauf` : `text` ≤ 500 caractères, `zeit` ISO ;
  - `favoriten` : chaînes ≤ 500 ;
  - `wachen` : `id`, `art`, et `stand` ∈ `offen` / `eingetreten` / `zurueckgezogen` ;
- coupe aux plafonds ;
- `verlauf` : les entrées de plus de 90 jours tombent à l'écriture.

C'est une **mise à jour** du tableau, jamais un `DELETE`. Aucune ligne n'est jamais effacée, sauf par la cascade quand un profil est supprimé.

## 2. Interrupteur

`read_from["josan.gedaechtnis"] = "ein"`. La clé est absente partout : **AUS**.
- Côté client (`speicher.js`) : AUS → `geraeteSpeicher()` rend exactement ce qu'il rend aujourd'hui (le localStorage, ou l'enveloppe CH3 si CH3 est EIN). C'est le même objet, octet pour octet.
- Côté serveur : `josan_gedaechtnis_an()` lit la même clé. AUS → les deux fonctions refusent (42501), donc même un client modifié n'écrit rien.
- Les deux interrupteurs sont **indépendants** : G8 peut être EIN avec CH3 AUS, et l'inverse. Les deux enveloppes se composent (G8 enveloppe ce que rend CH3) et ne partagent aucune clé.
- Retour en une ligne : `value - 'josan.gedaechtnis'`. Aucune donnée n'est écrite par le retour.

## 3. La migration des données du navigateur, et ce qui reste local

**Le passage.** Sous EIN, la copie de l'appareil est rangée **par compte** (`<clé>@konto:<id>`, comme CH3). Ce qui est déjà dans l'appareil est repris **une seule fois**, par le premier compte qui ouvre l'assistant avec EIN (une marque d'héritage, comme `KONTO_ERBE_KEY`). Je propose de traiter les trois listes différemment :

| Liste | Reprise de la vieille liste de l'appareil | Pourquoi |
|---|---|---|
| `favoriten` | oui | ce sont des phrases-types, sans donnée de personne |
| `wachen` | oui | une veille a été posée par celui qui tenait l'appareil, et elle ne doit pas sonner deux fois |
| `verlauf` | **non** (proposé) | sur un appareil partagé (tablette de chantier), l'historique d'une personne ne doit pas partir sur le compte d'une autre ; la vieille liste reste sur l'appareil, visible de nouveau si l'on revient à AUS |

**La fusion** (deux appareils, retry 40001 comme CH3) :
- `verlauf` : union par (texte, instant), le plus récent d'abord ; un même texte n'est gardé qu'une fois, le plus récent (la règle de `verlaufMerken`) ; on coupe à 50 ; tout ce qui est antérieur à `geleert_am` tombe.
- `favoriten` : fusion **à trois** (la dernière copie du compte sert de base). Une étoile ôtée sur un appareil n'est donc pas remise par l'autre. Une simple union la ferait revenir.
- `wachen` : par `id`.
  - Un `seit` plus récent l'emporte (une veille rouverte).
  - À `seit` égal, l'état clos l'emporte sur `offen`, et `gemeldet: true` l'emporte toujours : **la cloche ne sonne qu'une fois, sur tous les appareils**.
  - On coupe à 40.

**Données minimales** (proposé). Le compte garde la **question** (texte, langue, type, instant), pas les **phrases de la réponse** (`saetze`). Une réponse peut nommer des collègues, des heures, des chiffres de paie pour le profil Lohn. Ces phrases restent sur l'appareil qui les a reçues. Sur un autre appareil, l'entrée montre la question et offre « Erneut fragen » : la réponse se recalcule alors avec les droits du moment. C'est à trancher (voir §5).

**Ce qui reste local, et pourquoi :**

| Clé | Reste sur l'appareil |
|---|---|
| `josan:assistent:stimme` | la voix et le diktat dépendent de l'appareil |
| `josan:anzeige`, `josan:wochenplan:*`, `josan:kundenmodus`, `josan:anmelde-welt`, `josan:push:inhaber`, `josan:rechte-stand` | réglages de l'appareil (lib/geraete-schluessel.js) |
| `josan:assistent:rueckmeldung` | déjà doublé sur le compte par JA8 (`josan.lernen`) |
| `josan:assistent:auftraege`, `josan:smart:aufschuebe` | déjà sur le compte par CH3 (`smart.auftragsbuch_server`) |
| `josan:assistent:dauerauftraege` | déjà sur le serveur par CH12 |
| la vieille `josan:assistent:verlauf` sans compte | si la proposition « pas de reprise » est retenue |

**Hors lot, dit pour qu'on ne le croie pas fait.** Ranger les veilles sur le compte ne crée **aucun tour** qui les relise. Aujourd'hui personne ne les relit en prod, et cela reste vrai. Un tour serveur (une fonction planifiée) serait un autre lot, avec ses propres droits.

## 4. Fichiers, bancs, tailles

**Fichiers.** La migration et les modules M2 seulement : aucune ligne d'App.jsx, de `src/lib` ou de `roles.js`, et aucun droit applicatif ajouté au catalogue.
- `supabase/migrations/20261112431320_josan_gedaechtnis.sql` : le numéro est demandé à A.mig (bus 14:37Z, 20261112T143742Z-M2_smart-f2-A_mig-hkwm), réserve M2, libre sur toutes les branches.
- `src/modules/smart/gedaechtnisRepository.js` (neuf) : l'enveloppe, la fusion des trois listes, l'héritage.
- `src/modules/smart/speicher.js` : compose l'enveloppe G8 sur ce qu'il rend déjà ; AUS = le même objet.
- `docs/schalter/josan-gedaechtnis.md` : la fiche (comptage avant d'allumer en lecture seule, EIN, retour en une ligne).

**Bancs** (sans navigateur) :
- `src/__tests__/smart-srv/josan-gedaechtnis-pglite.test.js` (PGlite, monde team-t2k) :
  - AUS → 42501 ;
  - `has_function_privilege` : anon faux, authenticated vrai pour lesen et schreiben, faux pour la garde ;
  - la table sans aucun privilège pour authenticated ;
  - le compte A ne lit jamais la ligne de B ;
  - `stand` périmé → 40001 ;
  - plafonds et formes refusés ;
  - plus de 90 jours tombe ;
  - cascade à la suppression du profil ;
  - aucun privilège DELETE.
- `src/modules/smart/__tests__/gedaechtnis-konto.test.js` :
  - AUS → `geraeteSpeicher()` est le même objet qu'avant ;
  - EIN → les trois clés passent par le compte, les autres non ;
  - fusions : verlauf (union, doublon, `geleert_am`), favoriten (étoile ôtée qui reste ôtée), wachen (`gemeldet` gagne, clos gagne, `seit` plus récent gagne) ;
  - héritage une seule fois, et pas pour verlauf ;
  - illisible reste `null` ;
  - pas de `saetze` envoyées.
- Rouge sur la base, puis vert. Voisins identiques : les bancs de CH3 (`auftragRepository`), `gedaechtnis`, `veille`, `AssistentFrage`, `speicher`.

**Taille** : M. **Ordre** : la migration d'abord, puis la validation d'A.mig sur la forme, puis le module, puis les bancs.

## 5. Ce que M2 doit trancher avant le code

1. **Qui** : tout titulaire de compte (proposé), ou le Mitarbeiter seul ?
2. **Réponses** : le compte garde la question seulement (proposé), ou aussi les phrases de la réponse ?
3. **Vieil historique de l'appareil** : on ne le reprend pas (proposé), ou on le reprend une fois, comme CH3 ?
4. **Durée** : 90 jours pour l'historique (proposé), ou seulement le plafond de 50 ?
