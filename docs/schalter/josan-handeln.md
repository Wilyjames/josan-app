# Interrupteur `josan.handeln` — Josan agit, toujours avec oui

État 12.11.2026 · M2.smart-f2 · PLAN-SMART-1112 §5.c JA5. Aucune migration.
**Défaut : AUS** (clé absente). Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["josan.handeln"]`

- **AUS** (absente, ou toute autre valeur que `ein`) : un ordre reconnu par l'assistant s'affiche exactement comme aujourd'hui (même objet `befehl`, banc) ; aucun appel de plus.
- **EIN** (`'ein'`), pour trois gestes :
  - **Schicht** (`plan-schreiben`, Einsatzleitung, PM, TL, Verwaltung, LN-Management : ceux qui ont déjà la porte du plan) : un brouillon (personne, Baustelle, jour, fonction) ; le contrôle **ArbZG** — jugé par la porte d'aperçu de l'hôte `arbzgVorschau` quand `josan.arbzg_tor` (JA4) est EIN, sinon dit « hier nicht geprüft (die ArbZG-Tür ist aus) » ; le **Zwilling** dit « nicht simuliert » (la simulation, CH9, n'existe pas encore : rien n'est inventé) ;
  - **Relance** (`erinnern`, `verfuegbarkeit-fragen`) : brouillon (à qui, quoi) et contrôle du destinataire (introuvable = bloqué) ;
  - **Antrag** du Mitarbeiter (`urlaub-beantragen`) : un brouillon à oui **seulement si l'hôte offre la porte `antragVorbereiten`** ; le oui OUVRE le formulaire Urlaub, la personne choisit le jour et envoie elle-même ; en lecture seule (vue « als MA »), refus ; sans la porte, le formulaire s'ouvre comme avant.
  - Un contrôle qui refuse **bloque le oui** (pas de bouton « Ja », l'assistant ne lance rien). Le brouillon entre au livre des ordres comme « Entwurf: … » ouvert (« wartet auf Ja », visible dans la Lage) ; le oui le solde, le non l'écarte avec « Nein gesagt. ».
  - L'écriture et le retour arrière restent ceux d'aujourd'hui (`auftragAusfuehren`, `rueckgaengigAusfuehren`, portes `planSchreiben` / `planZuruecknehmen` / `sende`) : 0 écriture sans oui.

## Les portes de l'hôte — v2 sur T37 (PATCH App.jsx, A.chef-uniques)

**v2 (12.11, demande A.chef-uniques …vx5c)** : `arbzgTor` (refusé par A.chef-lib, doublon de T37) n'est plus appelé. **Un seul juge : T37** (`src/lib/arbzgSchreiben.js`), qui refuse au DÉPÔT toute écriture de semaine illégale, celle de l'assistant comprise. JA5 n'ajoute **aucune seconde porte** : `planSchreiben` reste la porte d'origine.

- `src/modules/assistent/handelnTueren.js` → `mitArbzgTor(tueren, ctx)` sur les deux hôtes du bureau : ajoute `arbzgVorschau(args)`, l'aperçu de la cellule que `planSchreiben` écrirait (même `planSchichtVorbereiten`), jugée par `arbzgZelle` (JA4 v2) = `arbzgSchreibPruefung` de T37, **texte de T37 mot pour mot**. Le brouillon refusé est bloqué avant le oui. **Clés : `josan.arbzg_tor` = « ein » ET `planung:arbzg_streng` = « an » ; sinon `tueren` est le même objet, au bit près comme avant.**
- L'exception de T37 (`sonder.arbzg_ausnahme`) : l'assistant ne sait pas la poser ; pour qui a le droit, l'aperçu refuse quand même et dit « Eine Ausnahme setzt du im Wochenplan. ».
- `antragTuer(ctx)` sur l'assistant du Mitarbeiter : `antragVorbereiten(args)` ouvre le formulaire Urlaub (`setModal("urlaub")`), refuse en lecture seule. **`josan.handeln` AUS : aucune porte de plus.**
- PATCH : `docs/patches/josan-ja5/A.chef-uniques-App-smart35.patch` (base : le wagon a/chef-uniques-smart35-1112 @babfec6b5d, avec ou sans le patch App de JA4 v2) et `A.chef-uniques-App.patch` (base : prod @41e9dfc9f7). 6 remplacements, nombre de lignes inchangé. Il n'emploie aucun nom importé par JA4 : seulement l'import de `handelnTueren.js`.
- Code requis dans le wagon : T37 (a/t37b-1112) et JA4 v2 (`arbzgZelle.js`, `josanSchalter.js`) — la branche m2/josan-ja5-1112 les fusionne.
- Banc : `src/modules/assistent/__tests__/ja5-hoest-tueren.test.js`, livré en patch (`banc-ja5-hoest-tueren.patch`, à appliquer AVEC le patch App) — rouge 10/16 sur l'ancien handelnTueren, 3/16 sans le patch App ; vert 16/16.

## Compter avant d'allumer (LECTURE SEULE)

Aucune donnée serveur neuve, rien à compter côté base : on lit seulement l'état de l'interrupteur.

```sql
begin read only;
select value ->> 'josan.handeln' as schalter from public.app_config where key = 'read_from';
rollback;
```

## Allumer / éteindre

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.handeln":"ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (une ligne) : AUS
update public.app_config set value = value - 'josan.handeln' where key = 'read_from';
```

## Banc

`src/modules/assistent/__tests__/handeln-mit-ja.test.js` — vrai catalogue, vrai livre des ordres, portes qui comptent : AUS = objet identique, 0 appel ; chaque porte rend un brouillon « wartet auf Ja » ; 0 écriture sans oui ; 1 écriture et 1 retour avec oui ; ArbZG / destinataire / date refusés = bloqué, pas de « Ja » ; « wartet auf Ja » au livre des ordres, soldé ou écarté.
