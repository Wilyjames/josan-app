// ============================================================
//  SIM5-2026-10-21 · LOT 0 · POINT C — LE MOT DE PASSE DE CAMPAGNE SUR UN
//  COMPTE MA QUI EXISTE DÉJÀ.
//
//  Le scénario (S002) crée les comptes des 5 MA PAR L'INTERFACE : invitation
//  depuis la fiche, Team & Rollen (supabase/functions/admin-accounts,
//  action "invite"). Sur le staging, pour une adresse @josan-test.invalid,
//  l'Edge Function n'envoie AUCUN courriel (generateLink,
//  JOSAN_EINLADUNG_OHNE_MAIL) : le compte Auth existe, mais personne n'a
//  cliqué un lien (il n'y en a pas) pour lui donner un mot de passe. Ce
//  script pose APRÈS COUP le même mot de passe de campagne que les comptes
//  de rôle (scripts/v10/oeil/rollen-konten.mjs, coffre DPAPI, 24.09 : repli
//  JOSAN_V10_KAMPAGNE_PASSWORT) sur un compte p-sim5-m0[1-5] QUI EXISTE DÉJÀ
//  sur le projet STAGING — jamais la production, jamais un autre compte,
//  jamais une création.
//
//  LE MÉCANISME, LU DANS rollen-konten.mjs (lignes 255-291, 315-319) ET
//  RÉUTILISÉ TEL QUEL — jeton de gestion sbp_ (coffre Windows, par
//  scripts/v10/balayage/jeton-lesen.ps1), ref du projet lu dans .env,
//  clé service_role obtenue EN MÉMOIRE via l'API de gestion Supabase
//  (api.supabase.com/v1/projects/<ref>/api-keys), puis l'API Admin Auth du
//  projet (`PATCH /auth/v1/admin/users/<uid>` avec `{ password }`) — jamais
//  affichée, jamais écrite, jamais passée en argument de ligne de commande
//  ni dans un page.evaluate (consigne de la mission).
//
//  CE QUE CE SCRIPT REFUSE, NOMMÉMENT, ET NE FAIT JAMAIS :
//    · toute adresse qui n'est pas p-sim5-m0[1-5]@josan-test.invalid ;
//    · toute cible qui n'est pas --staging (pas de --prod : ce script n'a
//      PAS l'option, contrairement à rollen-konten.mjs — une seule cible
//      possible réduit le risque du 08.10, « --help ECRIT LA PRODUCTION ») ;
//    · un compte qui n'existe pas encore (il refuse, il ne le crée pas :
//      c'est S002, par l'interface, qui crée) ;
//    · d'imprimer, d'écrire ou de journaliser le secret sous quelque forme
//      que ce soit — même sa longueur.
//
//  Usage :
//    node ma-passwort.mjs --staging --comptes p-sim5-m01,p-sim5-m02   (pose le mot de passe)
//    node ma-passwort.mjs --staging --comptes p-sim5-m01 --trocken    (dit seulement ce qui SERAIT fait)
//    node ma-passwort.mjs --help                                      (usage, rien n'est fait)
//  Sans --comptes : les cinq p-sim5-m01..m05. Code de sortie : 0 si tout posé
//  (ou tout vérifié en --trocken), 1 si un refus NOMMÉ porte sur au moins un
//  compte demandé, 2 sur une erreur d'infrastructure (jeton, clé, réseau).
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";

