# ============================================================
#  V10 - LE PONT DU JETON (garde des migrations, Wortlaut 184).
#  Lit le jeton Supabase (sbp_) que `npx supabase login` a depose au
#  Credential Manager Windows, et l'ecrit sur STDOUT - RIEN d'autre.
#
#  DOCTRINE : ce script n'existe que comme pont process-a-process
#  (PowerShell -> node, capte en variable, jamais un fichier, jamais un
#  journal). Ne JAMAIS le lancer dans un terminal dont la sortie est
#  enregistree. C'est le meme jeton, la meme cible et le meme decodage
#  UTF-8 que scripts/marathon/migration-supabase.ps1 (PORTE 1).
#
#  QUI TRAVERSE CE PONT (mise a jour du 03.09.2026 : l'en-tete n'en
#  nommait qu'un, ils sont deux depuis le 02.09) :
#    . scripts/v10/balayage/migrations-wache.mjs  - la GARDE (couloir C) ;
#    . scripts/v10/balayage/migration-anwenden.mjs - ce qui APPLIQUE une
#      migration nommee, ne le 02.09 pour que plus aucun script jetable
#      ne touche la base.
#
#  LE CONTRAT DES CODES DE SORTIE - il se lit maintenant a l'autre bout
#  (03.09 : la garde avalait TOUTE erreur dans un `catch { return null }`
#  et annoncait « jeton absent » meme quand le pont etait casse) :
#    0 = le jeton sbp_ est sur STDOUT, et RIEN d'autre ;
#    2 = le coffre ne porte pas l'entree « Supabase CLI:supabase » ;
#    3 = l'entree existe mais ne porte pas un jeton sbp_ ;
#    4 = le pont lui-meme est casse (Add-Type n'a pas compile).
#  Tout motif part sur STDERR - jamais sur STDOUT, que seul le jeton a le
#  droit d'occuper.
# ============================================================
$ErrorActionPreference = "Stop"
$src = @"
using System;
using System.Runtime.InteropServices;
public class JosanCredLese {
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
# 03.09.2026 - ce `catch { }` etait le catch silencieux de ce fichier : quand
# Add-Type echouait pour de bon, la ligne suivante mourait sur un type absent,
# node recevait une erreur qu'il traduisait en « jeton absent du coffre », et
# on cherchait un login perdu au lieu d'un pont casse. La compilation ne se
# retente pas si le type est deja la ; sinon l'echec se NOMME et sort en 4.
if (-not ("JosanCredLese" -as [type])) {
  try { Add-Type -TypeDefinition $src -Language CSharp -ErrorAction Stop }
  catch {
    [Console]::Error.WriteLine("jeton-lesen.ps1 : Add-Type a echoue - " + $_.Exception.Message)
    exit 4
  }
}

$octets = [JosanCredLese]::GetBytes("Supabase CLI:supabase")
if (-not $octets) {
  [Console]::Error.WriteLine("jeton-lesen.ps1 : aucune entree 'Supabase CLI:supabase' dans le coffre Windows")
  exit 2
}
$jeton = [System.Text.Encoding]::UTF8.GetString($octets).Trim([char]0).Trim()
# Le secret ne reste pas en memoire une seconde de plus que necessaire : les
# octets bruts sont effaces des qu'ils sont decodes (meme doctrine que
# PORTE 1 - un pont, pas un depot).
[Array]::Clear($octets, 0, $octets.Length)
if ($jeton -notmatch '^sbp_') {
  [Console]::Error.WriteLine("jeton-lesen.ps1 : l'entree du coffre ne porte pas un jeton sbp_")
  exit 3
}
[Console]::Out.Write($jeton)
