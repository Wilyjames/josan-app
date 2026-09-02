// ============================================================
//  V10 · LES COMPTES DE TEST PAR RÔLE (A1 — LES DROITS DU LIEU).
//
//  Ordre de Wilfrid du 28.08 : « ok cree les comptes de test pour les
//  roles ». Ce que ce script débloque : la branche AUTHENTIFIÉE d'A1,
//  restée structurellement bloquée depuis le 27.08 — « qui ouvre le
//  Lohn, qui lit, qui écrit, qui clôture » ne se prouve qu'en jouant
//  CHAQUE rôle à l'écran, et la production ne portait qu'un seul rôle
//  de test (droleListe replie sur ["master"]).
//
//  LES SEPT RÔLES, choisis pour couvrir A1 sur plusieurs Reviere — les
//  cinq d'origine (Lohn, R01) plus deux ajoutés le 28.08 pour R12
//  (Fuhrpark, Wortlaut 23) :
//    · master        Administrator      — voit TOUT, diagnose comprise
//    · chefin        Geschäftsführung   — voit tout SAUF diagnose
//    · lohn          Lohnbuchhaltung    — le métier : lohnauto+lohn+lohnmonat+loehne
//    · einsatzleiter Einsatzleitung     — lohnauto SEUL côté Lohn ; côté Fuhrpark,
//                                          accès (Wortlaut 11) mais LECTURE SEULE
//    · verwaltung    Verwaltung         — témoin négatif : aucune vue de paie
//    · kraftstoff    Kraftstoff         — Fuhrpark ENTIER en LECTURE SEULE (Wortlaut 23)
//    · fuhrpark      Fuhrpark           — le métier : Fuhrpark ENTIER, ÉCRIT
//
//  LE SECRET : un seul mot de passe, tiré au hasard à la création,
//  posé au coffre DPAPI de Windows (%USERPROFILE%\JosanV10\
//  rollen-konten.credential.xml, chiffré pour ce compte Windows seul).
//  Il ne passe JAMAIS par une sortie, un fichier du dépôt, un registre
//  ou git — même doctrine que le coffre du n°181. Un compte déjà
//  présent n'est PAS re-créé ni son mot de passe changé.
//
//  CE QUE CE SCRIPT NE FAIT PAS : toucher un compte réel. Il ne crée et
//  ne modifie que les sept adresses @josan-test.invalid ci-dessous.
//  Ces comptes partent au reset final, comme les P-R01-*.
//
//  Usage : node scripts/v10/oeil/rollen-konten.mjs [--pruefen]
//  Sortie : VERT/ROUGE, et le compte rendu par rôle. Jamais un secret.
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const NUR_PRUEFEN = process.argv.includes("--pruefen");

export const ROLLEN = [
  { drole: "master", mail: "p-rolle-master@josan-test.invalid", was: "Administrator — voit tout, diagnose comprise" },
  { drole: "chefin", mail: "p-rolle-chefin@josan-test.invalid", was: "Geschaeftsfuehrung — tout sauf diagnose" },
  { drole: "lohn", mail: "p-rolle-lohn@josan-test.invalid", was: "Lohnbuchhaltung — le metier de la paie" },
  { drole: "einsatzleiter", mail: "p-rolle-einsatzleiter@josan-test.invalid", was: "Einsatzleitung — lohnauto SEUL" },
  { drole: "verwaltung", mail: "p-rolle-verwaltung@josan-test.invalid", was: "Verwaltung — temoin negatif, aucune vue de paie" },
  { drole: "kraftstoff", mail: "p-rolle-kraftstoff@josan-test.invalid", was: "Kraftstoff — Fuhrpark entier en lecture seule (Wortlaut 23)" },
  { drole: "fuhrpark", mail: "p-rolle-fuhrpark@josan-test.invalid", was: "Fuhrpark — le metier, Fuhrpark entier en ecriture" },
];

