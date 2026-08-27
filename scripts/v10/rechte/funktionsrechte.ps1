# ======================================================================
#  V10 - LES DROITS D'EXECUTER, MESURES DANS LE MONDE ET NON AU DEPOT.
#
#  POURQUOI CE FICHIER EXISTE. Le n367 dit qu'`anon` execute encore les
#  fonctions du schema `public` parce qu'il les tient de PUBLIC, et la
#  migration 20260827140000 retire donc EXECUTE a PUBLIC. Un tel retrait
#  ne se juge pas sur ce que les migrations ECRIVENT : il se juge sur ce
#  que la base ACCORDE aujourd'hui. Un role qui tient son droit de PUBLIC
#  seul le PERD avec PUBLIC - quel que soit ce role, et il n'y a pas que
#  `anon` dans une base Supabase.
#
#  CE QUE LA MESURE REND, fonction par fonction du schema public :
#    . le droit EFFECTIF de chaque role (has_function_privilege)
#    . le droit NOMINAL, lu dans proacl : `authenticated=X/...` etc.
#    . donc la difference : EFFECTIF sans NOMINAL = ce qui vient de
#      PUBLIC, et ce qui disparaitra le jour du revoke.
#
#  ELLE EST EN LECTURE SEULE. Aucune instruction d'ecriture, aucune
#  migration, aucun marqueur : un `select` et rien d'autre. Le jeton du
#  coffre Windows ne quitte pas la memoire de ce script (meme voie que
#  scripts/marathon/migration-supabase.ps1, portes 1 et 2).
#
#  Usage : powershell -File scripts/v10/rechte/funktionsrechte.ps1
#  Sortie : docs/AUTOPILOT/V10/FUNKTIONSRECHTE.json
# ======================================================================
param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$Sortie = ""
)
$ErrorActionPreference = "Continue"

