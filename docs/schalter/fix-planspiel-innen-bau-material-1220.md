# fix:planspiel_innen_bau_material_1220

**Clé** : `read_from["fix:planspiel_innen_bau_material_1220"]` = "an". Livrée AUS.
**Profil** : jedes Büro-Profil mit Planspiel — „Mein Zwilling“, Reiter „Planspiel“, Intérieur „Baustelle“ (Klick auf eine Baustelle). Der Mitarbeiter sieht das Innere nur nach der Regel des Lecteurs (eigene Schicht).
**Rückweg** : clé absente, illisible ou différente de "an" → `innenLesen` n'ajoute rien et rend le modèle d'hier ; l'intérieur Baustelle dit « material / lager: nicht gelesen », à l'octet (banc ①, rendu comparé à la capture de la prod af681c95c5 faite avant le lot ; seuls les tampons d'heure de lecture des AUTRES sources sont neutralisés).

**Pourquoi** : ordre n°102 (COORD2), relevé `docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md` (branche c3/innen-releve-1220) — Baustelle · material, lager : **nicht gelesen** ; ils n'existent que dans le Wochenplan (le matériel du Kasten, `block.mat`), exclu par la liste blanche de `lesen/innen/_schichten.js`.

**Ce que fait la clé** :
- À l'ouverture de l'intérieur Baustelle, l'hôte relit les semaines du Wochenplan qu'il a DÉJÀ (`quellen.weeks`, la lecture du Leitstand) — **aucune lecture réseau de plus**.
- Liste blanche : de chaque ligne de matériel, seulement `tag`, `artikelId`, `name`, `menge`, `einheit`. Sortie `material = [{ baustelle, datum, kasten, artikel, text, menge, einheit }]` et `lager = [{ id, name }]` (un article avec `artikelId` vient du Lager ; l'écran dit « Lager »).
- **Aucun prix ni montant** : jamais `preis`, `ek`, `vk`, `wert`, `betrag`, `kosten`… ; jamais `standort`, `status`. Banc piège ③ : un prix inventé n'est ni dans le DOM, ni dans les attributs, ni dans le modèle.
- Un jour storniert ne sort pas (même règle que `_schichten.js`) ; une ligne vide du Kasten n'est pas du matériel.
- Sans semaines lues → « nicht gelesen » (jamais 0) ; semaines lues sans matériel → liste vide réelle.
- La quantité s'écrit à l'allemande (« 2,5 kg ») — `ansicht/baustelle.jsx`, qui n'affichait jamais de matériel AUS.

**Ce que la clé ne fait PAS** : aucune écriture ; aucun montant, aucun prix ; aucun motif d'absence ; aucune autre source (Signale reste « nicht gelesen ») ; aucun autre intérieur (le domaine Material garde ses sources) ; aucune migration ; aucun fichier épinglé ; styles.js intact.

**Empfehlung: an** — après relecture. Lecture seule, hors paie et hors Projekte.
**À allumer avec** : `planspiel:innen_baustelle_1218` et `planspiel:innen_ansicht_1218`. Sans eux, la clé n'agit pas.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_bau_material_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant ni aucune paie ; ni projet.

**Fichiers** :
- `src/modules/planspiel1215/host/innenBauMaterial1220.js` (nouveau) : la clé, l'extraction pure.
- `src/modules/planspiel1215/host/innen.js` : 1 import, la ligne de lecture de `innenLesen`.
- `src/modules/planspiel1215/lesen/innen/ansicht/baustelle.jsx` : la virgule allemande de la quantité.
- Banc : `src/modules/planspiel1215/host/__tests__/innen-bau-material-1220.test.jsx` et sa capture `fixtures/innen-bau-material-1220.vorher.txt` (prod af681c95c5).

**Bancs** : `innen-bau-material-1220.test.jsx` — ① AUS = rendu identique à la capture de la prod (3 profils) ; ② AN : material et lager lus, à l'écran ; ③ piège prix/montant ; ④ « nicht gelesen » ≠ 0 ; ⑤ imports nommés, liste blanche exacte, storniert et ligne vide exclus, autre domaine intact.

**Standardwerte** : clé absente = AUS ; aucune ligne dans `app_config` tant que la clé n'est pas allumée.
