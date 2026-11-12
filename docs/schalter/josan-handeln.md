# Interrupteur `josan.handeln` — Josan agit, toujours avec oui

État 12.11.2026 · M2.smart-f2 · PLAN-SMART-1112 §5.c JA5. Aucune migration.
**Défaut : AUS** (clé absente). Seul l'agent de déploiement bascule : Staging d'abord, puis Prod.

## Clé

`app_config.read_from["josan.handeln"]`

- **AUS** (absente, ou toute autre valeur que `ein`) : un ordre reconnu par l'assistant s'affiche exactement comme aujourd'hui (même objet `befehl`, banc) ; aucun appel de plus.
- **EIN** (`'ein'`), pour trois gestes :
  - **Schicht** (`plan-schreiben`, Einsatzleitung, PM, TL, Verwaltung, LN-Management : ceux qui ont déjà la porte du plan) : un brouillon (personne, Baustelle, jour, fonction) ; le contrôle **ArbZG** — jugé par la porte d'aperçu de l'hôte `arbzgVorschau` si elle existe, sinon dit « wird beim Schreiben von der Tür des Plans geprüft » (la porte du plan, JA4, `josan.arbzg_tor`) ; le **Zwilling** dit « nicht simuliert » (la simulation, CH9, n'existe pas encore : rien n'est inventé) ;
  - **Relance** (`erinnern`, `verfuegbarkeit-fragen`) : brouillon (à qui, quoi) et contrôle du destinataire (introuvable = bloqué) ;
  - **Antrag** du Mitarbeiter (`urlaub-beantragen`) : un brouillon d'Antrag à oui **seulement si l'hôte offre la porte `antragVorbereiten`** ; sans elle, le formulaire s'ouvre comme avant.
  - Un contrôle qui refuse **bloque le oui** (pas de bouton « Ja », l'assistant ne lance rien). Le brouillon entre au livre des ordres comme « Entwurf: … » ouvert (« wartet auf Ja », visible dans la Lage) ; le oui le solde, le non l'écarte avec « Nein gesagt. ».
  - L'écriture et le retour arrière restent ceux d'aujourd'hui (`auftragAusfuehren`, `rueckgaengigAusfuehren`, portes `planSchreiben` / `planZuruecknehmen` / `sende`) : 0 écriture sans oui.

## Ce qui reste à l'hôte (PATCH App.jsx, A.chef-uniques — non fourni dans ce lot)

- `arbzgVorschau(args)` sur les portes de l'assistant du bureau : rendra le jugement ArbZG de la semaine projetée (le calcul est dans le patch lib JA4 de M2.josan-f5, `arbzgTor`) ;
- `antragVorbereiten(args)` sur l'assistant du Mitarbeiter (`App.jsx:19984`) : le dépôt de l'Antrag par la porte existante des Anträge.
Sans ces deux portes, EIN reste sûr : le contrôle ArbZG est dit « beim Schreiben », l'Antrag ouvre le formulaire.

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
