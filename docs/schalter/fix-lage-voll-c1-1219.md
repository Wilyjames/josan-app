# fix:lage_voll_c1_1219

**Clé** : `read_from["fix:lage_voll_c1_1219"]` = "an" (`schalterAn`, `src/lib/schalterKarte.js`). Livrée AUS. Clé client, sans lecture serveur.
**Profil** : tout profil qui voit la Lage V2 complète (`concept:v2_ecran_lage_voll_1218`) ; la clé ne change pas qui la voit.
**Rückweg** : clé absente, illisible ou différente de "an" (« aus », « AN », « ») → les deux lignes rendent l'écran d'avant,
à l'octet (banc `lage-voll-c1-1219` ③ : 24 rendus comparés au `V2LageVoll.jsx` de d5ad28b54b).

**Pourquoi** (ordre COORD 19.12, point (6)) : deux changements C1 avaient été faits sur `V2LageVoll.jsx` HORS clé. Avec
`concept:v2_ecran_lage_voll_1218` AN, l'écran ne serait donc plus celui qui avait été validé. Ce sont :
- **l.84**, 0f091c6ddc (C LANGUE) : « Stornos stehen in « Schichten prüfen » » devient „Schichten prüfen“ ;
- **l.89**, a131179421 (NULL-STATT-0) : le total des Einsätze affiche « nicht gelesen » quand la Lage n'est pas lue (le vrai 0 reste
  quand elle l'est), et la ligne reçoit l'attribut `data-v2l-gesamt`.

**Ce que fait la clé** : AN → ces deux lignes telles qu'aujourd'hui ; AUS → le texte « » et le total brut, sans attribut.
L'hôte garde ses 156 lignes : la ligne d'import de `tt` reçoit `schalterAn`, et l.84 et l.89 sont complétées.

**Ce que la clé ne fait PAS** : les autres hunks de a131179421 restent hors clé. Ce sont les compteurs de groupe, la Zeitleiste,
le texte « Einsätze nicht gelesen … » et la garde qui évite le plantage sans liste de verdicts. Pour une Lage réelle NON lue,
l'écran AUS n'est donc pas celui de d5ad28b54b, qui affichait des « 0 ». Aucune paie, aucune écriture.

**Recommandation** : allumer cette clé avec `concept:v2_ecran_lage_voll_1218`. AUS, le total d'une Lage non lue affiche « 0 · Prognose »
(règle « nicht gelesen, jamais 0 ») et les guillemets « » reviennent.

**Bancs** : `src/modules/v2/ansicht/lage/__tests__/lage-voll-c1-1219.test.jsx` (① AUS, ② AN, ③ AUS = l'écran d'avant à l'octet,
avec une contre-épreuve, ④ l'hôte). Les bancs qui testent les changements C1 posent la clé AN : `lage-null-1218` et
`krise/sprache-1219` ①. `karte/liste-karte-1219` compare maintenant la clé AUS à la base, sans rien y reporter.
