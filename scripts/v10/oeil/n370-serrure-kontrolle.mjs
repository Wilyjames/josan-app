// ============================================================
//  V10 · n°370 — LA SERRURE DE LA PAIE TIENT-ELLE VRAIMENT ?
//
//  La sonde N370 a mesuré que `p-rolle-verwaltung` lit `state:lohnsaetze`
//  alors que la serrure du 13.08 couvre `state:lohn%`. Deux explications
//  s'excluent, et on ne choisit pas entre elles par le raisonnement :
//
//   (a) la clé neuve échapperait au LIKE — impossible à l'œil, mais ça se
//       vérifie en interrogeant la fonction elle-même ;
//   (b) la serrure ne tient pour PERSONNE, parce que le JETON de ces
//       comptes ne porte pas le rôle que `authorize()` interroge. Alors
//       le défaut ne serait pas dans la clé neuve : il serait dans la
//       serrure du 13.08, et il daterait de ce jour-là.
//
//  Le TÉMOIN qui tranche : `state:lohn`, verrouillé depuis le 13.08. Si
//  `verwaltung` le lit aussi, la serrure ne tient pour personne.
//
//  Elle NE FAIT QUE LIRE. Usage : node scripts/v10/oeil/n370-serrure-kontrolle.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// Les clés que la serrure du 13.08 dit couvrir, plus la neuve, plus un
// TÉMOIN NÉGATIF (`state:material`) qui doit rester lisible par tout le monde.
// 03.09 (tick d'ADAPTATION oeil-15) — l'en-tête annonçait « les huit clés » et
// la liste en portait sept : un en-tête qui raconte un état disparu se met à
// jour. Et deux migrations posées le 02.09 changent ce qu'il faut interroger :
//   · 20260902180000 — `verwaltung` gagne le DROIT D'ÉCRIRE `state:verwaltung` ;
//   · 20260902190000 — l'Einsatzleitung LIT la paie.
// `state:verwaltung` entre donc dans les clés lues : c'est le témoin qui dira
// si la serrure neuve tient, et pour qui.
const CLES = ["state:lohn", "state:lohnabschluss", "state:nachweis", "state:buero",
  "state:lohnsaetze", "state:verwaltung", "state:material", "app:stammdaten"];
const NUR = ["verwaltung", "lohn", "einsatzleiter"];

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

async function clefDesBundles() {
  const html = await (await fetch("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  const js = await (await fetch("https://josan-cockpit.de" + m[1])).text();
  return js.match(/sb_publishable_[A-Za-z0-9_-]+/)[0];
}

const pw = geheimnis();
const clef = await clefDesBundles();
const nav = await puppeteer.launch({ executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1280, height: 900 } });

const rapport = { am: new Date().toISOString(), rollen: {} };
try {
  for (const r of ROLLEN.filter((x) => NUR.includes(x.drole))) {
    const ctx = await nav.createBrowserContext();
    const page = await ctx.newPage();
    try {
      await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
      await new Promise((s) => setTimeout(s, 2500));
      await page.focus("input[type=email]"); await page.keyboard.sendCharacter(r.mail);
      await page.focus("input[type=password]"); await page.keyboard.sendCharacter(pw);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      let dedans = false;
      for (let i = 0; i < 25 && !dedans; i++) {
        await new Promise((s) => setTimeout(s, 900));
        dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
      }
      if (!dedans) { rapport.rollen[r.drole] = { fehler: "connexion refusee" }; await ctx.close(); continue; }
      const befund = await page.evaluate(async (cles, sbUrl, apikey) => {
        let jeton = null;
        for (let i = 0; i < localStorage.length; i++) {
          const c = localStorage.key(i);
          if (!/^sb-.*-auth-token$/.test(c)) continue;
          try { jeton = JSON.parse(localStorage.getItem(c)).access_token; } catch { /* pas une session */ }
        }
        // LES CLAIMS DU JETON, en clair : c'est ce que `authorize()` interroge.
        let claims = null;
        try {
          const p = JSON.parse(atob(jeton.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
          claims = { user_role: p.user_role ?? null, user_roles: p.user_roles ?? null, role: p.role ?? null };
        } catch (e) { claims = { fehler: String(e).slice(0, 80) }; }
        const lesen = {};
        for (const k of cles) {
          try {
            const rep = await fetch(sbUrl + "/rest/v1/app_state?key=eq." + encodeURIComponent(k) + "&select=key",
              { headers: { apikey, Authorization: "Bearer " + jeton } });
            const j = await rep.json();
            lesen[k] = { status: rep.status, zeilen: Array.isArray(j) ? j.length : null };
          } catch (e) { lesen[k] = { fehler: String(e).slice(0, 100) }; }
        }
        // Et ce que la base répond quand on lui pose la question directement.
        let funktionen = null;
        try {
          const a = await fetch(sbUrl + "/rest/v1/rpc/app_state_ist_lohn",
            { method: "POST", headers: { apikey, Authorization: "Bearer " + jeton, "Content-Type": "application/json" },
              body: JSON.stringify({ p_key: "state:lohnsaetze" }) });
          const b = await fetch(sbUrl + "/rest/v1/rpc/authorize",
            { method: "POST", headers: { apikey, Authorization: "Bearer " + jeton, "Content-Type": "application/json" },
              body: JSON.stringify({ p_permission: "lohn.select" }) });
          funktionen = { ist_lohn_state_lohnsaetze: { status: a.status, wert: await a.text() },
                         authorize_lohn_select: { status: b.status, wert: await b.text() } };
        } catch (e) { funktionen = { fehler: String(e).slice(0, 100) }; }
        return { claims, lesen, funktionen };
      }, CLES, SB_URL, clef);
      rapport.rollen[r.drole] = befund;
      console.log(`\n  ${r.drole}  claims: ${JSON.stringify(befund.claims)}`);
      for (const k of CLES) console.log(`      ${k.padEnd(22)} ${befund.lesen[k].status} · ${befund.lesen[k].zeilen} ligne(s)`);
      console.log(`      app_state_ist_lohn('state:lohnsaetze') → ${JSON.stringify(befund.funktionen.ist_lohn_state_lohnsaetze)}`);
      console.log(`      authorize('lohn.select')               → ${JSON.stringify(befund.funktionen.authorize_lohn_select)}`);
    } catch (e) { rapport.rollen[r.drole] = { fehler: String(e).slice(0, 160) }; }
    await ctx.close().catch((e) => console.log("fermeture du contexte : " + String(e).slice(0, 90)));
  }
} catch (e) {
  // 03.09 — CE QU'ON A MESURÉ S'ÉCRIT MÊME QUAND LA VOLÉE CASSE. Une panne
  // hors du `try` intérieur (createBrowserContext, newPage) emportait tout le
  // rapport : les rôles déjà mesurés disparaissaient avec elle, et le tick
  // suivant repartait de zéro.
  rapport.fehler = String((e && e.message) || e).slice(0, 300);
  console.log("ERREUR : " + rapport.fehler);
} finally {
  await nav.close().catch((e) => console.log("fermeture de Chrome : " + String(e).slice(0, 90)));
}

writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "N370-SERRURE-KONTROLLE.json"), JSON.stringify(rapport, null, 1));
console.log("\necrit : docs/AUTOPILOT/V10/N370-SERRURE-KONTROLLE.json");
