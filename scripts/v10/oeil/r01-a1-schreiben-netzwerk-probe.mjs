// ============================================================
//  V10 · R01 · A1 (LES DROITS DU LIEU) — LE VOLET RÉSEAU, ENFIN JOUÉ.
//
//  Ce que K-0107/K-0120 laissaient OUVERT, verbatim : « une écriture
//  refusée par l'écran mais acceptée par la base est un défaut de
//  sécurité » — et K-0120 le motive : « jamais un PATCH brut sur le
//  blob des 69 salariés réels ».
//
//  DONC CETTE SONDE NE TOUCHE JAMAIS state:lohn (le blob réel). Elle
//  ouvre un troisième chemin, sûr par construction : une clé TOUTE
//  NEUVE, qui n'existe pas encore, mais qui porte le préfixe
//  `state:lohn` — donc `app_state_ist_lohn()` la classe PAIE, la
//  policy la couvre EXACTEMENT comme state:lohn, et aucune donnée
//  réelle n'est en jeu.
//
//  LE GESTE, en cinq temps, avec les VRAIS comptes de rôle (JWT réels,
//  jamais un claim simulé) :
//    1. verwaltung  INSERT  → attendu REFUSÉ (ni lohn.select, ni écran)
//    2. einsatzleiter INSERT → attendu REFUSÉ (lohnauto lecture SEULE)
//    3. lohn        INSERT  → attendu ACCEPTÉ (positif : la porte n'est
//                              pas fermée à tout le monde, seulement aux
//                              rôles sans lohn.select)
//    4. verwaltung + einsatzleiter  UPDATE sur CETTE clé → attendu
//       REFUSÉ (0 ligne touchée) ; relu par `lohn` : valeur INCHANGÉE
//    5. NETTOYAGE : la clé de sonde est effacée par service_role (aucune
//       policy DELETE n'existe pour un client — la même raison pour
//       laquelle personne ne peut l'effacer par erreur non plus).
//
//  CORRIGE LE 03.09.2026 (tick d'adaptation oeil-18 — trois défauts de
//  L'INSTRUMENT, pas de l'application) :
//    · le temps 5 vivait DANS le try, après les temps 4 et 5 : une seule
//      erreur en chemin et la clé de sonde restait POSÉE en production.
//      Il est passé dans un `finally`, gardé par un drapeau posé avant
//      l'INSERT — et un nettoyage raté se CRIE désormais avec le nom
//      exact de la clé à effacer à la main.
//    · aucun appel réseau n'avait de borne : un serveur muet suspendait
//      la sonde sans fin, donc sans verdict, sans fichier, sans
//      nettoyage. Tous passent par `hole()` (20 s).
//    · `clefDesBundles()` lisait `null[1]` quand le bundle changeait de
//      nom : une TypeError nue au lieu d'une phrase.
//
//  Usage : node scripts/v10/oeil/r01-a1-schreiben-netzwerk-probe.mjs
// ============================================================
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const TEST_KEY = "state:lohn-r01-a1-netzwerk-probe";
const MARQUEUR = "r01-a1-netzwerk-probe-" + Date.now();

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const env = readFileSync(join(repo, ".env"), "utf8");
const SB_URL = (env.match(/VITE_SUPABASE_URL\s*=\s*"?(https:\/\/[a-z0-9]+\.supabase\.co)/) || [])[1];
if (!SB_URL) throw new Error("VITE_SUPABASE_URL illisible dans .env");

// 03.09.2026 (tick d'adaptation oeil-18) — TOUT APPEL RÉSEAU PORTE SA BORNE.
// Sans elle, un serveur muet suspendait la sonde SANS FIN : ni verdict, ni
// fichier, ni nettoyage — et la clé de sonde restait posée dans app_state.
const DELAI_MS = 20000;
const hole = (url, opts = {}) => fetch(url, { ...opts, signal: AbortSignal.timeout(DELAI_MS) });

async function clefDesBundles() {
  // 03.09.2026 — les deux `match` pouvaient rendre `null` sans le dire : on
  // lisait alors `null[1]`, une TypeError nue qui n'apprend rien à qui la relit.
  const html = await (await hole("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  if (!m) throw new Error("aucun <script src=/assets/index-*.js> dans la page servie — le bundle a-t-il change de nom ?");
  const js = await (await hole("https://josan-cockpit.de" + m[1])).text();
  const k = js.match(/sb_publishable_[A-Za-z0-9_-]+/);
  if (!k) throw new Error("aucune clef sb_publishable_ dans " + m[1] + " — la clef publiable a-t-elle change de forme ?");
  return k[0];
}

/** Connexion PAR LA PORTE REST (grant_type=password) — aucun navigateur
 *  requis, cette sonde ne clique rien, elle ne parle qu'au réseau. */
async function connecte(mail, pw, clef) {
  const r = await hole(SB_URL + "/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { apikey: clef, "Content-Type": "application/json" },
    body: JSON.stringify({ email: mail, password: pw }),
  });
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error(`connexion ${mail} refusee : HTTP ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return j.access_token;
}

const rest = (jeton, clef, methode, chemin, corps, prefer) => hole(SB_URL + chemin, {
  method: methode,
  headers: {
    apikey: clef, Authorization: "Bearer " + jeton, "Content-Type": "application/json",
    ...(prefer ? { Prefer: prefer } : {}),
  },
  body: corps !== undefined ? JSON.stringify(corps) : undefined,
});

/** Le pont vers le jeton de gestion (sbp_) et la clé service_role — EN
 *  MEMOIRE SEULEMENT, jamais ecrite, jamais imprimee. Meme mecanique
 *  que rollen-konten.mjs : sert UNIQUEMENT au nettoyage final, la ou
 *  aucune policy client n'existe. */
function jetonGestionLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
    { encoding: "utf8" }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
async function serviceKeyLesen(jetonGestion, ref) {
  const r = await hole(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${jetonGestion}` } });
  if (!r.ok) throw new Error(`api-keys: HTTP ${r.status}`);
  const k = (await r.json()).find((x) => x.name === "service_role");
  if (!k || !k.api_key) throw new Error("cle service_role introuvable");
  return k.api_key;
}

const rapport = { am: new Date().toISOString(), cle_de_sonde: TEST_KEY, etapes: {} };
let ok = true;
const dit = (nom, valeur, attendu) => {
  const passe = attendu === undefined ? true : attendu;
  ok = ok && passe;
  rapport.etapes[nom] = valeur;
  console.log(`  ${passe ? "VERT" : "ROUGE"} · ${nom} :: ${JSON.stringify(valeur).slice(0, 220)}`);
};

// 03.09.2026 (tick oeil-18) — CES TROIS-LÀ VIVENT HORS DU try : le `finally`
// qui efface la clé de sonde en a besoin, et il doit s'exécuter MÊME quand
// l'étape 4 ou 5 meurt en chemin (voir le bloc de nettoyage plus bas).
let clef = null;
const jetons = {};
let cleInseree = false;

try {
  const pw = geheimnis();
  clef = await clefDesBundles();
  console.log("clef publiable (bundle servi) : " + clef.slice(0, 24) + "…");

  const konto = (drole) => ROLLEN.find((r) => r.drole === drole);
  for (const drole of ["verwaltung", "einsatzleiter", "lohn"]) {
    jetons[drole] = await connecte(konto(drole).mail, pw, clef);
  }
  console.log("les trois comptes de role sont connectes (JWT reels, porte REST).");

  // ---------- 1 & 2 : INSERT refuse aux roles sans lohn.select ----------
  for (const drole of ["verwaltung", "einsatzleiter"]) {
    const r = await rest(jetons[drole], clef, "POST", "/rest/v1/app_state",
      { key: TEST_KEY, value: JSON.stringify({ marqueur: MARQUEUR, ecrit_par: drole }) },
      "return=representation");
    const corps = await r.text();
    dit(`insert_refuse_${drole}`, { status: r.status, corps: corps.slice(0, 200) },
      r.status === 401 || r.status === 403 || r.status === 409 || /row-level security|permission denied/i.test(corps));
  }

  // ---------- 3 : INSERT accepte au role autorise (positif) ----------
  // Posé AVANT l'appel : si la requête part et que la suite meurt, le
  // `finally` doit quand même aller chercher la ligne.
  cleInseree = true;
  const rInsertLohn = await rest(jetons.lohn, clef, "POST", "/rest/v1/app_state",
    { key: TEST_KEY, value: JSON.stringify({ marqueur: MARQUEUR, ecrit_par: "lohn" }) },
    "return=representation");
  const corpsInsertLohn = await rInsertLohn.text();
  dit("insert_accepte_lohn", { status: rInsertLohn.status, corps: corpsInsertLohn.slice(0, 200) },
    rInsertLohn.status === 201 && /marqueur/.test(corpsInsertLohn));

  // ---------- 4 : UPDATE refuse aux roles sans lohn.select, sur LA MEME clef ----------
  for (const drole of ["verwaltung", "einsatzleiter"]) {
    const r = await rest(jetons[drole], clef, "PATCH",
      "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY),
      { value: JSON.stringify({ marqueur: "DEVRAIT-ETRE-REFUSE", ecrit_par: drole }) },
      "return=representation");
    const corps = await r.text();
    let lignes = null;
    // 03.09.2026 — le catch avalait le corps ET la raison : quand PostgREST
    // répond autre chose qu'un tableau, on veut LIRE quoi.
    let corpsNonTableau = null;
    try { lignes = JSON.parse(corps); } catch (e) { corpsNonTableau = { raison: String(e).slice(0, 120), corps: corps.slice(0, 200) }; }
    dit(`update_refuse_${drole}`, { status: r.status, lignes_touchees: Array.isArray(lignes) ? lignes.length : null, corps_non_tableau: corpsNonTableau },
      Array.isArray(lignes) ? lignes.length === 0 : (r.status === 401 || r.status === 403));
  }

  // ---------- 5 : relecture par le role autorise — valeur INCHANGEE ----------
  const rRelue = await rest(jetons.lohn, clef, "GET",
    "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY) + "&select=value", undefined);
  const zRelue = await rRelue.json();
  const valeurRelue = Array.isArray(zRelue) && zRelue.length ? JSON.parse(zRelue[0].value) : null;
  dit("valeur_inchangee_apres_les_deux_update_refuses", valeurRelue,
    !!valeurRelue && valeurRelue.marqueur === MARQUEUR && valeurRelue.ecrit_par === "lohn");

} catch (e) {
  ok = false;
  rapport.erreur = String(e).slice(0, 400);
  console.log("ERREUR : " + rapport.erreur);
} finally {
  // ---------- LE SOL, RENDU MEME QUAND LA MESURE MEURT (03.09.2026) ----------
  // MESURÉ, pas supposé : le nettoyage vivait DANS le try, APRÈS les étapes 4
  // et 5. Une seule erreur là-haut (réseau coupé, PostgREST muet, jeton
  // expiré) et la clé `state:lohn-r01-a1-netzwerk-probe` restait posée en
  // production — dans la table que la policy de la PAIE couvre. Le nettoyage
  // est le geste qui doit passer EN DERNIER, quoi qu'il arrive : il est donc
  // dans un `finally`, gardé par le drapeau posé avant l'INSERT.
  if (!cleInseree) {
    dit("nettoyage_sans_objet", { motif: "aucun INSERT n'a été tenté par le role lohn" });
  } else {
    try {
      const jetonGestion = jetonGestionLesen();
      const ref = (SB_URL.match(/https:\/\/([a-z0-9]+)\.supabase\.co/) || [])[1];
      const serviceKey = await serviceKeyLesen(jetonGestion, ref);
      const rDel = await hole(SB_URL + "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY), {
        method: "DELETE",
        headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey, Prefer: "return=representation" },
      });
      const corpsDel = await rDel.text();
      dit("nettoyage_cle_de_sonde_effacee", { status: rDel.status, corps: corpsDel.slice(0, 160) }, rDel.ok);
    } catch (e) {
      // JAMAIS silencieux : une clé laissée derrière se crie, avec son nom, pour
      // que la main qui relit sache exactement quoi effacer.
      dit("NETTOYAGE_ECHOUE_CLE_A_EFFACER_A_LA_MAIN", { cle: TEST_KEY, erreur: String(e).slice(0, 200) }, false);
    }

    // Contre-preuve : la cle a bien disparu, relue par le role autorise.
    try {
      if (!clef || !jetons.lohn) throw new Error("pas de session `lohn` : la contre-preuve n'a pas pu être lue");
      const rApresNettoyage = await rest(jetons.lohn, clef, "GET",
        "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY) + "&select=key", undefined);
      const zApres = await rApresNettoyage.json();
      dit("sol_rendu_aucune_ligne_residuelle", { lignes: Array.isArray(zApres) ? zApres.length : null },
        Array.isArray(zApres) && zApres.length === 0);
    } catch (e) {
      dit("sol_rendu_aucune_ligne_residuelle", { erreur: String(e).slice(0, 200) }, false);
    }
  }
}

rapport.verdikt = ok ? "VERT" : "ROUGE";
const ausgabe = join(repo, "docs", "AUTOPILOT", "V10", "R01-A1-NETZWERK-SCHREIBEN-PROBE.json");
writeFileSync(ausgabe, JSON.stringify(rapport, null, 1));
console.log(`\n${rapport.verdikt} · ecrit : docs/AUTOPILOT/V10/R01-A1-NETZWERK-SCHREIBEN-PROBE.json`);
process.exit(ok ? 0 : 1);
