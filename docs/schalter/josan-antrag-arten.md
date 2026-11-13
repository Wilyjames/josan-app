# Interrupteur `josan.antrag_arten` — l'Assistant prépare aussi la Krankmeldung et la demande de Material

État 12.11.2026 · M2.smart-f4 · G3 (RAPPORT smart-f2 m2/josan-suite-1112 §G3, GO M2 14:36Z).
**Défaut : AUS** (clé absente). Seul l'agent de déploiement bascule.

## Clé
`app_config.read_from["josan.antrag_arten"]` (lue par `readFromKarte`, `antragArtenAn` dans `src/modules/assistent/handeln.js`).

- **AUS** (absente ou ≠ `ein`) : l'Assistant lit les phrases comme hier (aucun ajout de grammaire demandé) ; le brouillon Urlaub et la porte `antragVorbereiten` sont rendus au bit près comme avant.
- **EIN** (`'ein'`) :
  - « Ich bin krank », « Ich melde mich krank » → ordre `krank-melden` : le formulaire **Krankmeldung** s'ouvre (niveau « zeigen ») ;
  - « Ich brauche Handschuhe / eine Warnweste … » → ordre `material-anfragen` : le formulaire **Sonstiger Antrag** s'ouvre ;
  - avec `josan.handeln` EIN aussi : un brouillon « wartet auf Ja » (Krankmeldung, ou Material avec ce qui est demandé) ; le oui ouvre le formulaire NOMMÉ ; la personne remplit et envoie elle-même. Lecture seule : refus. Un nom de formulaire inconnu : refus.

## Droits
**Aucun droit ajouté, aucun retiré.** Le Mitarbeiter dépose déjà lui-même la Krankmeldung et le Sonstiger Antrag (écran Anträge) ; le serveur reçoit ses propres lignes de `state:antraege` comme aujourd'hui. `MATERIAL_SCHREIBT` (Material du plan) n'est pas concerné. Le Sonstiger Antrag est décidé par `sonder.antrag_sonstige` (GF, TL, Admin), comme aujourd'hui.

## Compter (LECTURE SEULE)
```sql
begin read only;
select value ->> 'josan.antrag_arten' as schalter, value ->> 'josan.handeln' as handeln from public.app_config where key = 'read_from';
rollback;
```
(Les brouillons vivent au livre des ordres de l'appareil ; rien n'est écrit au serveur avant que la personne envoie le formulaire.)

## Allumer / éteindre (agent de déploiement)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.antrag_arten":"ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'josan.antrag_arten' where key = 'read_from';
```

## Bancs
- `src/modules/assistent/__tests__/handeln-antrag-arten.test.js` (module).
- `docs/patches/josan-g3/banc-lib.test.js.txt` (PATCH lib, A.chef-lib).
- `src/modules/assistent/__tests__/ja5-hoest-tueren.test.js` : 2 assertions REMPLACÉES par PATCH-App.diff (A.chef-uniques).
