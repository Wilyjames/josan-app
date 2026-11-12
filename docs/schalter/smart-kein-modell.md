# Schalter `read_from["smart.kein_modell"]` — kein Sprachmodell für Josan (SMART CH13, vorbereitet, NICHT umgelegt)

M2.smart-f1, 12.11.2026. PLAN-SMART-1112, Kapitel CH13. Keine Migration, kein PATCH.
Code: `src/modules/assistent/ki.js` (Wache `keinModell()` vor jeder Pseudonymisierung und jedem Aufruf), Leser `src/modules/smart/schalter.js` → `readFromKarte`.
Bank: `src/modules/assistent/__tests__/kein-modell.test.js` (ohne die Wache 2 rot, mit ihr 4 grün); `ki-umschreiben.test.js` unverändert grün.
Bank 2 (M2.t-urgent, 12.11.): `src/modules/assistent/__tests__/kein-modell-netz-16.test.js` — echter Weg (`supabase.functions.invoke` und `fetch` simuliert, nichts injiziert), alle 16 Profile: EIN = 0 Aufruf, 0 fetch, `kiBereitFuer` falsch; AUS = wie Prod (1 Aufruf, pseudonymisiert); Quelle: `assistent-ki` nur in `ki.js`, jedes `ki=` von AssistentFrage in App.jsx ist `kiUmschreiben` (kein PATCH nötig). Ohne die Wache: 16 rot, mit ihr 35 grün.
Entscheidung: **beim Inhaber** — `docs/smart/CH13-FRONTIERE-DES-DONNEES.md` (V5 §15 Antwort 4 „kein Modell“ gegen den Aufruf `assistent-ki` vom 27.10.).

Abweichung vom Plan: der Plan nannte `smart.ki` mit „AUS = kein Aufruf“. So gesetzt hätte der Schalter den Aufruf schon bei der Auslieferung abgeschaltet, also VOR der Entscheidung. Er heisst deshalb in Richtung des Rückbaus: AUS = heute.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | Wie heute: versteht die lokale Maschine einen Satz nicht, geht er pseudonymisiert an `assistent-ki` (nur Umformulierung). |
| `"ein"` | Kein Modell: `kiBereit()` falsch, `kiUmschreiben` gibt `null` zurück, ohne zu pseudonymisieren oder aufzurufen. Josan antwortet wie vor dem 27.10. (lokale Maschine, dann Handbücher, dann die Absage). |

Kein Recht ändert sich, nichts wird geschrieben. Alle 16 Profile (Assistent, Tiroir, Planung, Heute des MA).

## Zählung vor dem Umlegen (nur lesend, für A)

```sql
select value->>'smart.kein_modell' as schalter from public.app_config where key = 'read_from';
```

## Allumage après le train 35 : « pas d'IA par défaut, la direction peut la rallumer »

M2.smart-f3, 12.11.2026 (ordre de M2, 17:40Z). Ce chapitre remplace les deux blocs
« Umlegen / Zurück » d'origine : même effet, avec trois corrections (voir ⓘ en bas).

Sens, en clair : « smart.kein_modell = ein » = PAS d'IA (état voulu par défaut après le 35).
La direction RALLUME l'IA en retirant la clé (= « Retour »). Le lecteur ne coupe que sur la
valeur exacte `"ein"` (`src/modules/smart/schalter.js`, `smartSchalterAn`) : `"an"`, `true`,
`"ja"` ne coupent rien.

### 0. Condition préalable — sinon la bascule n'a AUCUN effet

La garde `keinModell()` de `src/modules/assistent/ki.js` n'est PAS dans la prod
d'aujourd'hui : absente de `ed7fbec01e` et de `c502a3e5b3` (base du 35) ; présente
dans l'union `m2/smart-union-c502-1112` @69a7ec3c2a (2 occurrences). La bascule se fait
donc seulement quand la prod servie contient cette garde. Contrôle dans le dépôt, sur
le commit de prod servi (`<PROD>`) :

```sh
git show <PROD>:src/modules/assistent/ki.js | grep -c "keinModell()"   # attendu : 2 (0 = ne pas basculer)
```

Bancs verts sur la tête (sans navigateur) : `src/modules/assistent/__tests__/kein-modell.test.js`,
`kein-modell-netz-16.test.js`, `ki-umschreiben.test.js`.

### 1. Sonde (lecture seule, staging d'abord, puis prod)

```sql
-- a) état de l'interrupteur (attendu avant bascule : null)
select value->>'smart.kein_modell' as schalter, jsonb_typeof(value) as form
  from public.app_config where key = 'read_from';

-- b) appels au modèle encore servis : un compte par appel admis par assistent-ki
--    (edge_drossel, bereich 'assistent_ki', aucune colonne de personne lue)
select count(*) as aufrufe_10min, max(am) as letzter_aufruf
  from public.edge_drossel
 where bereich = 'assistent_ki' and am > now() - interval '10 minutes';
```

