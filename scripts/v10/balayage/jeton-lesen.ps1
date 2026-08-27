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
# ============================================================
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
try { Add-Type -TypeDefinition $src -Language CSharp -ErrorAction Stop } catch { }

$octets = [JosanCredLese]::GetBytes("Supabase CLI:supabase")
if (-not $octets) { exit 2 }
$jeton = [System.Text.Encoding]::UTF8.GetString($octets).Trim([char]0).Trim()
if ($jeton -notmatch '^sbp_') { exit 3 }
[Console]::Out.Write($jeton)
