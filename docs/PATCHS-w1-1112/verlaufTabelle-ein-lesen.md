# PATCH W1 → A.chef-lib : `src/lib/verlaufTabelle.js` (une seule lecture du Verlauf au Wochenplan)

Fichier : `verlaufTabelle-ein-lesen.patch` (git apply, base origin/coord/train-ecrans-5 @41e9dfc9f7).
Interrupteur : `read_from["verlauf.ein_lesen"] = "an"` (AUS par défaut = comportement d'aujourd'hui).
Fiche : `docs/schalter/verlauf-ein-lesen.md`. Migration : `20261112431200_m3_verlauf_seite_brut.sql`.

## Ce que fait le patch
1. `eintragAusZeile` garde `domaene_brut` dans `_server` (caché, non énumérable : les lecteurs ne voient rien).
2. `tabelleLesen` : sous "an", une lecture d'un domaine qui trouve en vol une lecture large qui la couvre
   (même `bis`/`ref`/`max`, `von` large ≤ `von` étroit) la filtre : `am >= von` et
   (`domaene === d` ou `domaene_brut === d`) — la règle exacte de `verlauf_seite`. Sinon, sa propre lecture.
3. Sous "an", la lecture large appelle `verlauf_seite_brut` ; porte absente (PGRST202 / 42883) → une fois
   par session, puis `verlauf_seite` comme avant.
4. `tabelleAnhaengen` oublie aussi les lectures larges en vol (même règle qu'AUD-D04-G2-004).

## Preuves (PGlite, sans navigateur)
- Banc `src/__tests__/m3-w1/w1-verlauf-ein-lesen-pglite.test.js` : 7/7 VERT avec patch + migration ;
  ROUGE sans le patch (② ②' ③) ; ROUGE sans la migration, W1_OHNE=1 (② ②' ③ ⑥).
  **Sur la branche, sans ce patch appliqué, ② et ③ restent rouges : c'est attendu.**
- Voisins (39 fichiers : 14 importeurs de verlaufTabelle, bancs PGlite verlauf_seite, m02) :
  avant 383 verts (+ 3 rouges = le banc W1) ; après 386/386 verts.
- eslint propre.