const ICI = dirname(fileURLToPath(import.meta.url));
// RUN = .../SIM5-2026-10-21 ; REPO = racine de l'arbre de campagne.
const REPO = join(ICI, "..", "..", "..", "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const DOMAINE = "josan-test.invalid";
const PATTERN_MA = /^p-sim5-m0[1-5]$/;

export const OPTIONEN = ["--staging", "--comptes", "--trocken", "--help", "-h"];

/** L'adresse est-elle un compte MA de CETTE campagne ? Rend la partie locale
 *  normalisée, ou lève un refus NOMMÉ (jamais une création silencieuse pour
 *  une autre forme d'adresse). */
export function compteMaPruefen(adresse) {
  const a = String(adresse || "").trim().toLowerCase();
  const m = /^([a-z0-9._-]+)@([a-z0-9.-]+)$/.exec(a);
  if (!m) throw new Error(`REFUS · adresse illisible : « ${adresse} »`);
  const [, local, domaine] = m;
  if (domaine !== DOMAINE) throw new Error(`REFUS · domaine « ${domaine} » : seul @${DOMAINE} est permis à ce script`);
  if (!PATTERN_MA.test(local)) throw new Error(`REFUS · « ${local}@${domaine} » n'est pas un compte MA de la campagne SIM5 (seuls p-sim5-m01 .. p-sim5-m05 sont permis)`);
  return local;
}

/** La cible : refuse tout ce qui n'est pas --staging explicite (jamais de
 *  cible par défaut — mémoire du 08.10, « --help écrit la production »). */
export function ciblePruefen(argv) {
  const opts = argv.filter((a) => a.startsWith("-"));
  if (opts.includes("--help") || opts.includes("-h")) return { hilfe: true };
  const inconnue = opts.filter((a) => !OPTIONEN.includes(a) && a !== "--comptes");
  if (inconnue.length) return { refus: `option inconnue : ${inconnue.join(" ")}` };
  if (!opts.includes("--staging")) return { refus: "aucune cible : ce script n'écrit QUE --staging (pas de --prod ici) ; l'écrire explicitement" };
  return { ok: true };
}

/** Les comptes demandés, chacun vérifié par `compteMaPruefen` — un seul
 *  compte refusé ne doit pas empêcher de NOMMER les autres, mais le
 *  programme ne continue qu'avec les comptes valides. */
export function comptesDemandes(spec) {
  const bruts = spec ? spec.split(",").map((s) => s.trim()).filter(Boolean) : ["p-sim5-m01", "p-sim5-m02", "p-sim5-m03", "p-sim5-m04", "p-sim5-m05"];
  const ok = [], refus = [];
  for (const b of bruts) {
    const adresse = b.includes("@") ? b : `${b}@${DOMAINE}`;
    try { ok.push(compteMaPruefen(adresse)); } catch (e) { refus.push({ compte: b, grund: e.message }); }
  }
  return { ok, refus };
}

function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(REPO, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
    { encoding: "utf8" }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}

/** Le ref du projet STAGING, lu dans .env — jamais imprimé. */
function refStaging() {
  const env = readFileSync(join(REPO, ".env"), "utf8");
  const m = env.match(/VITE_SUPABASE_URL_STAGING\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (!m) throw new Error("ref du projet STAGING introuvable dans .env (VITE_SUPABASE_URL_STAGING)");
  return m[1];
}

async function serviceKey(jeton, ref) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${jeton}` } });
  if (!r.ok) throw new Error(`api-keys: HTTP ${r.status}`);
  const liste = await r.json();
  if (!Array.isArray(liste)) throw new Error(`api-keys: réponse inattendue (${typeof liste})`);
  const k = liste.find((x) => x.name === "service_role");
  if (!k || !k.api_key) throw new Error("clé service_role introuvable");
  return k.api_key;
}

/** Le mot de passe de campagne — coffre DPAPI d'abord, repli
 *  JOSAN_V10_KAMPAGNE_PASSWORT (même doctrine que vt2609-profile.mjs). Ne
 *  rend le secret qu'en mémoire ; l'appelant ne l'imprime ni ne l'écrit. */
function geheimnis() {
  const ausUmgebung = String(process.env.JOSAN_V10_KAMPAGNE_PASSWORT || "").trim();
  if (ausUmgebung) return ausUmgebung;
  if (!existsSync(COFFRE)) throw new Error(`coffre de campagne absent (${COFFRE}) et JOSAN_V10_KAMPAGNE_PASSWORT non posée : mot de passe introuvable`);
  const lire = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!lire) throw new Error(`coffre de campagne (${COFFRE}) lu vide`);
  return lire;
}

const auth = (url, key, methode, corps) => fetch(url, {
  method: methode,
  headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: corps ? JSON.stringify(corps) : undefined,
});

/** Trouve l'UID d'une adresse @josan-test.invalid dans auth.users (pagination
 *  bornée à 20 pages de 1000, même garde que rollen-konten.mjs). Rend null
 *  si le compte n'existe pas — CE SCRIPT NE LE CRÉE JAMAIS. */
async function uidDeAdresse(base, key, adresse) {
  for (let page = 1; page <= 20; page++) {
    const r = await auth(`${base}/auth/v1/admin/users?page=${page}&per_page=1000`, key, "GET");
    if (!r.ok) throw new Error(`liste des comptes (page ${page}) : HTTP ${r.status}`);
    const users = (await r.json()).users || [];
    const u = users.find((x) => String(x.email || "").toLowerCase() === adresse);
    if (u) return u.id;
    if (users.length < 1000) break;
  }
  return null;
}

/** Pose le mot de passe de campagne sur UN compte MA existant du staging.
 *  Rend { compte, pose, grund }. `trocken` : ne PATCH rien, dit seulement ce
 *  qui serait fait (et si le compte existe). */
export async function poserMotDePasse(local, { base, key, pw, trocken = false } = {}) {
  const adresse = `${local}@${DOMAINE}`;
  const uid = await uidDeAdresse(base, key, adresse);
  if (!uid) return { compte: local, pose: false, grund: `REFUS · ${adresse} n'existe pas encore sur ce projet : S002 (invitation par l'interface) doit créer le compte d'abord — ce script ne crée rien` };
  if (trocken) return { compte: local, pose: false, grund: `à vide : ${adresse} existe (uid lu, jamais imprimé) ; --trocken ne POSE rien` };
  // MESURE DU 21.10 AU SOIR (S1, chapitre 1, S004) : poser le mot de passe
  // SEUL laisse le compte « email_confirmed_at » absent (l'invitation sans
  // mail, par generateLink, ne confirme jamais l'adresse) — la connexion
  // réelle refuse alors avec « Dieses Konto ist noch nicht aktiviert »,
  // MÊME avec le bon mot de passe : ce n'est pas un refus d'identifiants,
  // c'est Supabase Auth qui bloque un compte non confirmé. On confirme donc
  // ICI, dans le même geste administratif que la pose du mot de passe
  // (`email_confirm: true`), jamais ailleurs : ce script ne crée toujours
  // aucun compte, il ne fait qu'achever celui que S002 a créé par
  // l'interface.
  const r = await auth(`${base}/auth/v1/admin/users/${uid}`, key, "PUT", { password: pw, email_confirm: true });
  if (!r.ok) return { compte: local, pose: false, grund: `REFUS · pose refusée par l'API (HTTP ${r.status})` };
  return { compte: local, pose: true, grund: "mot de passe de campagne posé, compte confirmé (email_confirm)" };
}