Limites de la sonde b) (lues dans `supabase/functions/assistent-ki/index.ts` et la migration
`20261111111800`) : une ligne est posée par appel ADMIS (au-delà de 40 appels / 10 min par compte,
rien n'est posé) ; si la base ne répond pas à `edge_drossel_zaehlen`, l'Edge compte en mémoire et rien
n'est posé ; les lignes de plus de 10 min d'un compte ne sont effacées qu'à son appel suivant. La
sonde compte donc « au moins » les appels : 0 après bascule est la preuve attendue, un nombre > 0
est un défaut à remonter.

Si `form` n'est pas `object` (ou la ligne manque), la bascule ci-dessous la remet en objet ;
le dire à M2 avant, car d'autres clés de `read_from` vivent dans cette même ligne.

### 2. Bascule (A, après le GO, staging d'abord)

```sql
select now() as t_bascule;   -- noter T
insert into public.app_config as c (key, value, geaendert_am)
values ('read_from', '{"smart.kein_modell": "ein"}'::jsonb, now())
on conflict (key) do update
   set value = (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end)
               || '{"smart.kein_modell": "ein"}'::jsonb,
       geaendert_am = now();
```

Effet : au plus 5 minutes (les navigateurs relisent `read_from` toutes les 5 min,
`src/data/backendFlag.js`). Aucune donnée écrite ailleurs, aucun droit changé, pas de migration.

Preuve après bascule (lecture seule), 15 minutes après T :

```sql
select value->>'smart.kein_modell' as schalter from public.app_config where key = 'read_from';  -- attendu : ein
select count(*) as aufrufe_nach_t from public.edge_drossel
 where bereich = 'assistent_ki' and am > timestamptz '<T>' + interval '5 minutes';            -- attendu : 0
```

### 3. Retour exact — la direction rallume l'IA (une ligne)

```sql
update public.app_config set value = value - 'smart.kein_modell', geaendert_am = now()
 where key = 'read_from' and jsonb_typeof(value) = 'object';
```

Contrôle : `select value->>'smart.kein_modell' from public.app_config where key = 'read_from';` → `null`.
Au plus 5 minutes plus tard, l'app se comporte comme aujourd'hui (appel pseudonymisé à `assistent-ki`).
Les autres clés de `read_from` ne bougent pas.

### Qui bascule

Décision : propriétaire / direction (`docs/smart/CH13-FRONTIERE-DES-DONNEES.md`). Exécution : A, en SQL,
sur GO. **Il n'existe pas aujourd'hui d'interrupteur dans l'app pour la direction** : la Diagnose
(`DiagnoseView.jsx` → Edge `konfig`, action `setzen`) n'accepte que ses domaines et les valeurs
`kv|tables` (`supabase/functions/konfig/index.ts`), donc pas `smart.kein_modell = ein`. Un bouton
pour la direction demanderait un PATCH séparé (Edge `konfig` + écran), hors de cette fiche.

ⓘ Corrections par rapport aux blocs d'origine (gardés ci-dessous pour mémoire) :
1. `value || …` sur une valeur qui n'est pas un objet (null JSON, tableau) donne un résultat faux ;
   la bascule suit maintenant `konfig_read_from_setzen` (case jsonb_typeof = 'object').
2. `geaendert_am` est posé, comme le fait l'Edge `konfig`.
3. La condition préalable (garde absente de la prod jusqu'au 35) et la sonde `edge_drossel` manquaient.

## Blocs d'origine (M2.smart-f1, pour mémoire — utiliser le chapitre ci-dessus)

### Umlegen (nur nach Entscheidung des Inhabers)

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"smart.kein_modell": "ein"}'::jsonb where key = 'read_from';
```

### Zurück (ROLLBACK in einer Zeile)

```sql
update public.app_config set value = value - 'smart.kein_modell' where key = 'read_from';
```

## Entscheid des Inhabers (Q8, 12.11.2026 ~16:30Z, über M2)

**Option C:** kein Sprachmodell als Standard; die Direktion kann es später wieder einschalten.
- Die Lieferung bleibt AUS (Zeichen für Zeichen wie heute); am Code ändert sich nichts.
- **Kein Modell als Standard** = A legt den Schalter nach dem Zug auf `"ein"` (Abschnitt „Umlegen“ oben, eine Zeile). Vorher die Zählung lesen.
- **Die Direktion schaltet das Modell wieder ein** = A nimmt den Schlüssel heraus (Abschnitt „Zurück“, eine Zeile). In der App gibt es dafür heute keinen Knopf; die Direktion fragt A.
- Die Bänke `kein-modell.test.js` und `kein-modell-netz-16.test.js` decken beide Stellungen ab, für alle 16 Profile.
