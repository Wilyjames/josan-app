# Lot E9 — les 6 colonnes « probables » d'E7, inventaire fini

05.11.2026 · AUD-BACK-G6-013, suite d'E7 (`docs/BUSINESS-AUDIT-20261104-E7/status-schreiber.md`, synthèse
« Probables, inventaire d'écran à finir ») et d'E8. **Rien n'est appliqué en base** : aucune migration dans ce
lot. Un CHECK ne se prépare qu'après la mesure lecture seule (requêtes en bas), staging puis prod, et la
décision du propriétaire — comme E8.

**Mise à jour 05.11.2026 (après la mesure du coordinateur)** — aucune valeur hors liste, en staging comme en prod
(staging : FG-Probleme 3 lignes dans la liste, kaskaden `baustelle_geloescht` 36, lohn_exporte 0, dokumentationen
`monat` 25 ; prod : 0 / 29 / 0 / 0). Migration **préparée, non posée** :
`supabase/migrations/20261105090000_audit_e9_status_check_4.sql` (4 CHECK NOT VALID, aucun VALIDATE), inscrite
« ausstehend » au manifeste (`db-manifest vergleich` : 0 écart) ; mesure `node scripts/status-check-e9-trocken.mjs`
(`--validate` : les VALIDATE en commentaire) ; banc `src/__tests__/audit-e9/e9-status-check-4-pglite.test.js` (14).
Le défaut warueck est confirmé des deux côtés (status NULL sur 3 + 39 lignes). **Décidé par la coordination**
(délégation du propriétaire) : `supabase/migrations/20261105090100_audit_e9_warueck_status_st.sql` (préparée, pas
posée) redéfinit la colonne sur `daten ->> 'st'` (drop + add, rejouable, sans perte : colonne générée) et ajoute
un CHECK NOT VALID ; inscrite « ausstehend » ; banc `src/__tests__/audit-e9/e9-warueck-proposition-pglite.test.js`.
Effet de bord : la colonne `status` passe en dernière position de la table (aucun lecteur ne dépend de l'ordre).

Un seul correctif de code : l'écrivain des FG-Probleme est borné (ligne modifiée sur place, le nombre de lignes
de `fahrgemeinschaft/repository.js` reste 1845).

## Verdicts

