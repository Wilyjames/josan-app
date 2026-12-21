# DISSECTION-2 · consigne d'un lot de lecture

Dépôt : `/home/user/josan-app`. Mission d'ensemble : `docs/ablaeufe-1216/dissection/PROMPT-D2.md` (lis-la). Règle de lecture : `docs/LECTURE-INTEGRALE.md`. Réponds en français ; les titres métier (`titre_de`) sont en allemand.

## Ton lot

Les fichiers de ton lot sont listés dans `docs/ablaeufe-1216/dissection/d2-lots.json` sous la clé de ton lot. Tu écris UN SEUL fichier : `docs/ablaeufe-1216/dissection/d2-lots/<lot>.json`. Rien d'autre.

## Interdits

- AUCUNE modification de `src/` ni d'aucun autre fichier que ton JSON. Pas de `git add`, pas de commit (la coordination s'en charge).
- Paie : n'ouvre JAMAIS `src/modules/dokumentation/buecher/lohn.js`, ni un fichier `lohn*`, `lohnsaetze`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`. Un appel qui part vers la paie : rangé dans `lectures` avec `raison: "paie — hors dissection"`, sans lecture.
- Aucun nom réel de personne dans ton JSON (même s'il apparaît dans des données ou commentaires du code), aucun secret. N'imprime jamais l'environnement (`env`, `printenv`, `process.env` en entier).
- Aucune écriture en staging ni en prod. Lecture seule.

## Méthode, en entier

1. **Lecture intégrale.** Lis CHAQUE fichier de ton lot de la ligne 1 à la dernière, avec Read (offset/limit), par tranches de 300 lignes au plus. Pour chaque tranche, écris un constat réel et précis (ce que fait le code, les écritures, le profil concerné, les bugs). « ok », « rien », « idem » sont refusés ; un constat fait au moins 12 caractères et dit quelque chose de cette tranche-là. Le nombre de lignes d'un fichier = nombre de `\n` (+1 si le fichier ne finit pas par `\n`) ; le contrôleur te dit si tu te trompes.
2. **Appels d'écriture.** L'extracteur canonique est `tests/ablaeufe-1216/d2-appels.mjs` (`node tests/ablaeufe-1216/d2-appels.mjs | grep <chemin>`). CHAQUE ligne qu'il rend dans tes fichiers doit être citée (exactement `chemin:ligne`) dans `gestes[].appels`, `techniques[].appels` ou `lectures[].appels`. Lis le code autour de chaque appel (fonction, composant, bouton, garde de droit, appelants — cherche-les avec `git grep` même hors de ton lot).
   - **geste** = une écriture métier (KV/app_state, repository, RPC, insert/update/upsert/delete Supabase, upload, functions.invoke, plan, cloche) déclenchée depuis l'app.
   - **technique** = écriture sans valeur métier (cache, préférence d'affichage, brouillon local, journalisation pure `logEreignis` qui n'accompagne pas un geste, mécanisme partagé dont le geste est chez l'appelant) — avec sa raison. Un `logEreignis` ou une cloche (`notificationsRepository.*`) émis par un geste va plutôt dans les `appels` ET les `signaux` de CE geste.
   - **lecture** = faux positif du grep (méthode de repository qui lit : `laden`, `lesen`, `get`, `list`…, `.update(` d'un objet non Supabase, Map.delete, etc.) — avec sa raison.
   - Une écriture que l'extracteur ne voit pas (fetch, localStorage métier, setter persistant, autre primitive) : fais-en un geste quand même, et mets ses lieux dans `autres_lieux` (PAS dans `appels`, sinon le contrôleur la déclare MORTE).
3. **Droit et profil.** Le responsable d'un pas est un PROFIL, jamais une personne. Cherche le droit réel : `src/lib/roles.js` (`SCHREIB_BEREICHE` l.1095 et suivantes, `darfSchreiben` l.1847, les listes `*_SCHREIBT`, `DISPO_ALLOW`…), les gardes locales (`darfSchreiben(...)`, `rolle ===`, `drole`), le droit serveur (`supabase/migrations/*.sql` : policies, RPC `security definer` et leurs contrôles de rôle). Cite le droit en `fichier:ligne`. Règle (identique à D1) : `profil` = le profil métier le plus spécifique de la liste standard du droit ; master et chefin vont en `peutAussi`, sauf s'ils sont seuls (→ `chefin`). Les autres profils de la même liste vont aussi en `peutAussi`. Un geste du Mitarbeiter sur lui-même → `mitarbeiter`. Profils valides : master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm, mitarbeiter. S'il n'y a aucune garde, dis-le dans `droit` et `doutes` et prends le profil dont l'écran est le métier (cite la ligne qui ouvre l'écran à ce profil).
4. **Abläufe.** Enchaîne tes gestes en Abläufe RÉELS en suivant les appels et la navigation du code (un écran → un geste qui écrit → ce que le code déclenche ensuite ou rend possible). Un Ablauf ne contient que les pas d'UN profil ; quand le profil change, coupe et cite l'Ablauf suivant dans `weiter`. Les branches parallèles deviennent des `teile` (liste de listes d'ids de gestes). Un pas peut citer un geste d'un autre lot s'il est sûr (id `module.geste`), sinon reste dans ton lot. Chaque geste de ton lot apparaît dans au moins un Ablauf.
5. **Contrôle.** `node docs/ablaeufe-1216/dissection/d2-lot-pruefen.mjs <lot>` jusqu'à « LOT CONFORME ». Écris ton JSON AU FUR ET À MESURE (après chaque groupe de fichiers), pour qu'une coupure ne perde rien.

## Forme du JSON

```json
{
  "lot": "<lot>",
  "fichiers": { "src/modules/x/y.js": { "lignes": 123, "tranches": [[1, 123, "constat précis"]] } },
  "gestes": [{
    "id": "module.gesteEnCamelCase",
    "titre_de": "Bautagebuch-Eintrag speichern",
    "fichier_ligne": "src/modules/x/y.js:42",
    "appels": ["src/modules/x/y.js:42"],
    "autres_lieux": [],
    "ecrit": [{ "art": "kv|repository|rpc|supabase|upload|function|plan|cloche|fetch", "cible": "state:xyz / table / nom" }],
    "ecran": "Composant src/modules/x/Ecran.jsx:120",
    "bouton": "« Speichern »",
    "declencheur": "clic | geste:<id> | chargement | planifié | événement:<quoi>",
    "suivants": ["module.autreGeste"],
    "profil": "projektmanager",
    "droit": "src/lib/roles.js:1131 (nachtrag)",
    "peutAussi": ["master", "chefin"],
    "signaux": [{ "type": "cloche|verlauf|toast|mail", "ou": "src/...:77", "quoi": "…", "devrait": false }],
    "doutes": "…"
  }],
  "techniques": [{ "id": "module.tech.nom", "appels": ["…:12"], "raison": "…" }],
  "lectures": [{ "appels": ["…:30"], "raison": "…" }],
  "ablaeufe": [{ "id": "D2.module.nom", "titre_de": "…", "schritte": [{ "geste": "module.geste", "profil": "…", "ecran": "…", "frist": "…?", "teile": [["…"]] }], "weiter": ["D2.module.autre"] }],
  "doutes": ["…"],
  "bugs": ["fichier:ligne — …"]
}
```

`signaux[].devrait: true` = le code devrait prévenir quelqu'un (cloche, notification) et ne le fait pas — dis qui et pourquoi.

## Rendu

Quand le contrôleur dit « LOT CONFORME », réponds en quelques lignes : lot, nombre de fichiers et lignes lus, gestes / techniques / lectures / Abläufe, décompte par profil, les 3 doutes principaux.
