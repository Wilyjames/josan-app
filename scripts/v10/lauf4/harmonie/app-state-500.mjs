// ============================================================
//  LE 500 SUR GET /rest/v1/app_state — reproduit en LECTURE SEULE.
//
//  Trouvé dans les mesures d'harmonie : six fois, sur bestaetigungen,
//  schulungen et urlaubverw, aux quatre largeurs, par intermittence. Ni CSS ni
//  texte : le serveur refuse une lecture que l'écran demande.
//
//  Ici on ne mesure plus la page : on écoute le réseau. Pour chaque réponse
//  >= 400 on relève la CLÉ demandée (le filtre `key=` de la query) et le CORPS
//  de l'erreur, qui nomme souvent la cause (timeout, statement trop gros, RLS).
//  Garde posée : aucune écriture ne part. Trois vues, deux tours, pour voir si
//  l'intermittence suit la vue ou la fois.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";

const W = "C:/Users/wilfr/josan-app/.claude/worktrees/clever-gates-270b7a";
const seite = await import("file:///" + W + "/scripts/v10/lauf4/ecran/seite.mjs");
const { uhrQuelle, versatzFuer } = await import("file:///" + W + "/scripts/v10/lauf4/ecran/uhr.mjs");
const BASE = "http://lauf4.staging.localhost:4609";
const ETAT = "C:/Users/wilfr/JosanV10/lauf4-state/p-rolle-master.json";
const AVEC_DIAGNOSE = process.argv.includes("--par-diagnose");
// La preuve A/B : les trois memes vues, une fois SANS passer par diagnose,
// une fois EN passant par elle. Si le 500 ne vient qu au second essai, c est
// diagnose qui demande la lecture et sa reponse tardive qui retombe ailleurs.
const VUES = AVEC_DIAGNOSE ? ["diagnose", "stamm", "dokumente", "schulungen", "urlaubverw", "bestaetigungen"] : ["bestaetigungen", "schulungen", "urlaubverw"];
const TOURS = Number((process.argv.includes("--tours") && process.argv[process.argv.indexOf("--tours") + 1]) || 2);

const releve = [];
const bloquees = [];
let nav = null;
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await nav.newContext({ storageState: ETAT, viewport: { width: 1366, height: 768 }, locale: "de-DE" });
  await ctx.addInitScript(uhrQuelle(versatzFuer("2026-11-26T05:40")));
  await ctx.addInitScript(seite.TOAST_QUELLE);
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const sans = r.url().replace(/\?.*/, "");
    if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(r.url())) return route.continue();
    if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
    bloquees.push(r.method() + " " + sans.replace(/^https:\/\/[^/]+/, ""));
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();

  let vueCourante = "(demarrage)";
  let tourCourant = 0;
  page.on("response", async (r) => {
    if (r.status() < 400) return;
    const u = r.url();
    // La clé demandée vit dans la query : key=eq.state:xyz ou key=in.(…).
    const q = u.includes("?") ? u.slice(u.indexOf("?") + 1) : "";
    const cle = (q.match(/key=([^&]*)/) || [])[1] || "(pas de filtre key)";
    let corps = "";
    try { corps = (await r.text()).slice(0, 400); } catch (e) { corps = "(corps illisible : " + e.message + ")"; }
    releve.push({
      tour: tourCourant, vue: vueCourante, code: r.status(), methode: r.request().method(),
      chemin: u.replace(/\?.*/, "").replace(/^https:\/\/[^/]+/, ""),
      cle: decodeURIComponent(cle).slice(0, 160),
      query_len: q.length,
      corps,
      type: r.headers()["content-type"] || "",
    });
  });

  const pose = await seite.ankommen(page, BASE, "/", { timeoutMs: 90000 });
  if (!pose.ok) throw new Error("maison : " + pose.grund);

  for (let t = 1; t <= TOURS; t++) {
    tourCourant = t;
    for (const v of VUES) {
      vueCourante = v;
      const adr = seite.schirmAdresse(v, "2026-12-03");
      await seite.navigieren(page, adr.pfad).catch(() => {});
      await page.waitForTimeout(5000);
      const n = releve.filter((x) => x.tour === t && x.vue === v).length;
      console.log(`tour ${t} · ${v.padEnd(16)} ${n ? n + " reponse(s) en echec" : "rien"}`);
    }
  }

  console.log("\n=== LES REPONSES EN ECHEC ===");
  for (const x of releve) {
    console.log(`[tour ${x.tour}] ${x.vue} · ${x.code} ${x.methode} ${x.chemin} · type=${x.type}`);
    console.log(`    cle demandee : ${x.cle}`);
    console.log(`    longueur de la query : ${x.query_len} caracteres`);
    console.log(`    corps : ${x.corps.replace(/\s+/g, " ")}`);
  }
  console.log("\ntotal=" + releve.length + " | par vue : " + JSON.stringify(VUES.map((v) => v + "=" + releve.filter((x) => x.vue === v).length)));
  writeFileSync("app-state-500.json", JSON.stringify(releve, null, 1) + "\n", "utf8");
} finally {
  if (nav) await nav.close();
  console.log("navigateur ferme");
  console.log("ECRITURES_ABANDONNEES=" + bloquees.length);
}
