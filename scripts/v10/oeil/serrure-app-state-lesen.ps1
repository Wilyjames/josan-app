# ======================================================================
#  V10 - LA SERRURE DE app_state, LUE A LA SOURCE. LECTURE SEULE.
#
#  CE QUI L'A FAIT NAITRE (28.08.2026) : trois comptes de role
#  (verwaltung, einsatzleiter, lohn) ont lu state:lohn en production
#  alors que la migration du 13.08 devait le leur refuser, et que
#  authorize('lohn.select') repondait false aux trois. Deux faits qui ne
#  peuvent pas coexister si la policy du 13.08 est en vigueur : ce
#  script LIT donc la policy telle qu'elle est dans la base, au lieu de
#  la deduire du fichier de migration.
#
#  CE QUI A CHANGE DEPUIS (02.09.2026) - un en-tete qui raconte un etat
#  disparu se met a jour, il ne s'efface pas. La serrure n'a plus TROIS
#  fonctions mais CINQ, et la lecture n'en est plus le seul juge :
#    . 20260902140000_n403_personalakte -> app_state_ist_personal, et
#      app_state_lesbar apprend 'personal.select' ;
#    . 20260902180000_n403_suite_schreibrecht -> app_state_schreibbar,
#      PREDICAT D'ECRITURE distinct ('verwaltung.write'). Jusque-la
#      l'ecriture etait jugee par le predicat de LECTURE : c'est le trou
#      de K-0166, ou un role kraftstoff ECRIVAIT state:verwaltung par
#      REST (POST -> 201) sans avoir l'ecran ;
#    . 20260902190000_q23_lohn_lesen_einsatzleitung -> l'Einsatzleitung
#      gagne 'lohn.select' (elle LIT le suivi), et la paie gagne
#      'lohn.write', reservee aux trois roles qui l'ecrivaient hier.
#  Garde des migrations : 53 fichiers sous supabase/migrations (03.09).
#  Une migration nommee s'applique par
#  scripts/v10/balayage/migration-anwenden.mjs - jamais par ce script.
#
#  Il n'ecrit rien, jamais : que des SELECT sur les catalogues. Et
#  depuis le 03.09, une section qui tombe se NOMME sans aveugler les
#  suivantes (voir la fonction Sql).
#  Usage : powershell -File scripts/v10/oeil/serrure-app-state-lesen.ps1
# ======================================================================
param([string]$Repo = "C:\Users\wilfr\josan-app")

# 03.09.2026 - sol non rendu : le script posait ErrorActionPreference et
# ne le reprenait jamais. Il se rend maintenant dans le finally du bas,
# TOUJOURS, meme si une section leve.
$eapAvant = $ErrorActionPreference
$ErrorActionPreference = "Stop"
$script:sectionsTombees = @()

