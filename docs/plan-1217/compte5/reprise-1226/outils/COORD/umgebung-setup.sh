#!/bin/bash
set -x
# Node 22 est deja installe dans la machine cloud (version du depot : .nvmrc = 22).
node --version
# Fuseau de Berlin pour tout le systeme, comme sur le PC de Wilfrid.
ln -sf /usr/share/zoneinfo/Europe/Berlin /etc/localtime || true
echo "Europe/Berlin" > /etc/timezone || true
# Le navigateur de Playwright (version 1.64, celle que le lot K9 a mise dans le depot).
npx -y playwright@1.64 install --with-deps chromium || npx -y playwright@1.64 install chromium || true
# PowerShell 7.4.6 (pwsh) — n398 runs migration-supabase.ps1
if ! command -v pwsh >/dev/null 2>&1; then
  PWSH_VER=7.4.6
  PWSH_SHA=6f6015203c47806c5cc444c19d8ed019695e610fbd948154264bf9ca8e157561
  curl -fsSL -o /tmp/pwsh.tgz "https://github.com/PowerShell/PowerShell/releases/download/v${PWSH_VER}/powershell-${PWSH_VER}-linux-x64.tar.gz"
  echo "${PWSH_SHA}  /tmp/pwsh.tgz" | sha256sum -c -
  mkdir -p /opt/microsoft/powershell/7
  tar xzf /tmp/pwsh.tgz -C /opt/microsoft/powershell/7
  chmod +x /opt/microsoft/powershell/7/pwsh
  ln -sf /opt/microsoft/powershell/7/pwsh /usr/local/bin/pwsh
  rm -f /tmp/pwsh.tgz
fi
pwsh -NoProfile -NonInteractive -Command 'exit 0'
