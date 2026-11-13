# Interrupteur `josan.dimensionen` — la réponse de Josan reliée à la Vorschau, à l'Erfahrung et au Verbunden

12.11.2026 · suite JOSAN ASSISTANT G5, G6 et G7 (RAPPORT m2-josan-suite ; PLAN-SMART-1112 §5.b.6), M2.smart-f2.

Tout est dans les modules seulement : pas de migration, pas d'App.jsx, pas de src/lib. Aucun droit n'est donné ni retiré.

## Clé

`read_from["josan.dimensionen"] = "ein"`. La clé est absente partout : c'est l'état **AUS**.

Avec AUS, l'assistant se comporte comme avant, octet pour octet : pas d'interception, aucun composant monté.

## Ce que la clé change (EIN)

- **G5 — Vorschau.** Pour un **profil de bureau**, « Was kommt diese Woche? » (ou « Was steht an? », « Welche Fristen diese Woche? ») répond depuis la file des décisions du profil, la même que son Kompass (`kompassFuerProfil`). La réponse donne :
  - les Fristen des 7 prochains jours (8 lignes au plus) ;
  - le nombre de Fristen déjà dues ;
  - le nombre de tâches sans Frist.

  Les droits sont ceux de la file. Si la file n'est pas lue, la réponse dit « nicht gelesen », jamais « keine Frist ». Le Mitarbeiter garde sa propre réponse (`josan.ma_heute`).
- **G6 — Erfahrung.** Une réponse qui nomme une Baustelle (`parameter.ort`) cite « Aus Erfahrung » : les leçons qui **valent** pour ce chantier (stand « treffen », trois au plus), avec le chemin « Zur Lehre ».
  - Une leçon « unklar » n'est pas citée.
  - Les leçons sont lues par la même requête que la Lage (`useErfahrungLageQuellen`).
- **G7 — Verbunden.** Une réponse qui nomme une Baustelle ou une personne porte le bouton « Verbunden » de CH5.
  - Il faut **aussi** `smart.verbunden_alle` = « ein ».
  - Le volet lit le monde que l'assistant a déjà lu : le plan, l'effectif, les Anträge et la file. Une clé absente se dit « nicht gelesen ».
- **Droit pour G6 et G7.** Seulement pour un profil de bureau qui peut lire le plan, avec la même porte que la question « Tageslage ». Pas pour le Mitarbeiter, ni sur un refus.

## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.dimensionen":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'josan.dimensionen' where key = 'read_from';
```

Aucune donnée n'est écrite. Il n'y a rien à réparer.

## Banc

`src/modules/assistent/__tests__/dimensionen-g567.test.jsx` (16) : fonctions pures, rendu statique, et garde de source pour le câblage dans `AssistentFrage.jsx`. Il n'y a pas de DOM dans les bancs, et le navigateur est interdit : l'envoi d'une question n'est donc pas joué. La garde vérifie que l'interception et le montage passent par `dimensionenAn()`.

- Sur la base @9962428ca4 : le fichier est rouge (modules absents).
- Sur la branche : 16/16.
- Voisins : 68 fichiers. Les 1146 tests de la base restent verts ; il y en a un de plus, le test par écran que l'audit génère pour le nouveau composant.
- `audit-schirm-rendu` : `assistent/AntwortDimensionen` est ajouté à la liste des écrans qui ne peignent rien hors ligne (comme CH9 l'a fait pour `WochePruefen`).
