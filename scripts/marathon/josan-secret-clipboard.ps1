param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("Username","Password")]
    [string]$Field,

    [string]$CredentialPath = "$env:LOCALAPPDATA\JosanMarathon\josan-login.credential.xml",

    [int]$AutoClearSeconds = 30
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $CredentialPath)) {
    Write-Error "Credential file missing. Run scripts\marathon\setup-josan-credentials.ps1 first."
    exit 2
}

$cred = Import-Clixml -Path $CredentialPath

$value = $null
$bstr = [IntPtr]::Zero

try {
    if ($Field -eq "Username") {
        $value = $cred.UserName
    } else {
        $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($cred.Password)
        $value = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
    }

    if ([string]::IsNullOrEmpty($value)) {
        throw "Requested credential field is empty."
    }

    Set-Clipboard -Value $value

    # Crash fallback: a separate hidden PowerShell process clears the clipboard later.
    if ($AutoClearSeconds -gt 0) {
        $clear = "Start-Sleep -Seconds $AutoClearSeconds; Set-Clipboard -Value ''"
        $bytes = [Text.Encoding]::Unicode.GetBytes($clear)
        $encoded = [Convert]::ToBase64String($bytes)

        Start-Process powershell.exe `
            -WindowStyle Hidden `
            -ArgumentList "-NoProfile", "-EncodedCommand", $encoded | Out-Null
    }

    # NEVER output the value.
    Write-Output "JOSAN_CLIPBOARD_READY=$Field"
}
finally {
    if ($bstr -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
    $value = $null
    $cred = $null
}
