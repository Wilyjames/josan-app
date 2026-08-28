# ======================================================================
#  V10 - LA SERRURE DE app_state, LUE A LA SOURCE. LECTURE SEULE.
#
#  Le 28.08 trois comptes de role (verwaltung, einsatzleiter, lohn) ont
#  lu state:lohn en production alors que la migration du 13.08 devait le
#  leur refuser, et que authorize('lohn.select') repond false aux trois.
#  Deux faits qui ne peuvent pas coexister si la policy du 13.08 est en
#  vigueur : ce script va donc LIRE la policy telle qu'elle est dans la
#  base, au lieu de la deduire du fichier de migration.
#
#  Il n'ecrit rien, jamais : que des SELECT sur les catalogues.
#  Usage : powershell -File scripts/v10/oeil/serrure-app-state-lesen.ps1
# ======================================================================
param([string]$Repo = "C:\Users\wilfr\josan-app")
$ErrorActionPreference = "Stop"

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
try { Add-Type -TypeDefinition $srcCred -Language CSharp -ErrorAction Stop } catch { }
$octets = [JosanCredLire]::GetBytes("Supabase CLI:supabase")
if (-not $octets) { Write-Output "JETON_ABSENT"; exit 2 }
$jeton = [System.Text.Encoding]::UTF8.GetString($octets).Trim([char]0).Trim()
if ($jeton -notmatch '^sbp_') { Write-Output "JETON_INVALIDE"; exit 2 }
$entetes = @{ Authorization = "Bearer $jeton"; "Content-Type" = "application/json" }

$refCible = $null
foreach ($l in (Get-Content (Join-Path $Repo ".env"))) {
  if ($l -match 'VITE_SUPABASE_URL\s*=\s*"?https://([a-z0-9]+)\.supabase\.co') { $refCible = $Matches[1]; break }
}
if (-not $refCible) { Write-Output "CIBLE_INDETERMINABLE"; exit 9 }
$uriSql = "https://api.supabase.com/v1/projects/$refCible/database/query"

function Sql {
  param([string]$Requete)
  $corps = @{ query = $Requete } | ConvertTo-Json -Compress
  $o = [System.Text.Encoding]::UTF8.GetBytes($corps)
  return Invoke-RestMethod -Method Post -Uri $uriSql -Headers $entetes `
    -ContentType "application/json; charset=utf-8" -Body $o -TimeoutSec 120
}

Write-Output "=== RLS activee sur app_state ? ==="
Sql "select relname, relrowsecurity, relforcerowsecurity from pg_class where relname='app_state'" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LES POLICIES DE app_state, TELLES QU'ELLES SONT ==="
Sql "select policyname, cmd, permissive, roles::text as roles, qual, with_check from pg_policies where tablename='app_state' order by policyname" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LES TROIS FONCTIONS DE LA SERRURE ==="
Sql "select p.proname, pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('authorize','app_state_lesbar','app_state_ist_lohn') order by p.proname" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== QUI PORTE lohn.select DANS role_permissions ==="
Sql "select rolle, permission from public.role_permissions where permission='lohn.select' order by rolle" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LES GRANTS DE TABLE SUR app_state ==="
Sql "select grantee, privilege_type from information_schema.role_table_grants where table_name='app_state' order by grantee, privilege_type" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LE CROCHET DU JETON (custom access token hook) EXISTE-T-IL ? ==="
Sql "select p.proname, n.nspname, pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.proname ilike '%access_token%' or p.proname ilike '%custom_claim%' or p.proname ilike '%token_hook%'" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== OU VIT LE ROLE APPLICATIF ? (table benutzer/profil) ==="
Sql "select table_schema, table_name, column_name from information_schema.columns where column_name in ('rolle','user_role','drole') and table_schema in ('public','auth') order by table_schema, table_name" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LES PROFILS DES COMPTES DE ROLE PORTENT-ILS LEUR ROLE ? ==="
Sql "select u.email, p.rolle::text as rolle, p.drole from auth.users u left join public.profiles p on p.id = u.id where u.email like 'p-rolle-%' order by u.email" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LE CROCHET EST-IL ALLUME AU PROJET ? (config auth, lecture seule) ==="
try {
  $cfg = Invoke-RestMethod -Method Get -Uri "https://api.supabase.com/v1/projects/$refCible/config/auth" -Headers $entetes -TimeoutSec 120
  $cfg.PSObject.Properties | Where-Object { $_.Name -like '*hook*' } | ForEach-Object { Write-Output ("  " + $_.Name + " = " + $_.Value) }
} catch { Write-Output ("  config auth illisible : " + $_.Exception.Message) }

Write-Output "=== rolle EST-IL NUL POUR TOUT LE MONDE, OU SEULEMENT POUR LES COMPTES DE TEST ? ==="
Sql "select case when u.email like 'p-rolle-%' then 'compte de test' when u.email like 'p-%' then 'semis P-*' else 'compte reel' end as sorte, count(*) as personnes, count(p.rolle) as avec_rolle, count(p.drole) as avec_drole from auth.users u left join public.profiles p on p.id=u.id group by 1 order by 1" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LA POLICY FANTOME EST-ELLE AILLEURS ? (toutes tables) ==="
Sql "select tablename, policyname, cmd, permissive, roles::text as roles from pg_policies where schemaname='public' and qual='true' and permissive='PERMISSIVE' order by tablename, policyname" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== QUI N'A PAS DE rolle, ET QUE PERDRAIT-IL ? (aucun nom : des sortes) ==="
Sql "select coalesce(p.rolle::text,'(nul)') as rolle, coalesce(p.drole,'(nul)') as drole, count(*) as personnes, (u.email like 'p-rolle-%') as compte_de_test from auth.users u left join public.profiles p on p.id=u.id group by 1,2,4 order by 4,1,2" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LES VALEURS QUE rolle ACCEPTE (enum) ==="
Sql "select e.enumlabel from pg_type t join pg_enum e on e.enumtypid=t.oid where t.typname=(select udt_name from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='rolle') order by e.enumsortorder" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== QUELS DECLENCHEURS VEILLENT SUR profiles ? ==="
Sql "select t.tgname, p.proname, pg_get_triggerdef(t.oid) as def from pg_trigger t join pg_proc p on p.oid=t.tgfoid join pg_class c on c.oid=t.tgrelid where c.relname='profiles' and not t.tgisinternal" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LES COLONNES DE profiles ==="
Sql "select column_name, data_type, udt_name, is_nullable from information_schema.columns where table_schema='public' and table_name='profiles' order by ordinal_position" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== LES CLES QUE LA SERRURE COUVRE (les 9 attendues) ==="
Sql "select key from public.app_state where public.app_state_ist_lohn(key) order by key" | ConvertTo-Json -Depth 5 -Compress

Write-Output "=== n389 A-T-IL POSE LES ROLES ? ==="
Sql "select coalesce(p.rolle::text,'(nul)') as rolle, coalesce(p.drole,'(nul)') as drole, count(*) as personnes, (u.email like 'p-rolle-%') as test from auth.users u left join public.profiles p on p.id=u.id group by 1,2,4 order by 4,1" | ConvertTo-Json -Depth 5 -Compress
