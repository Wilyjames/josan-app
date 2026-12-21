# concept:v2_sicht_audit_1220 — V2 · Lesejournal: wer eine Akte gelesen hat (nur Profilkennung) (n°105, lot 17, compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_sicht_audit_1220"] = "an"` — livrée **AUS**. Lue par le client (`src/modules/v2/anschluss/sichtAudit1220.js`,
`sichtAuditAn` : « an » strict) ET par le serveur (RPC `v2_sicht_audit_schreiben`, migration écrite) : clé « aus » = plus rien n'est écrit.

**Retour** : concept §16.5 « vérifier l'habilitation au chargement, à la relecture du dossier et à l'exécution » ; `propagation/sichtbarkeit.js`
avait `auditEintrag` (qui, quoi, quand, quel geste — aucun nom, aucun contenu) sans aucun appelant ni stockage.

**Ce que fait la clé** : quand la fiche du dossier (`concept:v2_dossier_akte_1220`) est lue, UNE ligne de journal part au serveur :
l'empreinte de ce qui a été lu (fnv64, 16 caractères), le geste (`dossier_gelesen`, `verdikt_gelesen`, `export`, `assistent`) et le canal.
Le serveur pose lui-même l'**identifiant de profil** (`auth.uid()`) et l'heure. Le client n'envoie ni nom, ni profil, ni contenu.
`sichtbarkeit.js` gagne `sichtAuditZeile` (passe par `auditEintrag`) et `fuerKanalMitAudit` (= `fuerKanal` + une ligne si le lecteur voit
le verdict ; un verdict invisible — paie, absence, accès retiré — n'est pas noté). **Aucun changement visible** : la marque ne rend aucun nœud.
Lecture du journal : RPC `v2_sicht_audit_lesen` (droit sonder.vollzugriff), sans écran dans ce lot.
Performance : rien au démarrage de l'app, rien dans le relais appStand ; une ligne au montage de la fiche ; envoi regroupé (2 s, 50 lignes).

**Profil** : toute personne qui lit une fiche de dossier est notée (identifiant seulement) ; lecture du journal : Geschäftsführung, Administrator.

**Empfehlung: aus** tant que la migration n'est pas posée (BESOIN COORD2) ; ensuite **an** (sans effet visible).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun nom, aucun montant, aucun motif d'absence, aucun contenu dans le journal ; la paie
n'est ni lue ni importée.

## À allumer avec
`concept:v2_dossier_akte_1220` (la fiche lue) ; côté serveur : la migration posée et la même clé dans `app_config.read_from`.

## Migration (écrite, jamais posée par le lot) — BESOIN COORD2
`docs/plan-1217/compte3/besoins/concept-v2-sicht-audit-1220.sql` et `…_inverse.sql` : table `public.v2_sicht_audit` (profil_id, was, geste,
kanal, am ; RLS, aucun droit de table client), RPC `v2_sicht_audit_schreiben(jsonb)` et `v2_sicht_audit_lesen(int)`, purge 2 mois
`v2_sicht_audit_purgen(boolean, int)` et sa tâche planifiée (l'inverse retire la tâche avant la fonction et la table).
Sans elle : le premier envoi reçoit 42883 / PGRST202 ; le journal se tait pour la session ; la lecture n'est jamais bloquée.

## Vérification après pose (requête exacte, lecture seule, en rôle postgres)
```sql
select jsonb_build_object(
  'tabelle',  to_regclass('public.v2_sicht_audit') is not null,
  'rls',      (select relrowsecurity from pg_class where oid = to_regclass('public.v2_sicht_audit')),
  'rechte',   (select coalesce(jsonb_agg(grantee || ':' || privilege_type order by grantee, privilege_type), '[]'::jsonb) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'v2_sicht_audit' and grantee in ('anon', 'authenticated')),
  'rpc',      (select jsonb_agg(p.proname order by p.proname) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'v2_sicht_audit%'),
  'cron',     (select jsonb_agg(j.schedule) from cron.job j where j.jobname = 'v2-sicht-audit-purge'),
  'zu_purgen', public.v2_sicht_audit_purgen(false) -> 'zeilen'
) b;
```
Attendu : `tabelle` true, `rls` true, `rechte` [], `rpc` ["v2_sicht_audit_lesen", "v2_sicht_audit_purgen", "v2_sicht_audit_schreiben"],
`cron` ["41 3 * * *"], `zu_purgen` 0 (au plus tard après le premier passage de nuit). `purgen(false)` compte sans rien effacer.

## Standardwerte
`DOPPELT_MIN` = 60 min (la même lecture par le même geste n'est notée qu'une fois par heure : lisibilité du journal, pas un seuil métier) ;
`MAX_JE_SENDUNG` = 50 (= borne du serveur) ; `SENDE_VERZUG_MS` = 2 000 ms (regroupement).
Conservation du journal : **2 mois** (décision du Chef, 20.12.2026 22:37Z). Purge `v2_sicht_audit_purgen()` (migration écrite, ④) :
efface chaque nuit (tâche « v2-sicht-audit-purge », 03:41 UTC) les lignes de plus de 2 mois, par paquets de 5 000 ; indépendante de la
clé (clé « aus » : le reste du journal part quand même à 2 mois) ; trace au Verlauf avec des nombres seulement. Mécanisme repris de
`supabase/migrations/20261216100100_notifications_muster_index_purge.sql`. La lecture (`v2_sicht_audit_lesen`, 1 à 90 jours) ne rend
donc jamais plus de 2 mois.

## Rückweg
Clé « aus » : `sichtAuditDazu()` rend null — aucun hook, aucune file, aucun minuteur, aucun envoi ; fiche du dossier identique **à l'octet**.
Serveur : clé « aus » → 55000, plus rien d'écrit. En base : l'inverse ci-dessus. Retrait complet : `anschluss/sichtAudit1220.js`,
`anschluss/SichtAuditMarke1220.jsx`, l'import et l'appel dans `SignalMarken.jsx`, l'ajout en fin de `propagation/sichtbarkeit.js`, la ligne de `pilot/plan.js`.

## Fichiers
`src/modules/v2/propagation/sichtbarkeit.js` (ajout), `src/modules/v2/anschluss/{sichtAudit1220.js,SichtAuditMarke1220.jsx,SignalMarken.jsx}`,
`src/modules/v2/pilot/plan.js` (1 ligne), cette fiche, la migration écrite.

## Bancs
`src/modules/v2/propagation/__tests__/sicht-audit-1220.test.js` (UTC + Europe/Berlin) ; `src/modules/v2/propagation/__tests__/sicht-audit-1220-pglite.test.js`
(PGlite, NON PROUVÉ sous la garde n°46 : à jouer par COORD2 en mode autorisé).