// ============================================================
//  q26 / K-1334 — LE COMPTE MITARBEITER DE TEST (Wilfrid, 02.09 : « oui cree »).
//
//  Un compte de role Dispo ne sert a RIEN pour les ecrans du MITARBEITER : sa
//  Kraftstoff-Anfrage, ses propres Antraege, sa semaine se jouent depuis
//  l'autre porte de l'Anmeldung. Faute d'un tel compte, le volet l.238 de
//  RETEST-QUEUE.md (R12) etait injouable — K-0263, K-1380.
//
//  Ce n'est PAS un profil Dispo : `role = 'mitarbeiter'`, `drole = null`, et
//  `mitarbeiter_id` qui pointe le temoin. C'est exactement ce que pose
//  l'action « invite » de l'ecran Stammdaten (src/legacy/App.jsx l.8544),
//  sans courriel envoye a un domaine .invalid qui n'existe pas.
//
//  Le temoin : P-R01-VOLLZEIT (w3a8s42), le plus charge des temoins de
//  campagne — documents, Einsaetze, Nachweis, Urlaubskonto. Si le reset de
//  septembre l'emporte, SEULE cette ligne change : le compte reste, on le
//  repointe.
//
//  Il porte le MEME mot de passe que les comptes de role (un seul coffre,
//  jamais deux secrets a tenir).
// ============================================================
export const MITARBEITER_KONTEN = [
  { mail: "p-rolle-mitarbeiter@josan-test.invalid", mitarbeiterId: "w3a8s42",
    was: "Mitarbeiter de test (q26) — temoin P-R01-VOLLZEIT" },
];

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

/** Le jeton de gestion (sbp_), par le pont process-a-process. */
function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
    { encoding: "utf8" }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}

function refLesen() {
  const env = readFileSync(join(repo, ".env"), "utf8");
  const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (!m) throw new Error("ref projet introuvable dans .env");
  return m[1];
}

