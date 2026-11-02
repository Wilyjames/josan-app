# ======================================================================
#  V10 - LIRE LA BASE DE PRODUCTION, ET RIEN D'AUTRE.
#
#  POURQUOI UNE PORTE SEPAREE DE migration-supabase.ps1. Celle-la ECRIT :
#  elle a sept portes, une photo avant, une photo apres, et elle inscrit
#  ce qu'elle applique au registre des migrations. Mesurer l'etat du
#  monde n'a besoin d'aucune de ces choses, et une mesure ne doit jamais
#  pouvoir devenir une ecriture par distraction. Ce fichier ne sait donc
#  faire qu'une chose, et il refuse tout le reste AVANT d'ouvrir le
#  coffre : la requete doit commencer par `select` ou `with`, ne porter
#  aucun verbe d'ecriture, et tenir en une seule instruction.
#
#  Le jeton du coffre Windows ne quitte pas la memoire de ce script.
#
#  Usage : powershell -File scripts/v10/rechte/sql-lesen.ps1 -Requete "select 1 as x"
#          powershell -File scripts/v10/rechte/sql-lesen.ps1 -Datei chemin.sql
# ======================================================================
param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [string]$Requete = "",
    [string]$Datei = ""
)
$ErrorActionPreference = "Continue"

if ($Datei) { $Requete = (Get-Content $Datei -Raw -ErrorAction SilentlyContinue) }
$q = $Requete.Trim().TrimEnd(';').Trim()
if (-not $q) { Write-Output "LESEN_STATUS=REQUETE_VIDE"; exit 2 }
if ($q -notmatch '^(?is)\s*(select|with)\b') { Write-Output "LESEN_STATUS=REFUSE_PAS_UNE_LECTURE"; exit 3 }
if ($q -match '(?is)\b(insert|update|delete|truncate|drop|alter|create|grant|revoke|copy|call|do|refresh|vacuum|analyze|comment|reindex|cluster|lock|notify|reset|set|begin|commit)\b') {
    Write-Output "LESEN_STATUS=REFUSE_VERBE_D_ECRITURE"; exit 3
}
if ($q -match ';') { Write-Output "LESEN_STATUS=REFUSE_PLUSIEURS_INSTRUCTIONS"; exit 3 }

$srcCred = @"
using System;
using System.Runtime.InteropServices;
public class JosanCredL {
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

$octets = [JosanCredL]::GetBytes("Supabase CLI:supabase")
if (-not $octets) { Write-Output "LESEN_STATUS=JETON_ABSENT"; exit 2 }
$jeton = [System.Text.Encoding]::UTF8.GetString($octets).Trim([char]0).Trim()
if ($jeton -notmatch '^sbp_') { $jeton = $null; Write-Output "LESEN_STATUS=JETON_INVALIDE"; exit 2 }

$refCible = $null
foreach ($l in (Get-Content (Join-Path $Repo ".env") -ErrorAction SilentlyContinue)) {
    if ($l -match 'VITE_SUPABASE_URL\s*=\s*"?https://([a-z0-9]+)\.supabase\.co') { $refCible = $Matches[1]; break }
}
if (-not $refCible) { $jeton = $null; Write-Output "LESEN_STATUS=CIBLE_INDETERMINABLE"; exit 9 }

$corps = @{ query = $q } | ConvertTo-Json -Compress
$b = [System.Text.Encoding]::UTF8.GetBytes($corps)
try {
    $res = Invoke-RestMethod -Method Post -Uri "https://api.supabase.com/v1/projects/$refCible/database/query" `
        -Headers @{ Authorization = "Bearer $jeton"; "Content-Type" = "application/json" } `
        -ContentType "application/json; charset=utf-8" -Body $b -TimeoutSec 120
} catch {
    $d = if ($_.ErrorDetails.Message) { $_.ErrorDetails.Message } else { $_.Exception.Message }
    $jeton = $null; Write-Output "LESEN_STATUS=API_REFUSEE $d"; exit 4
}
$jeton = $null
$res | ConvertTo-Json -Depth 8 -Compress
Write-Output "LESEN_STATUS=GELESEN"
