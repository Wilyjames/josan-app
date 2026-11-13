# Interrupteur · `material.ma_bewegungen_eng` — le salarié ne se décharge plus seul (AUDIT-MAT C1)

M2.chef-serveur-2, 11.11.2026. Migration `supabase/migrations/20261111429300_m2_material_ma_bewegungen_eng.sql`. **Standard AUS.**

## Clé
`app_config.read_from["material.ma_bewegungen_eng"]` — `"ein"` = EIN ; absente ou toute autre valeur = AUS.
Lue à chaque écriture (règle MA de `state:material`, forme `schalter` de `app_state_ma_pruefen`). Pas de cache.

## AUS (défaut) = aujourd'hui, mot pour mot
La partie `bewegungen` de la règle MA de `state:material` juge avec la règle mesurée (20261108100100) :
`{form: liste, kein_weg, eigen: [id:empfaengerId||ohne:empfaengerId||name:wer, id:empfaengerId||name:empfaenger||name:wer]}`.
La faute de l'audit reste ouverte : un MA ajoute une `rueckgabe` à son nom, ou met sa sortie à 0, par `app_state_eigen_schreiben`.

## EIN
Pour une session Mitarbeiter (trg_15 ; les profils Dispo ne sont pas jugés ici) :
- `bewegungen` : **nur_neu, kein_weg** — aucune ligne existante ne change ni ne disparaît ;
- une ligne **neuve** seulement si : `typ = ausgabe` ; à lui (`empfaengerId` sinon `empfaenger`) ; `menge` nombre, 0 < menge ≤ 100000,
  ≤ `bestand` de l'article (inventaire du serveur), entière pour une unité à la pièce (stk/stück/stueck/st, paar, satz, set — `logic.js` normEinheit/mengeGanzFehler) ;
  sans `quelle`, `stornoVon`, `annahmeVon`, `transferId`, `storniert`, `fehlgeschlagen`, `annahme`, `empfangBestaetigt`, `geplantFuer`.
- **Porte étroite** : une écriture faite par `material_uebergabe_beantworten` (428700) porte la marque `josan.material_tuer = txid_current()`
  (greffe 429300 ④) et garde, pour CETTE écriture, la règle AUS (la porte a ses propres bornes).

## Prérequis d'EIN (sinon un geste légitime tombe)
1. `20261111428700_m2_material_uebergabe_beantworten.sql` (branche `m2/zero-p004-02-1111`) en prod **et greffée** :
   `select position('20261111429300 C1' in pg_get_functiondef('public.material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)'::regprocedure)) > 0;`
   Si 428700 a été jouée après 429300 : rejouer 429300 (rejouable).
2. `read_from["material:uebergabe_tuer"] = "an"` et le client qui appelle la porte (fiche `material-uebergabe-tuer.md`).
   Sans cela, la réponse d'un MA à une Übergabe (blob entier) est **refusée** à EIN.

## Bancs
- `src/__tests__/audit-1111/material-ma-entlastet-sich-selbst-pglite.test.js` : ① AUS (la faute, documentée), ② EIN (refus + 10 variantes),
  ③ témoins du vrai client (Mitnahme `bewegungBuchen`, Rückgabe `rueckgabeEinreichen`, Lager), ④ Übergabe (porte greffée : passe ; non greffée : 42501 ; blob : ne passe plus), ⑤ rejouable/ROLLBACK.

## Qui perd / gagne quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)
- **Perd (EIN)** : tout compte Mitarbeiter (rôle sans permission, Sakra compris) — écrire dans `bewegungen` autre chose qu'une Mitnahme bornée :
  plus de `rueckgabe` ni de modification/retrait de ses lignes par la porte large ; la réponse à une Übergabe seulement par la porte 428700.
- **Inchangé** : les 15 profils Dispo (administrator, geschaeftsfuehrung, materialwirtschaft, einsatzleiter, fuhrpark… — `schreiben.material`) :
  trg_15 ne les juge pas. La Rückgabe du MA (`material_rueckgabe_einreichen`, partie `rueckgaben`) : inchangée.

## Basculer (A seul, staging d'abord)
```sql
update public.app_config set value = value || '{"material.ma_bewegungen_eng":"ein"}'::jsonb where key = 'read_from';
```
Contrôle : un MA fait une Mitnahme (passe), répond à une Übergabe (passe par la porte), rend par la Rückgabe (en Prüfung).

## Retour arrière
```sql
update public.app_config set value = value - 'material.ma_bewegungen_eng' where key = 'read_from';
```
Effet immédiat. Retrait de la règle (rarement utile) : voir l'en-tête de la migration (ROLLBACK).