/** La cle service_role, EN MEMOIRE SEULEMENT — jamais ecrite, jamais imprimee. */
async function serviceKey(jeton, ref) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${jeton}` } });
  if (!r.ok) throw new Error(`api-keys: HTTP ${r.status}`);
  const k = (await r.json()).find((x) => x.name === "service_role");
  if (!k || !k.api_key) throw new Error("cle service_role introuvable");
  return k.api_key;
}

/** Le mot de passe partage : lu au coffre s'il existe, sinon tire et pose. */
function geheimnis() {
  const lire = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    if (Test-Path '${COFFRE}') {
      $c = Import-Clixml '${COFFRE}'
      $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
      try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
      finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
    }`], { encoding: "utf8" });
  if (lire.trim()) return { pw: lire.trim(), neu: false };

  const pw = "Pv10-" + randomBytes(18).toString("base64url");
  execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $d = Split-Path -Parent '${COFFRE}'
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force $d | Out-Null }
    $s = ConvertTo-SecureString $env:JOSAN_PW_TMP -AsPlainText -Force
    $c = New-Object System.Management.Automation.PSCredential('p-rolle', $s)
    $c | Export-Clixml -Path '${COFFRE}' -Force`],
  { encoding: "utf8", env: { ...process.env, JOSAN_PW_TMP: pw } });
  return { pw, neu: true };
}

const auth = (url, key, methode, corps) => fetch(url, {
  method: methode,
  headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: corps ? JSON.stringify(corps) : undefined,
});

const main = async () => {
  const jeton = jetonLesen();
  const ref = refLesen();
  const key = await serviceKey(jeton, ref);
  const base = `https://${ref}.supabase.co`;

  // Les comptes existants, lus une fois (l'API admin pagine par 1000).
  const rListe = await auth(`${base}/auth/v1/admin/users?per_page=1000`, key, "GET");
  if (!rListe.ok) throw new Error(`liste des comptes: HTTP ${rListe.status}`);
  const vorhanden = new Map(((await rListe.json()).users || []).map((u) => [String(u.email || "").toLowerCase(), u.id]));

  const ALLE = [...ROLLEN, ...MITARBEITER_KONTEN.map((m) => ({ ...m, drole: "mitarbeiter" }))];
  if (NUR_PRUEFEN) {
    for (const r of ALLE) console.log(`  ${vorhanden.has(r.mail) ? "present" : "ABSENT "}  ${r.drole.padEnd(14)} ${r.mail}`);
    const n = ALLE.filter((r) => vorhanden.has(r.mail)).length;
    console.log(`${n === ALLE.length ? "VERT" : "ROUGE"} · ${n}/${ALLE.length} compte(s) present(s).`);
    process.exit(n === ALLE.length ? 0 : 1);
  }

  const { pw, neu } = geheimnis();
  console.log(`coffre : ${neu ? "mot de passe TIRE et pose" : "mot de passe deja pose, reutilise"} (${COFFRE})`);

  let crees = 0, deja = 0;
  for (const r of ROLLEN) {
    let uid = vorhanden.get(r.mail);
    if (uid) { deja += 1; }
    else {
      // email_confirm: le compte est utilisable tout de suite, aucun
      // courriel n'est envoye a un domaine .invalid qui n'existe pas.
      const c = await auth(`${base}/auth/v1/admin/users`, key, "POST",
        { email: r.mail, password: pw, email_confirm: true });
      if (!c.ok) { console.log(`  ROUGE ${r.drole} — creation refusee (HTTP ${c.status}) : ${(await c.text()).slice(0, 160)}`); continue; }
      uid = (await c.json()).id;
      crees += 1;
    }
    // Le profil Dispo, exactement comme l'Edge admin-accounts le pose
    // (role disposition, drole ET droles alignes — coherence multi-profils).
    const p = await auth(`${base}/rest/v1/profiles?on_conflict=id`, key, "POST", {
      id: uid, email: r.mail, role: "disposition", drole: r.drole, droles: [r.drole], aktiv: true,
    });
    // 201 cree, 409 deja la (on repasse alors en PATCH pour aligner le role)
    if (!p.ok) {
      const up = await auth(`${base}/rest/v1/profiles?id=eq.${uid}`, key, "PATCH",
        { role: "disposition", drole: r.drole, droles: [r.drole], aktiv: true });
      if (!up.ok) { console.log(`  ROUGE ${r.drole} — profil non pose (HTTP ${up.status}) : ${(await up.text()).slice(0, 160)}`); continue; }
    }
    console.log(`  ${uid ? "ok   " : "     "} ${r.drole.padEnd(14)} ${r.was}`);
  }

  // ---------- q26 : le(s) compte(s) MITARBEITER, autre porte, autre profil ----------
  for (const m of MITARBEITER_KONTEN) {
    let uid = vorhanden.get(m.mail);
    if (uid) { deja += 1; }
    else {
      const c = await auth(`${base}/auth/v1/admin/users`, key, "POST",
        { email: m.mail, password: pw, email_confirm: true });
      if (!c.ok) { console.log(`  ROUGE mitarbeiter — creation refusee (HTTP ${c.status}) : ${(await c.text()).slice(0, 160)}`); continue; }
      uid = (await c.json()).id;
      crees += 1;
    }
    const profil = { id: uid, email: m.mail, role: "mitarbeiter", drole: null, droles: null, mitarbeiter_id: m.mitarbeiterId, aktiv: true };
    const p = await auth(`${base}/rest/v1/profiles?on_conflict=id`, key, "POST", profil);
    if (!p.ok) {
      const { id, ...ohneId } = profil;
      const up = await auth(`${base}/rest/v1/profiles?id=eq.${uid}`, key, "PATCH", ohneId);
      if (!up.ok) { console.log(`  ROUGE mitarbeiter — profil non pose (HTTP ${up.status}) : ${(await up.text()).slice(0, 160)}`); continue; }
    }
    console.log(`  ok    ${"mitarbeiter".padEnd(14)} ${m.was}`);
  }

  console.log(`VERT · ${crees} compte(s) cree(s), ${deja} deja present(s), ${ROLLEN.length + MITARBEITER_KONTEN.length} compte(s) au total.`);
};

// Le main ne tourne QUE si ce fichier est appele directement. Sans cette
// garde, un simple `import { ROLLEN }` (rollen-probe.mjs le fait) rejouait
// toute la creation de comptes en production — mesure du 28.08, attrape
// au premier usage. Un module qui AGIT a l'import n'est pas un module.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
