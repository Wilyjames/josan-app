# v2audit:g7_vorpruefung_1218 — V2 · Quellen direkt vor der Ausführung einer Entscheidung neu prüfen (lot G7, concept 14.3, 16.4, 16.8)

**Clé** : `read_from["v2audit:g7_vorpruefung_1218"] = "an"` — AUS par défaut (absente), AVEC `concept:v2_dossier_1218`.
**Empfehlung: an** (après R6 : sans elle, un dossier peut être exécuté sur des sources qui ont changé depuis le diagnostic).
Lue au serveur par `public.v2_dossier_vorpruefung_an()` (migration `supabase/migrations/20261218540200_v2_dossier_vorpruefung.sql`)
et au client par `src/modules/v2/dossier/speicher.js` (`vorpruefungAn`, `vorpruefen`, `entscheiden`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — wer ein Entscheidungsdossier entscheidet. Ein
Mitarbeiter-Konto sieht und schreibt nichts (42501).

**Rückweg** : clé absente ou ≠ "an" → `zwilling_entscheidung_vorpruefen` rend 55000 avant toute lecture ; `entscheiden` (client
et serveur) fait exactement ce qu'il faisait (banc : même sortie à l'octet). Inverse :
`supabase/rollback/20261218540200_v2_dossier_vorpruefung_inverse.sql` (corps de 20261218490000 rendu à
`zwilling_entscheidung_entscheiden`, fonctions retirées, la table reste : nie löschen).

## Ce que fait la clé
- Juste avant d'exécuter, l'appelant relit les sources du diagnostic (`relesen(dossier)` → `{ quelle: version }`). Le serveur
  compare aux versions stockées à l'enregistrement (`diagnose.versionen`, R6) et note la relecture (table
  `zwilling_entscheidung_vorpruefungen`, classe betrieb, ajoutée, jamais réécrite ; qui et quand posés par le serveur).
- Version changée, source non lue, ou diagnostic sans aucune version → **« neu_pruefen »** : neue Freigabe nötig, **aucun ordre**
  de la Vernetzung n'est posé (la main `stufeHandeln` n'est pas appelée).
- Le serveur refuse aussi `zwilling_entscheidung_entscheiden` (22023 « Neu prüfen ») sans relecture **valide** de moins de 15 minutes
  (la dernière relecture compte).
- Phrase : « Seit der Diagnose geändert: … ; nicht gelesen: … . Neue Freigabe nötig. »

## Valeurs par défaut posées
Fenêtre de validité d'une relecture : **15 Minuten**. Diagnostic sans version : **refusé** (rien ne prouve la fraîcheur). Lecture
de 20 000 octets au plus.

## Ce que la clé ne fait PAS
- Ne relit rien elle-même : la relecture vient de l'appelant (les sources de la V2). Aucune lecture de la paie : une clé de paie,
  de motif d'absence ou de lieu de vie dans la relecture est refusée. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
- Ne touche pas à l'exécution elle-même (Ja, délai, Rückgängig : la Vernetzung, inchangée) ni aux moteurs aktiviert (zeit, dossier).

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/dossier/__tests__/g7-vorpruefung-pglite.test.js` (3) : 55000 et même décision clé AUS ; refus sans relecture,
  écart, source non lue, sans version, relecture vieille de 20 min, dernière relecture changée ; clés tabou ; droits (MA, anon,
  table) ; classe ; inverse (corps de 490000 rendu, table gardée).
- `src/modules/v2/dossier/__tests__/g7-vorpruefung.test.js` (3) : clé AUS = même sortie à l'octet, ni relecture ni appel ; clé AN :
  aucun ordre sur écart ; relecture valide → ordre puis choix ; phrase.