async function main(argv) {
  const cible = ciblePruefen(argv);
  if (cible.hilfe) {
    console.log("usage : node ma-passwort.mjs --staging [--comptes p-sim5-m01,p-sim5-m02] [--trocken]\n"
      + "  --staging   seule cible permise (pas de --prod)\n"
      + "  --comptes   sous-ensemble de p-sim5-m01..m05 (défaut : les cinq)\n"
      + "  --trocken   ne pose rien, dit seulement ce qui existe\nRien n'a été fait.");
    return 0;
  }
  if (cible.refus) { console.log(`REFUS · ${cible.refus}. Rien n'a été fait.`); return 2; }
  const spec = (() => { const i = argv.indexOf("--comptes"); return i >= 0 ? argv[i + 1] : null; })();
  const { ok: comptes, refus: refusAdresses } = comptesDemandes(spec);
  for (const r of refusAdresses) console.log(`REFUS · ${r.compte} : ${r.grund}`);
  if (!comptes.length) { console.log("Aucun compte valide demandé. Rien n'a été fait."); return refusAdresses.length ? 1 : 0; }
  const trocken = argv.includes("--trocken");

  const jeton = jetonLesen();
  const ref = refStaging();
  console.log(`cible STAGING · projet ${ref.slice(0, 4)}…${trocken ? " (à vide : --trocken)" : ""}`);
  const key = await serviceKey(jeton, ref);
  const base = `https://${ref}.supabase.co`;
  const pw = trocken ? null : geheimnis();

  let fehler = 0;
  for (const local of comptes) {
    const r = await poserMotDePasse(local, { base, key, pw, trocken });
    console.log(`${r.pose ? "ok    " : "ROUGE "} ${local}@${DOMAINE} — ${r.grund}`);
    if (!r.pose && !trocken) fehler++;
    if (!r.pose && trocken && r.grund.startsWith("REFUS")) fehler++;
  }
  return fehler ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((code) => process.exit(code))
    .catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(2); });
}