try {

$srcCred = @"
using System;
using System.Runtime.InteropServices;
public class JosanCredLire {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
  public struct CREDENTIAL {
    public uint Flags; public uint Type; public IntPtr TargetName; public IntPtr Comment;
    public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
    public uint CredentialBlobSize; public IntPtr CredentialBlob; public uint Persist;
    public uint AttributeCount; public IntPtr Attributes; public IntPtr TargetAlias; public IntPtr UserName;
  }
  [DllImport("advapi32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
  static extern bool CredRead(string target, uint type, uint flags, out IntPtr credential);
  [DllImport("advapi32.dll")] static extern void CredFree(IntPtr cred);
  public static byte[] GetBytes(string target) {
    IntPtr p;
    if (!CredRead(target, 1, 0, out p)) return null;
    try {
      CREDENTIAL c = (CREDENTIAL)Marshal.PtrToStructure(p, typeof(CREDENTIAL));
      if (c.CredentialBlobSize == 0) return null;
      byte[] b = new byte[c.CredentialBlobSize];
      Marshal.Copy(c.CredentialBlob, b, 0, (int)c.CredentialBlobSize);
      return b;
    } finally { CredFree(p); }
  }
}
"@

# 03.09.2026 - catch silencieux : `catch { }` avalait AUSSI une vraie erreur
# de compilation, et le script mourait dix lignes plus bas sur un « type
# introuvable » qui ne nommait rien. Seul le re-Add-Type d'un type deja
# charge dans la session est pardonne ; tout le reste se dit et sort.
if (-not ("JosanCredLire" -as [type])) {
  try { Add-Type -TypeDefinition $srcCred -Language CSharp -ErrorAction Stop }
  catch {
    if ($_.Exception.Message -notmatch 'already exists') {
      Write-Output ("TYPE_CRED_ILLISIBLE : " + $_.Exception.Message)
      $ErrorActionPreference = $eapAvant
      exit 3
    }
  }
}

$octets = [JosanCredLire]::GetBytes("Supabase CLI:supabase")
if (-not $octets) { Write-Output "JETON_ABSENT"; $ErrorActionPreference = $eapAvant; exit 2 }
$jeton = [System.Text.Encoding]::UTF8.GetString($octets).Trim([char]0).Trim()
if ($jeton -notmatch '^sbp_') { Write-Output "JETON_INVALIDE"; $ErrorActionPreference = $eapAvant; exit 2 }
$entetes = @{ Authorization = "Bearer $jeton"; "Content-Type" = "application/json" }

# 03.09.2026 - un .env absent partait en exception brute (ErrorActionPreference
# = Stop) au lieu de nommer ce qui manque. Il se nomme, et il dit ou.
$cheminEnv = Join-Path $Repo ".env"
if (-not (Test-Path $cheminEnv)) {
  Write-Output ("ENV_ABSENT : " + $cheminEnv)
  $ErrorActionPreference = $eapAvant
  exit 9
}

$refCible = $null
foreach ($l in (Get-Content $cheminEnv)) {
  if ($l -match 'VITE_SUPABASE_URL\s*=\s*"?https://([a-z0-9]+)\.supabase\.co') { $refCible = $Matches[1]; break }
}
if (-not $refCible) { Write-Output "CIBLE_INDETERMINABLE"; $ErrorActionPreference = $eapAvant; exit 9 }
$uriSql = "https://api.supabase.com/v1/projects/$refCible/database/query"

# 03.09.2026 - instrument aveugle : la premiere requete en echec tuait le
# balayage entier (ErrorActionPreference = Stop), et les quinze sections
# suivantes n'etaient JAMAIS lues. Une section qui tombe se nomme, s'inscrit
# au compteur, et la lecture continue - c'est un oeil, pas une porte.
# Le titre passe par la fonction : il ne peut plus se desaccorder de sa requete.
# TimeoutSec 120 -> 60 : dix-huit sections a 120 s faisaient une attente de
# trente-six minutes pour un instrument qu'on lance a la main.
function Sql {
  param([string]$Titre, [string]$Requete)
  Write-Output "=== $Titre ==="
  $corps = @{ query = $Requete } | ConvertTo-Json -Compress
  $o = [System.Text.Encoding]::UTF8.GetBytes($corps)
  $appel = @{
    Method      = "Post"
    Uri         = $uriSql
    Headers     = $entetes
    ContentType = "application/json; charset=utf-8"
    Body        = $o
    TimeoutSec  = 60
  }
  try {
    Invoke-RestMethod @appel | ConvertTo-Json -Depth 5 -Compress | Write-Output
  } catch {
    $script:sectionsTombees += $Titre
    Write-Output ("  SECTION_TOMBEE : " + $_.Exception.Message)
  }
}

Sql "RLS activee sur app_state ?" "select relname, relrowsecurity, relforcerowsecurity from pg_class where relname='app_state'"

Sql "LES POLICIES DE app_state, TELLES QU'ELLES SONT" "select policyname, cmd, permissive, roles::text as roles, qual, with_check from pg_policies where tablename='app_state' order by policyname"

# 03.09.2026 - selecteur qui n'existe plus tel quel : la requete ne demandait
# que TROIS fonctions (authorize, app_state_lesbar, app_state_ist_lohn). Depuis
# le 02.09 la serrure en a CINQ ; app_state_ist_personal (n403) et
# app_state_schreibbar (n403-suite, etendu par Q23) manquaient a l'appel.
# L'instrument aurait montre une serrure inchangee alors qu'elle avait pris un
# deuxieme etage.
Sql "LES CINQ FONCTIONS DE LA SERRURE (dont les deux nees le 02.09)" "select p.proname, pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('authorize','app_state_lesbar','app_state_schreibbar','app_state_ist_lohn','app_state_ist_personal') order by p.proname"

# 03.09.2026 - jusqu'au 02.09 une seule permission gouvernait lecture ET
# ecriture ; il y en a quatre maintenant. Q23 : einsatzleiter DOIT porter
# lohn.select et NE DOIT PAS porter lohn.write.
Sql "QUI PORTE LES QUATRE PERMISSIONS DE LA SERRURE" "select permission, rolle from public.role_permissions where permission in ('lohn.select','lohn.write','verwaltung.write','personal.select') order by permission, rolle"

# 03.09.2026 (K-0166 / n403-suite / Q23) - le verdict qui compte : les deux
# portes d'ECRITURE jugent-elles par app_state_schreibbar, ou encore par le
# predicat de LECTURE ? C'etait exactement le trou de K-0166.
Sql "LES PORTES D'ECRITURE JUGENT-ELLES PAR LE PREDICAT D'ECRITURE ?" "select policyname, cmd, (coalesce(qual,'') || ' ' || coalesce(with_check,'') like '%app_state_schreibbar%') as juge_par_ecriture, (coalesce(qual,'') || ' ' || coalesce(with_check,'') like '%app_state_lesbar%') as juge_encore_par_lecture from pg_policies where schemaname='public' and tablename='app_state' and policyname in ('app_state_aendern','app_state_einfuegen') order by policyname"

Sql "LES GRANTS DE TABLE SUR app_state" "select grantee, privilege_type from information_schema.role_table_grants where table_name='app_state' order by grantee, privilege_type"

Sql "LE CROCHET DU JETON (custom access token hook) EXISTE-T-IL ?" "select p.proname, n.nspname, pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.proname ilike '%access_token%' or p.proname ilike '%custom_claim%' or p.proname ilike '%token_hook%'"

Sql "OU VIT LE ROLE APPLICATIF ? (table benutzer/profil)" "select table_schema, table_name, column_name from information_schema.columns where column_name in ('rolle','user_role','drole') and table_schema in ('public','auth') order by table_schema, table_name"

Sql "LES PROFILS DES COMPTES DE ROLE PORTENT-ILS LEUR ROLE ?" "select u.email, p.rolle::text as rolle, p.drole from auth.users u left join public.profiles p on p.id = u.id where u.email like 'p-rolle-%' order by u.email"

Write-Output "=== LE CROCHET EST-IL ALLUME AU PROJET ? (config auth, lecture seule) ==="
try {
  $cfg = Invoke-RestMethod -Method Get -Uri "https://api.supabase.com/v1/projects/$refCible/config/auth" -Headers $entetes -TimeoutSec 60
  $cfg.PSObject.Properties | Where-Object { $_.Name -like '*hook*' } | ForEach-Object { Write-Output ("  " + $_.Name + " = " + $_.Value) }
} catch {
  # 03.09.2026 - la section se comptait comme lue alors qu'elle etait tombee.
  $script:sectionsTombees += "LE CROCHET EST-IL ALLUME AU PROJET ?"
  Write-Output ("  SECTION_TOMBEE : " + $_.Exception.Message)
}

# 03.09.2026 - requete dupliquee : « QUI N'A PAS DE rolle » et « n389 A-T-IL
# POSE LES ROLES ? » posaient MOT POUR MOT la meme question (seul l'alias de la
# derniere colonne differait), et une troisieme, plus grossiere, la reposait une
# fois de plus. Une seule reste : elle repond aux trois, et elle nomme la sorte
# de compte au lieu d'un booleen.
Sql "QUI PORTE QUEL rolle/drole, ET n389 LES A-T-IL POSES ? (aucun nom : des sortes)" "select coalesce(p.rolle::text,'(nul)') as rolle, coalesce(p.drole,'(nul)') as drole, count(*) as personnes, case when u.email like 'p-rolle-%' then 'compte de test' when u.email like 'p-%' then 'semis P-*' else 'compte reel' end as sorte from auth.users u left join public.profiles p on p.id=u.id group by 1,2,4 order by 4,1,2"

Sql "LA POLICY FANTOME EST-ELLE AILLEURS ? (toutes tables)" "select tablename, policyname, cmd, permissive, roles::text as roles from pg_policies where schemaname='public' and qual='true' and permissive='PERMISSIVE' order by tablename, policyname"

Sql "LES VALEURS QUE rolle ACCEPTE (enum)" "select e.enumlabel from pg_type t join pg_enum e on e.enumtypid=t.oid where t.typname=(select udt_name from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='rolle') order by e.enumsortorder"

Sql "QUELS DECLENCHEURS VEILLENT SUR profiles ?" "select t.tgname, p.proname, pg_get_triggerdef(t.oid) as def from pg_trigger t join pg_proc p on p.oid=t.tgfoid join pg_class c on c.oid=t.tgrelid where c.relname='profiles' and not t.tgisinternal"

Sql "LES COLONNES DE profiles" "select column_name, data_type, udt_name, is_nullable from information_schema.columns where table_schema='public' and table_name='profiles' order by ordinal_position"

# 03.09.2026 - nombre gele : le titre annoncait « les 9 attendues ». Le predicat
# du 13.08 couvre state:lohn% PLUS quatre cles nommees, et le n370 a fait naitre
# state:lohnsaetze le 28.08 : le compte bouge avec la base. On rend donc les
# cles ET leur nombre, sans etalon fige dans un titre.
Sql "LES CLES QUE LA SERRURE DE LA PAIE COUVRE (le compte se lit, il ne se suppose pas)" "select count(*) as cles_de_paie, string_agg(key, ', ' order by key) as les_cles from public.app_state where public.app_state_ist_lohn(key)"

# 03.09.2026 (n403, 02.09) - la part sensible a son propre predicat depuis le
# 02.09, et personne ne la regardait ici.
Sql "LES CLES QUE LA SERRURE DU PERSONNEL COUVRE (n403)" "select count(*) as cles_personnelles, string_agg(key, ', ' order by key) as les_cles from public.app_state where public.app_state_ist_personal(key)"

# 03.09.2026 - la base sait-elle ce que le depot sait ? Garde des migrations a
# 53 fichiers sous supabase/migrations (compte du 03.09) ; les deux dernieres
# sont celles du 02.09 au soir. Une migration manquante s'applique par
# scripts/v10/balayage/migration-anwenden.mjs <nom>, jamais d'ici : ce script
# ne fait que des SELECT.
Sql "LES MIGRATIONS DU 02.09 SONT-ELLES APPLIQUEES ? (garde du depot : 53)" "select count(*) as migrations_en_base, bool_or(version='20260902180000') as n403_suite_appliquee, bool_or(version='20260902190000') as q23_appliquee from supabase_migrations.schema_migrations"

# 03.09.2026 - un balayage muet passait pour un balayage vert. Il dit
# maintenant ce qu'il n'a PAS pu lire.
if ($script:sectionsTombees.Count -gt 0) {
  Write-Output ("=== SECTIONS TOMBEES : " + $script:sectionsTombees.Count + " ===")
  foreach ($s in $script:sectionsTombees) { Write-Output ("  - " + $s) }
} else {
  Write-Output "=== TOUTES LES SECTIONS ONT PARLE ==="
}

}
finally {
  # 03.09.2026 - le sol se rend TOUJOURS, meme si une section a leve.
  $ErrorActionPreference = $eapAvant
}
