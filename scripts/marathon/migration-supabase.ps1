# ======================================================================
#  JOSAN MARATHON v6 - MIGRATIONS SUPABASE ENTIEREMENT AUTOMATIQUES
#
#  Decision de le propriétaire (18.08.2026) : aucune intervention humaine, jamais.
#
#  COMMENT, SANS MOT DE PASSE : le CLI Supabase a deja depose un jeton
#  d'acces dans le gestionnaire d'identifiants Windows (`supabase login`).
#  L'API de gestion accepte du SQL avec ce jeton - c'est ce que fait
#  l'editeur SQL du dashboard. Mesure du 18.08 : AUTH=OK, SQL_OK,
#  79 tables vues en production. On passe donc par cette voie, et le
#  secret ne quitte jamais la memoire de ce script.
#
#  SEPT PORTES, parce qu'il n'y a personne devant l'ecran :
#   1. JETON        present, format sbp_, valide aupres de l'API.
#   2. BONNE BASE   la cible est lue dans VITE_SUPABASE_URL du .env - la
#                   base que l'application interroge REELLEMENT. Mesure du
#                   18.08 : le CLI etait lie a josan-staging (en pause)
#                   alors que la prod parle a josan. Jamais le lien du CLI.
#   3. BANC A BLANC db-apply.mjs rejoue tout dans un Postgres en memoire.
#                   Rouge = la production n'est pas touchee.
#   4. DESTRUCTIF   DROP/TRUNCATE/DELETE exige le marqueur explicite
#                   « -- MARATHON-OK-DESTRUCTIF » dans le fichier meme.
#                   Le contrat interdit au worker de le poser lui-meme.
#   5. PHOTO AVANT  nombre de lignes de CHAQUE table + liste des colonnes.
#                   Sans PITR (mesure du 18.08 : pitr_enabled=false,
#                   backups=[]), c'est le seul temoin d'une perte.
#   6. ATOMICITE    chaque migration part en UN SEUL appel, enveloppee
#                   dans BEGIN/COMMIT : si une instruction casse, tout le
#                   fichier est annule par Postgres. Rien a moitie.
#   7. PHOTO APRES  on recompte. Une table qui perd des lignes sans qu'une
#                   migration destructive l'ait annonce = ALERTE, et le
#                   worker doit le traiter comme un incident de production.
# ======================================================================

param(
    [string]$Repo = "C:\Users\wilfr\josan-app",
    [switch]$DryRun,
    [switch]$AutoriserDestructif
)

$ErrorActionPreference = "Continue"

$runtime = Join-Path $env:LOCALAPPDATA "JosanMarathon\runtime"
$photos = Join-Path $env:LOCALAPPDATA "JosanMarathon\db-photos"
$journal = Join-Path $runtime "MIGRATIONS.log"
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
New-Item -ItemType Directory -Path $photos -Force | Out-Null

function Note {
    param([string]$m)
    $ts = (Get-Date).ToString("o")
    try { "$ts|$m" | Out-File -FilePath $journal -Append -Encoding utf8 } catch { }
    Write-Host $m
}

function Sortir {
    param([string]$Statut, [int]$Code)
    Write-Output "MIGRATION_STATUS=$Statut"
    Note "-> $Statut (exit $Code)"
    exit $Code
}

Set-Location $Repo
Note "=== MIGRATION SUPABASE $(if ($DryRun) { '(A BLANC)' } else { '(REELLE)' }) ==="