| # E7 | Colonne | Écrivain(s) lus | Valeurs écrites | Verdict |
|---|---|---|---|---|
| 4 | `bestaetigung_kv_rueckmeldungen.status` | `bestaetigung/repository.js` `erfassen` (:655), `validieren` (:804 « validiert »), `verwerfen` (:854 « verworfen »), `zuruecknehmen` (:751 « zurueckgenommen »), `rueck.js#neueRueckmeldung` (:138 « offen ») ; démo :1064 | les retours portent leur état dans **`st`**, jamais dans `status` | **Défaut du miroir, pas de liste à poser.** La colonne générée lit `daten ->> 'status'` (20261027020200_kvs_warueck.sql:36) : elle vaut **NULL sur toutes les lignes, par construction**. Les lignes E7 citées (`:883`, `:949`, `:973`) écrivent `state:planungsfaelle`, pas `state:warueck`. Aucun lecteur de la colonne dans le code ni dans les migrations. Proposition (décision) : redéfinir la colonne sur `daten ->> 'st'` (PG ≥ 17 : `alter column … set expression`, sinon drop/add), puis CHECK `status is null or status in ('offen','validiert','verworfen','zurueckgenommen')` après mesure. |
| 10 | `fahrgemeinschaft_probleme.typ` | `fahrgemeinschaft/repository.js` `melden` (:1585) ; appelants : `logic.js#fgAktualitaet` (:1220–:1254), contrôle du jour (:1457), Storno (:1419), Passagier (:1371), `FgVorschlaege.jsx` (:153, :485, :611), `legacy/App.jsx` (:20207, « sonstiges ») | sonstiges, adresse_pruefen, passagier_offen, fahrer_ausgefallen, fahrzeug_problem | **Oui, liste fermée.** **Corrigé ici** : `FG_PROBLEM_TYPEN` (repository.js:592) et `melden` refuse une autre art (« Unbekannte Problem-Art. »). Banc `fahrgemeinschaft/__tests__/e9-g6-013-problem-typen.test.js`. Table de reprise (aucun écrivain client) : CHECK `typ = any(FG_PROBLEM_TYPEN)` après mesure. |
| 16 | `kaskaden.art` | `lib/kaskade-journal.js#absichtSchreiben` (:183) ; un seul appelant : `lib/baustelleCascade.js:1046` (`KASKADE_ART_BAUSTELLE`) | `baustelle_geloescht` (ou NULL : `clean(art) \|\| null`) | **Oui, une valeur.** `FAHRZEUG_KASKADE_ARTEN` (fuhrpark) ne passe pas par ce journal. CHECK `art is null or art = 'baustelle_geloescht'` après mesure (18 intentions mesurées le 27.10). |
| 17 | `lohn_exporte.art` | `dateien/lohnexport.js#lohnExportAblegen` (:424) ; un seul appelant : `lohn/components/LohnBereich.jsx#exportSpur` (:252) | csv, datev, gesamt, pdf, excel (:870, :921, :952, :1007, :1034, :1646, :1742, :1761) | **Oui, liste fermée dans le code** ; la reprise du 08.10 peut porter des valeurs anciennes → mesurer d'abord. |
| 19 | `dokumentationen.art` | `dokumentation/repository.js#archivieren` (:1136, `art: spanne.art`) ; toutes les `spanne` viennent de `logic.js#periodeSpanne` (:131, borne `PERIODEN`) | tag, woche, monat, jahr (+ `'?'` de la reprise) | **Oui.** Les arts « fachdaten », « dokumentation », « monat » d'E7 sont des objets du livre / du Postfach, pas l'art de la pièce archivée. CHECK `art in ('tag','woche','monat','jahr','?')` après mesure. |
| 23 | `dokumentregister.typ` | `lib/dokument/leser.js` :343 (`d.art`, Fuhrpark), :365 (`d.typId`, Dokumenttyp de la Verwaltung), :400 (`r.vorlage`), :257 (NULL) | arts Fuhrpark, **identifiants de Dokumenttypen créés par l'Administrator**, identifiants de gabarits | **Non — ouverte par construction** (référence vers un catalogue que la maison étend). Au plus une vérification de référence, pas une liste. |

## Bilan G6-013

- Fermables avec liste (après mesure) : FG-Probleme (écrivain borné ici), Kaskaden, Lohnexporte, Dokumentationen.
- Défaut du miroir à décider : `bestaetigung_kv_rueckmeldungen.status` (lit la mauvaise clé).
- Ouvertes par construction : les 7 d'E7 (Register, Unterkunft-Typ, MIME, Journal, Cloches, Schicht-Typ,
  Migration) + `dokumentregister.typ`. Elles ne se ferment qu'avec une décision produit (un catalogue, un
  écrivain borné) : rien à faire côté code sans elle.

## Mesure lecture seule (à coller dans l'éditeur SQL, staging puis prod)

```sql
begin transaction read only;
select 'fahrgemeinschaft_probleme.typ' as spalte, typ as wert, count(*) from public.fahrgemeinschaft_probleme group by typ
union all select 'kaskaden.art', art, count(*) from public.kaskaden group by art
union all select 'lohn_exporte.art', art, count(*) from public.lohn_exporte group by art
union all select 'dokumentationen.art', art, count(*) from public.dokumentationen group by art
union all select 'bestaetigung_kv_rueckmeldungen.st', daten ->> 'st', count(*) from public.bestaetigung_kv_rueckmeldungen group by daten ->> 'st'
union all select 'bestaetigung_kv_rueckmeldungen.status', status, count(*) from public.bestaetigung_kv_rueckmeldungen group by status
order by 1, 2;
rollback;
```

Attendu : toute valeur hors des listes ci-dessus est une décision (élargir la liste ou retirer la colonne du lot),
jamais une correction SQL des données.