$srcCred = @"
using System;
using System.Runtime.InteropServices;
public class JosanCredR {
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

$octets = [JosanCredR]::GetBytes("Supabase CLI:supabase")
if (-not $octets) { Write-Output "RECHTE_STATUS=JETON_ABSENT"; exit 2 }
$jeton = [System.Text.Encoding]::UTF8.GetString($octets).Trim([char]0).Trim()
if ($jeton -notmatch '^sbp_') { $jeton = $null; Write-Output "RECHTE_STATUS=JETON_INVALIDE"; exit 2 }

$refCible = $null
foreach ($l in (Get-Content (Join-Path $Repo ".env") -ErrorAction SilentlyContinue)) {
    if ($l -match 'VITE_SUPABASE_URL\s*=\s*"?https://([a-z0-9]+)\.supabase\.co') { $refCible = $Matches[1]; break }
}
if (-not $refCible) { $jeton = $null; Write-Output "RECHTE_STATUS=CIBLE_INDETERMINABLE"; exit 9 }

$entetes = @{ Authorization = "Bearer $jeton"; "Content-Type" = "application/json" }
$uriSql = "https://api.supabase.com/v1/projects/$refCible/database/query"

$requete = @"
with f as (
  select p.oid as oid,
         p.proname as nom,
         p.oid::regprocedure::text as signature,
         p.prosecdef as security_definer,
         (p.proacl is null) as acl_par_defaut,
         coalesce(array(select unnest(p.proacl)::text), array[]::text[]) as acl
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
)
select nom, signature, security_definer, acl_par_defaut,
       acl_par_defaut or exists(select 1 from unnest(acl) a where a like '=%') as public_a_execute,
       exists(select 1 from unnest(acl) a where a like 'authenticated=%')       as authenticated_nominal,
       exists(select 1 from unnest(acl) a where a like 'service_role=%')        as service_role_nominal,
       exists(select 1 from unnest(acl) a where a like 'anon=%')                as anon_nominal,
       exists(select 1 from unnest(acl) a where a like 'supabase_auth_admin=%') as auth_admin_nominal,
       has_function_privilege('authenticated', oid, 'EXECUTE')       as authenticated_effectif,
       has_function_privilege('service_role', oid, 'EXECUTE')        as service_role_effectif,
       has_function_privilege('anon', oid, 'EXECUTE')                as anon_effectif,
       has_function_privilege('supabase_auth_admin', oid, 'EXECUTE') as auth_admin_effectif
  from f
 order by nom;
"@

$corps = @{ query = $requete } | ConvertTo-Json -Compress
$b = [System.Text.Encoding]::UTF8.GetBytes($corps)
try {
    $lignes = Invoke-RestMethod -Method Post -Uri $uriSql -Headers $entetes `
        -ContentType "application/json; charset=utf-8" -Body $b -TimeoutSec 120
} catch {
    $d = if ($_.ErrorDetails.Message) { $_.ErrorDetails.Message } else { $_.Exception.Message }
    $jeton = $null
    Write-Output "RECHTE_STATUS=API_REFUSEE $d"
    exit 4
}

# ---- LA PASSE DES ROLES : personne n'est oublie ----------------------
#  Mesurer quatre roles nommes d'avance, c'est parier qu'aucun autre ne
#  tient un droit de PUBLIC. Une base Supabase en porte une douzaine, et
#  c'est justement l'un des non-nommes (supabase_auth_admin, celui du
#  hook de jeton) qui a failli faire tomber la connexion des 69. On les
#  balaie donc TOUS. `rolsuper` est rendu a cote du compte : un
#  superutilisateur passe outre tout privilege et ne perd jamais rien.
$requeteRoles = @"
select r.rolname as role, r.rolsuper as superutilisateur,
       count(*) filter (
         where has_function_privilege(r.oid, p.oid, 'EXECUTE')
           and not exists (
             select 1 from unnest(coalesce(p.proacl, array[]::aclitem[])) a
              where a::text like r.rolname || '=%')) as perdrait_avec_public
  from pg_roles r, pg_proc p, pg_namespace n
 where n.oid = p.pronamespace and n.nspname = 'public'
   and r.rolname not like 'pg\_%'
 group by r.rolname, r.rolsuper
 order by perdrait_avec_public desc, r.rolname;
"@
$corpsR = @{ query = $requeteRoles } | ConvertTo-Json -Compress
$bR = [System.Text.Encoding]::UTF8.GetBytes($corpsR)
try {
    $roles = Invoke-RestMethod -Method Post -Uri $uriSql -Headers $entetes `
        -ContentType "application/json; charset=utf-8" -Body $bR -TimeoutSec 120
} catch { $roles = @() }

# ---- LE CORPS DEPLOYE DU HOOK DE JETON -------------------------------
#  Le depot raconte le premier jour, la base raconte le dernier : on lit
#  le corps REELLEMENT deploye, et non celui que la migration croit avoir
#  pose.
$requeteHook = @"
select p.oid::regprocedure::text as signature, p.prosecdef as security_definer,
       p.prosrc as corps
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname = 'custom_access_token_hook';
"@
$corpsH = @{ query = $requeteHook } | ConvertTo-Json -Compress
$bH = [System.Text.Encoding]::UTF8.GetBytes($corpsH)
try {
    $hook = Invoke-RestMethod -Method Post -Uri $uriSql -Headers $entetes `
        -ContentType "application/json; charset=utf-8" -Body $bH -TimeoutSec 120
} catch { $hook = @() }

$jeton = $null

$perdrait = @{}
foreach ($role in @("authenticated", "service_role", "anon", "auth_admin")) {
    $perdrait[$role] = @($lignes | Where-Object {
        $_."${role}_effectif" -eq $true -and $_."${role}_nominal" -ne $true
    } | ForEach-Object { $_.signature })
}

$rapport = [ordered]@{
    joue_le    = (Get-Date).ToString("o")
    cible      = $refCible
    fonctions  = $lignes.Count
    public_a_execute = @($lignes | Where-Object { $_.public_a_execute -eq $true }).Count
    perdrait_avec_public = [ordered]@{
        authenticated = $perdrait["authenticated"]
        service_role  = $perdrait["service_role"]
        anon          = $perdrait["anon"]
        auth_admin    = $perdrait["auth_admin"]
    }
    roles  = $roles
    hook_deploye = $hook
    detail = $lignes
}

if (-not $Sortie) { $Sortie = Join-Path $Repo "docs\AUTOPILOT\V10\FUNKTIONSRECHTE.json" }
$rapport | ConvertTo-Json -Depth 6 | Out-File -FilePath $Sortie -Encoding utf8

Write-Output "fonctions du schema public : $($lignes.Count)"
Write-Output "dont PUBLIC detient EXECUTE : $($rapport.public_a_execute)"
foreach ($role in @("authenticated", "service_role", "anon", "auth_admin")) {
    Write-Output "PERDRAIT avec PUBLIC - ${role} : $($perdrait[$role].Count)"
}
foreach ($r in $roles) { if ($r.perdrait_avec_public -gt 0) { Write-Output ("  role {0} (super={1}) perdrait {2}" -f $r.role, $r.superutilisateur, $r.perdrait_avec_public) } }
Write-Output "RECHTE_STATUS=GEMESSEN"