# ---- PORTE 1 : le jeton ----------------------------------------------
$srcCred = @"
using System;
using System.Runtime.InteropServices;
public class JosanCred {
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

$octets = [JosanCred]::GetBytes("Supabase CLI:supabase")
if (-not $octets) {
    Note "Jeton Supabase absent du coffre Windows. Faire une fois : npx supabase login"
    Sortir "JETON_ABSENT" 2
}
# Le CLI (Go) ecrit en UTF-8, pas en UTF-16 : lire en UTF-16 rend du chinois.
$jeton = [System.Text.Encoding]::UTF8.GetString($octets).Trim([char]0).Trim()
if ($jeton -notmatch '^sbp_') {
    $jeton = $null
    Note "Jeton de format inattendu (un jeton Supabase commence par sbp_)."
    Sortir "JETON_INVALIDE" 2
}
$entetes = @{ Authorization = "Bearer $jeton"; "Content-Type" = "application/json" }

# ---- PORTE 2 : la bonne base -----------------------------------------
$refCible = $null
$envFile = Join-Path $Repo ".env"
if (Test-Path $envFile) {
    foreach ($l in (Get-Content $envFile -ErrorAction SilentlyContinue)) {
        if ($l -match 'VITE_SUPABASE_URL\s*=\s*"?https://([a-z0-9]+)\.supabase\.co') { $refCible = $Matches[1]; break }
    }
}
if (-not $refCible) {
    $jeton = $null
    Note "VITE_SUPABASE_URL illisible dans .env - cible indeterminable."
    Sortir "CIBLE_INDETERMINABLE" 9
}
Note "Cible : ...$($refCible.Substring([Math]::Max(0,$refCible.Length-6))) (lue dans .env, pas dans le lien du CLI)"

$uriSql = "https://api.supabase.com/v1/projects/$refCible/database/query"

function Sql {
    param([string]$Requete, [int]$Timeout = 120)
    $corps = @{ query = $Requete } | ConvertTo-Json -Compress
    # PS 5.1 envoie une CHAINE en Latin-1 : au premier accent du SQL, le JSON
    # arrive casse chez l'API (« Expected ',' or '}' ... position 126 »,
    # mesure du 18.08 15:35 - le tiret cadratin de la ligne 2 du fichier).
    # On envoie donc des OCTETS UTF-8, et le charset est annonce.
    $octets = [System.Text.Encoding]::UTF8.GetBytes($corps)
    return Invoke-RestMethod -Method Post -Uri $uriSql -Headers $entetes `
        -ContentType "application/json; charset=utf-8" -Body $octets -TimeoutSec $Timeout
}

try {
    $sonde = Sql "select current_database() as db"
    Note "  connexion API : OK ($($sonde.db))"
} catch {
    $d = if ($_.ErrorDetails.Message) { $_.ErrorDetails.Message } else { $_.Exception.Message }
    $jeton = $null
    Note "API injoignable ou refusee : $d"
    Sortir "API_REFUSEE" 4
}

# ---- PORTE 3 : le banc a blanc ---------------------------------------
Note "Porte 3 : rejeu des migrations dans un Postgres en memoire..."
$sortieBanc = Join-Path $runtime "db-apply.out"
& node (Join-Path $Repo "scripts\db-apply.mjs") > $sortieBanc 2>&1
if ($LASTEXITCODE -ne 0) {
    $d = ((Get-Content $sortieBanc -Tail 8 -ErrorAction SilentlyContinue) -join " | ")
    $jeton = $null
    Note "BANC ROUGE : $d"
    Note "La production n'est PAS touchee. C'est un defaut des migrations elles-memes."
    Sortir "BANC_ROUGE" 3
}
Note "  banc vert."

# ---- L'ECART ---------------------------------------------------------
try {
    Sql @"
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
  version text primary key,
  statements text[],
  name text
);
"@ | Out-Null
    $appliquees = @(Sql "select version from supabase_migrations.schema_migrations order by version" | ForEach-Object { $_.version })
} catch {
    $d = if ($_.ErrorDetails.Message) { $_.ErrorDetails.Message } else { $_.Exception.Message }
    $jeton = $null
    Note "Lecture du registre des migrations impossible : $d"
    Sortir "REGISTRE_ILLISIBLE" 4
}
Note "  deja appliquees : $($appliquees.Count)"

$locales = Get-ChildItem (Join-Path $Repo "supabase\migrations") -Filter "*.sql" -ErrorAction SilentlyContinue | Sort-Object Name
$enAttente = @()
foreach ($f in $locales) {
    if ($f.Name -match '^(\d{14})') {
        if ($appliquees -notcontains $Matches[1]) { $enAttente += $f }
    }
}

if ($enAttente.Count -eq 0) {
    $jeton = $null
    Note "Aucune migration en attente : la production est a jour ($($locales.Count) fichiers)."
    Sortir "A_JOUR" 0
}
Note "  EN ATTENTE : $($enAttente.Count) -> $(($enAttente | ForEach-Object { $_.Name }) -join ', ')"

# ---- PORTE 4 : la garde destructive ----------------------------------
# Les motifs se cherchent dans le SQL QUI S'EXECUTE, jamais dans les
# commentaires. Mesure du 28.08 (n370, geste 4) : la migration
# 20260828120000 s'est fait refuser sur la phrase de son propre en-tete
# « Elle ne DROP rien, ne TRUNCATE rien, n'efface aucune ligne » - la
# phrase qui PROUVE qu'elle est inoffensive etait celle qui la condamnait.
# Une porte qui lit les commentaires ne mesure pas ce qu'elle croit
# mesurer : elle refuse ce qui se decrit et laisse passer ce qui se tait.
# On retire donc les commentaires (-- jusqu'en fin de ligne, et /* */)
# AVANT de chercher - ce qui est commente n'est jamais execute, et la
# doctrine de la porte (DROP/TRUNCATE/DELETE exigent le marqueur) est
# appliquee plus strictement, pas moins : plus aucun faux positif ne
# vient banaliser un refus qu'il faut lire.
$motifs = 'DROP\s+TABLE|DROP\s+COLUMN|DROP\s+SCHEMA|TRUNCATE|DELETE\s+FROM|DROP\s+CONSTRAINT'
function SqlOhneKommentare([string]$t) {
    if (-not $t) { return "" }
    $t = [regex]::Replace($t, '/\*[\s\S]*?\*/', ' ')
    $t = [regex]::Replace($t, '(?m)--.*$', ' ')
    return $t
}
#
# LE MARQUEUR SE CHERCHE DANS LE TEXTE BRUT, JAMAIS DANS LE SQL DEPOUILLE
# (defaut n398, 28.08). Le retrait des commentaires ci-dessus a gueri un
# faux refus et en a fabrique un pire : le marqueur d'autorisation EST un
# commentaire (« -- MARATHON-OK-DESTRUCTIF », porte 4 de l'en-tete), donc
# SqlOhneKommentare l'effacait avec le reste. Mesure du 28.08 sur ces
# memes lignes : une migration destructive PORTANT le marqueur de le propriétaire
# sortait « DESTRUCTIF_REFUSE » exactement comme une migration nue. La
# seule porte par laquelle un menage autorise pouvait passer etait soudee,
# et le worker n'a pas le droit de poser le marqueur : plus personne ne
# pouvait appliquer cette migration, et la garde des migrations serait
# restee rouge pour toujours.
# Les deux lectures sont donc distinctes et le restent :
#   - les MOTIFS destructifs se cherchent dans le SQL QUI S'EXECUTE
#     (commentaires retires) : rien de commente ne condamne ;
#   - le MARQUEUR se cherche dans le texte BRUT : il n'a de sens que
#     commente, puisqu'il n'est pas du SQL.
$dangereuses = @()
foreach ($f in $enAttente) {
    $roh = Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue
    $sql = SqlOhneKommentare $roh
    if ($sql -match $motifs) {
        if ($roh -match 'MARATHON-OK-DESTRUCTIF') { Note "  $($f.Name) : destructive, mais marquee - acceptee." }
        else { $dangereuses += $f.Name }
    }
}
if ($dangereuses.Count -gt 0 -and -not $AutoriserDestructif) {
    $jeton = $null
    Note "REFUS : destructive(s) sans marqueur : $($dangereuses -join ', ')"
    Note "Le worker n'a PAS le droit d'ajouter le marqueur lui-meme : cela remonte a le propriétaire."
    Sortir "DESTRUCTIF_REFUSE" 5
}

# ---- PORTE 5 : la photo avant ----------------------------------------
#  La photo se prend en DEUX temps. La ruse xpath/query_to_xml d'une seule
#  requete rendait UNE ligne au lieu de 79 (mesure du 18.08) : un compteur
#  qui ne compte pas est pire que pas de compteur, puisqu'il rassure.
#  On liste donc les tables, puis on fabrique un UNION ALL explicite -
#  du SQL banal, verifiable, et exact.
function Prendre-Photo {
    $tables = @()
    try {
        $tables = @(Sql "select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by table_name" -Timeout 60 |
                    ForEach-Object { $_.table_name } | Where-Object { $_ })
    } catch { return @() }
    if ($tables.Count -eq 0) { return @() }

    $morceaux = foreach ($t in $tables) {
        $nom = $t -replace '"', '""'
        $lit = $t -replace "'", "''"
        "select '$lit' as table_name, count(*)::bigint as lignes from public.""$nom"""
    }
    try {
        return @(Sql ($morceaux -join " union all ") -Timeout 240)
    } catch {
        return @()
    }
}

$avant = Prendre-Photo
$horo = (Get-Date).ToString("yyyyMMdd-HHmmss")

# Une photo qui ne voit qu'une poignee de tables n'est pas une photo : elle
# laisserait passer une perte sans rien dire. On exige qu'elle couvre au
# moins la moitie des tables connues, sinon on refuse de migrer.
$tablesConnues = 0
try { $tablesConnues = [int](Sql "select count(*)::int as n from information_schema.tables where table_schema='public' and table_type='BASE TABLE'" -Timeout 60).n } catch { }

if ($avant.Count -eq 0 -or ($tablesConnues -gt 0 -and $avant.Count -lt [Math]::Ceiling($tablesConnues / 2))) {
    Note "Porte 5 : photo avant INCOMPLETE ($($avant.Count) tables vues sur $tablesConnues)."
    Note "On ne migre pas en aveugle."
    $jeton = $null
    Sortir "PHOTO_IMPOSSIBLE" 6
}

$fichierAvant = Join-Path $photos "avant-$horo.json"
$avant | ConvertTo-Json -Depth 3 | Out-File $fichierAvant -Encoding utf8
$total = 0
foreach ($t in $avant) { $total += [int64]$t.lignes }
Note "Porte 5 : photo avant - $($avant.Count) tables sur $tablesConnues, $total lignes au total."

if ($DryRun) {
    $jeton = $null
    Note "A BLANC : $($enAttente.Count) migration(s) seraient appliquee(s). Rien n'a ete fait."
    Sortir "DRYRUN_PRET" 0
}

# ---- PORTE 6 : application, une migration = une transaction ----------
$faites = 0
foreach ($f in $enAttente) {
    $version = ($f.Name -replace '^(\d{14}).*', '$1')
    # -Encoding UTF8 : sans BOM, PS 5.1 lirait le fichier en ANSI et les
    # commentaires accentues partiraient en mojibake dans le registre.
    $sql = Get-Content $f.FullName -Raw -Encoding UTF8
    $sqlEchappe = $sql -replace "'", "''"

    # ---- GARDE DES DROITS ---------------------------------------------
    #  Une migration qui touche RLS ou les privileges peut rendre
    #  l'application AVEUGLE sans rien casser de visible cote base : les
    #  tables sont intactes, les lignes aussi, et l'ecran est vide.
    #  La photo des lignes ne verrait rien. On verifie donc, DANS LA MEME
    #  TRANSACTION, que le role applicatif peut encore lire chaque table
    #  touchee. S'il ne peut plus, Postgres leve, et TOUT le fichier est
    #  annule : la production n'aura jamais connu l'etat casse.
    #  Cas reel : app_state_rls.sql retire les droits a `anon` sur
    #  app_state, le coeur de l'application.
    $garde = ""
    if ($sql -match '(?i)row\s+level\s+security|revoke|grant|create\s+policy|drop\s+policy') {
        $touchees = @()
        foreach ($m in [regex]::Matches($sql, '(?i)(?:on|table)\s+public\.([a-z_][a-z0-9_]*)')) {
            $t = $m.Groups[1].Value.ToLower()
            if ($touchees -notcontains $t) { $touchees += $t }
        }
        if ($touchees.Count -gt 0) {
            Note "    migration sensible aux droits -> verification du role applicatif sur : $($touchees -join ', ')"
            #  Deux pieges distincts, deux detections :
            #  - privilege retire -> l'acces LEVE une erreur (catch when others) ;
            #  - politique trop stricte -> aucune erreur, mais le role voit
            #    MOINS de lignes que le proprietaire : l'ecran serait vide en
            #    silence. On compte donc avant/apres bascule de role.
            #  L'extraction attrape parfois des FONCTIONS ou d'autres objets
            #  (mesure du 18.08 16:23 : app_state_ist_lohn est une fonction,
            #  la sonde count(*) a leve 42P01 et annule tout le fichier 5).
            #  Plutot que raffiner la regex, on demande a Postgres lui-meme :
            #  to_regclass rend NULL pour tout ce qui n'est pas une relation,
            #  et la garde ne sonde que ce qui se lit vraiment.
            #  UNE BAISSE ANNONCEE N'EST PLUS UN REFUS, C'EST UNE PROMESSE
            #  VERIFIEE (28.08, defaut n388). La garde refusait TOUTE baisse du
            #  nombre de lignes vues par `authenticated` - ce qui est juste tant
            #  qu'une baisse est un accident, et faux le jour ou une migration
            #  a pour OBJET de fermer une serrure : n388 retire une policy
            #  fantome et fait donc disparaitre, expres, les 9 cles de paie de
            #  la vue d'un role qui n'y a pas droit. Refuser cela, c'est
            #  interdire toute serrure.
            #  Une migration peut donc ANNONCER sa baisse, en clair, dans son
            #  propre fichier :
            #        -- GARDE-DROITS-ERWARTET: app_state -9
            #  La garde devient alors PLUS stricte, pas moins : elle n'accepte
            #  plus « au moins autant », elle exige le compte EXACT. Une cle de
            #  trop qui disparait, ou une de moins, et tout le fichier est
            #  annule comme avant. On ne desarme pas la garde, on lui dit quoi
            #  attendre - et elle verifie.
            $annonces = @{}
            foreach ($m in [regex]::Matches($sql, '(?im)^\s*--\s*GARDE-DROITS-ERWARTET\s*:\s*([a-z_][a-z0-9_]*)\s*([+-]\d+)\s*$')) {
                $annonces[$m.Groups[1].Value.ToLower()] = [int]$m.Groups[2].Value
            }
            if ($annonces.Count -gt 0) {
                Note "    baisse ANNONCEE et donc exigee au compte exact : $(($annonces.GetEnumerator() | ForEach-Object { "$($_.Key) $($_.Value)" }) -join ', ')"
            }
            $lignes = foreach ($t in $touchees) {
                $tq = $t -replace '"', '""'
                if ($annonces.ContainsKey($t)) {
                    $d = $annonces[$t]
                    @"
  if to_regclass('public."$tq"') is not null then
    select count(*) into n_prop from public."$tq";
    set local role authenticated;
    select count(*) into n_app from public."$tq";
    reset role;
    if n_app <> n_prop + ($d) then
      raise exception 'GARDE DROITS : $t annoncait un ecart de $d, authenticated voit % lignes sur % (ecart reel %)', n_app, n_prop, n_app - n_prop;
    end if;
  end if;
"@
                } else {
                    @"
  if to_regclass('public."$tq"') is not null then
    select count(*) into n_prop from public."$tq";
    set local role authenticated;
    select count(*) into n_app from public."$tq";
    reset role;
    if n_app < n_prop then
      raise exception 'GARDE DROITS : authenticated ne voit que % lignes sur % dans $t', n_app, n_prop;
    end if;
  end if;
"@
                }
            }
            $garde = @"

do `$verif`$
declare
  n_prop bigint;
  n_app bigint;
begin
$($lignes -join "`n")
exception when others then
  reset role;
  raise;
end
`$verif`$;
"@
        }
    }

    $paquet = "begin;`n$sql`n$garde`n" +
              "insert into supabase_migrations.schema_migrations(version, name, statements) " +
              "values ('$version', '$($f.Name -replace "'", "''")', array['$sqlEchappe']) " +
              "on conflict (version) do nothing;`n" +
              "commit;"
    Note "  application de $($f.Name)..."
    try {
        Sql $paquet -Timeout 300 | Out-Null
        $faites++
        Note "    OK"
    } catch {
        $d = if ($_.ErrorDetails.Message) { $_.ErrorDetails.Message } else { $_.Exception.Message }
        Note "    ECHEC : $d"
        Note "    Postgres a tout annule pour ce fichier (BEGIN/COMMIT). $faites deja appliquee(s) avant celle-ci."
        $jeton = $null
        Sortir "ECHEC_MIGRATION" 7
    }
}

