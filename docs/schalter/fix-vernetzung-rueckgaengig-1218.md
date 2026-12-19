# fix:vernetzung_rueckgaengig_1218

**Clé** : `read_from["fix:vernetzung_rueckgaengig_1218"] = "an"` (AUS par défaut). Reprise 19.12.2026, fenêtre RACCORD,
lot ZWEI-TABS C1 §2 (défaut prouvé par le compte 2, F48 : `docs/plan-1217/audit/ZWEI-TABS-C1.md`). Clé lue côté client
seulement (`src/lib/zweiTabs1218/schalter.js`).

**Profil** : Büro-Profile in „Ausführung der Entscheidungen“ (V2): ein zweites gleichzeitiges „Ja, zurücknehmen“ wird abgelehnt; Mitarbeiter-Konten rufen nichts auf. Rechte unverändert.

**Empfehlung: an** — après la pose de la migration 20261218581000 (sans elle, rien à réserver) : clé AUS, deux onglets « Ja, zurücknehmen » écrivent le retour métier deux fois (défaut prouvé F48) ; AN le refuse avant toute écriture, sans droit élargi.

**Le défaut** : Ausführung der Entscheidungen (V2). Deux onglets « Ja, zurücknehmen » presque ensemble sur le même ordre
exécuté : `rueckgaengigMachen` (`src/lib/vernetzung/ausfuehren.js`) exécutait le geste de retour AVANT
`zwilling_auftrag_rueckgaengig` (seul verrouillé) — le retour métier s'écrivait deux fois ; B lisait « Nicht ausgeführt »
alors que son retour avait écrit.

**AUS** (absente, ≠ « an », carte illisible) : l'app d'hier, à l'octet (aucun ordre ne prend le statut neuf).

**AN** : réserver d'abord, défaire ensuite (migration `20261218581000_vernetzung_rueckgaengig_reservieren.sql`) :
- `zwilling_auftrag_rueckgaengig_reservieren(p_id)` : `ausgefuehrt → rueckgaengig_laeuft` (verrouillé `for update`) ;
  le second onglet est refusé AVANT toute écriture métier et lit « Inzwischen geändert — bitte neu laden. » ;
- le geste de retour s'exécute ;
- `zwilling_auftrag_rueckgaengig_abschliessen(p_id, p_ok)` : `→ rueckgaengig` ; si le geste a échoué, `→ ausgefuehrt`
  (l'ordre redevient défaisable).
- Aucun droit élargi (mêmes gardes que les autres portes des ordres).

**Bancs** : `src/__tests__/zwei-tabs-c1/ausfuehrung-zwei-tabs.test.js` (② en `it` clé AN ; `ZWEI_TABS_AUS=1` : clé AUS,
② en `it.fails`), UTC et Europe/Berlin ; `src/__tests__/zwei-tabs-c1/raccord-c1-aus-1218.test.js` (AUS = hier).

**Paie** : aucune.

**Retour** : clé AUS ; inverse `supabase/rollback/20261218581000_vernetzung_rueckgaengig_reservieren_inverse.sql` (un
ordre resté « rueckgaengig_laeuft » redevient « ausgefuehrt »).

**A44 (19.12, scan 403 du compte 2 258c99bea4)** : sous la clé AN, un compte connu sans profil de bureau (session Mitarbeiter, profils hors de `public.zwilling_buero_profile()`) n'appelle ni `zwilling_auftrag_rueckgaengig_reservieren` ni `_abschliessen` (même règle que `zwilling_regler_garde`, comme le frère `zwilling_auftrag_rueckgaengig`) ; un 42501 du serveur donne le même résultat. Écran : « Nur für das Büro — mit diesem Konto ist Rückgängig nicht möglich. » (`src/lib/zweiTabs1218/rueckRecht.js`). Banc : `src/__tests__/zwei-tabs-c1/rueck-recht-a44.test.js`.