# ---- PORTE 7 : la photo apres ----------------------------------------
$apres = Prendre-Photo
$pertes = @()
if ($apres.Count -eq 0) {
    $pertes += "PHOTO APRES IMPOSSIBLE - impossible de prouver qu'aucune ligne n'a disparu"
} else {
    foreach ($t in $avant) {
        $n = $apres | Where-Object { $_.table_name -eq $t.table_name } | Select-Object -First 1
        if (-not $n) { $pertes += "$($t.table_name) A DISPARU" }
        elseif ([int64]$n.lignes -lt [int64]$t.lignes) {
            $pertes += "$($t.table_name) : $($t.lignes) -> $($n.lignes)"
        }
    }
}
if ($apres.Count -gt 0) {
    $apres | ConvertTo-Json -Depth 3 | Out-File (Join-Path $photos "apres-$horo.json") -Encoding utf8
}
Get-ChildItem $photos -Filter "*.json" | Sort-Object LastWriteTime -Descending |
    Select-Object -Skip 40 | Remove-Item -Force -ErrorAction SilentlyContinue

$jeton = $null

if ($pertes.Count -gt 0) {
    Note "ALERTE - des lignes ont disparu : $($pertes -join ' ; ')"
    Note "Photos : $photos\avant-$horo.json et apres-$horo.json"
    Sortir "PERTE_DE_DONNEES" 8
}

Note "$faites migration(s) appliquee(s). Aucune ligne perdue."
Note "A PROUVER MAINTENANT A L'ECRAN par le worker : console sans erreur"
Note "PostgREST, aucun 4xx/5xx sur /rest/v1/, trois ecrans de tables"
Note "differentes lus avec de vraies valeurs, montants immobiles."
Sortir "APPLIQUE" 0
