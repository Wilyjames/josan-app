// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 (droits) · SONDE DE LECTURE, SANS AUCUNE ÉCRITURE.
//
//  Ouvre UN compte de la ligne S3 (p-rolle-projektmanager, -statistiker,
//  -kraftstoff — jamais un autre), pose la garde réseau du jeu réel, laisse
//  l'app se charger, et RELÈVE PASSIVEMENT :
//
//    · le menu réellement servi (couche 1, DISPO_ALLOW observé) ;
//    · pour chaque clé `app_state` que l'app demande : le statut HTTP, le
//      NOMBRE DE LIGNES rendues et si la valeur est vide — ce qui sépare
//      « lu » (1 ligne) de « refusé par la RLS » (0 ligne, statut 200) ;
//    · les surcharges réellement réglées dans `app:stammdaten.schreibrechte`
//      (le Soll de la couche 2, tel que la Direction l'a posé sur CE monde) ;
//    · les écritures spontanées de l'app (PATCH/POST), à connaître pour ne
//      jamais les confondre avec une mutation métier dans X02.
//
//  AUCUN CLIC D'ÉCRITURE N'EST POSÉ ICI. Les seules écritures visibles sont
//  celles que l'app déclenche d'elle-même au chargement ; elles sont relevées
//  telles quelles, pas provoquées.
//
//  Usage : node scripts/s3/sonde.mjs <p-rolle-xxx> [--sortie <fichier.json>]
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING, COMPTES_S3 } from "./porte-s3.mjs";


const args = process.argv.slice(2);
const konto = args.find((a) => !a.startsWith("--")) || "p-rolle-kraftstoff";
const sortie = (() => { const i = args.indexOf("--sortie"); return i >= 0 ? args[i + 1] : null; })();
const attendre = Number((() => { const i = args.indexOf("--secondes"); return i >= 0 ? args[i + 1] : 18; })());

if (!COMPTES_S3.includes(konto)) {
  console.error(`REFUS : ${konto} n'appartient pas à la ligne S3. Comptes de S3 : ${COMPTES_S3.join(", ")}.`);
  process.exit(2);
}

/** La clé interrogée par une URL PostgREST `?key=eq.<clé>` (décodée). */
/** La valeur d'une ligne `app_state` peut arriver en OBJET ou en CHAÎNE JSON
 *  (mesure du 21.10 : `app:stammdaten` arrive en chaîne). On rend l'objet, ou
 *  `null` si ce n'en est pas un — jamais une chaîne qu'on prendrait pour vide. */
const objetDe = (v) => {
  if (v && typeof v === "object") return v;
  if (typeof v === "string") { try { const o = JSON.parse(v); return o && typeof o === "object" ? o : null; } catch { return null; } }
  return null;
};

const cleDe = (u) => {
  const v = u.searchParams.get("key");
  if (!v) return null;
  return v.startsWith("eq.") ? v.slice(3) : v;
};

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });

const lectures = new Map();   // clé app_state -> { statut, lignes, vide, taille }
const tables = [];            // autres lectures REST (tables dédiées, RPC)
const ecrituresApp = [];      // PATCH/POST/DELETE spontanés de l'app
let stammdaten = null;

try {
  const c = await ouvrirCompteS3(browser, konto);
  const { page, context } = c;

  context.on("response", async (res) => {
    let u;
    try { u = new URL(res.url()); } catch { return; }
    if (!/\.supabase\.co$/.test(u.hostname)) return;
    const m = res.request().method();
    const p = u.pathname;

    if (m !== "GET") {
      if (p.startsWith("/rest/v1/")) ecrituresApp.push({ methode: m, chemin: p, cle: cleDe(u), statut: res.status() });
      return;
    }
    if (p === "/rest/v1/app_state") {
      const cle = cleDe(u);
      const body = await res.json().catch(() => null);
      const lignes = Array.isArray(body) ? body.length : (body == null ? -1 : 1);
      const val = Array.isArray(body) && body[0] ? body[0].value : undefined;
      const rec = {
        statut: res.status(), lignes,
        vide: lignes === 0,
        valeur_nulle: lignes > 0 && (val === null || val === undefined),
        taille: val === undefined ? 0 : JSON.stringify(val ?? null).length,
      };
      if (cle) lectures.set(cle, rec); else tables.push({ chemin: p, requete: u.search.slice(0, 160), statut: res.status(), lignes });
      if (cle === "app:stammdaten" && lignes > 0) stammdaten = objetDe(val);
      return;
    }
    if (p.startsWith("/rest/v1/")) {
      const body = await res.json().catch(() => null);
      tables.push({ chemin: p, requete: u.search.slice(0, 160), statut: res.status(), lignes: Array.isArray(body) ? body.length : (body == null ? -1 : 1) });
    }
  });

  await page.goto(STAGING, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(attendre * 1000);

  const ecran = await page.evaluate(() => {
    const side = document.querySelector(".side, nav.side, aside.side");
    const vues = side ? [...side.querySelectorAll("button[data-view], a[data-view]")]
      .map((b) => b.getAttribute("data-view"))
      .filter((v) => v && !v.startsWith("menue-")) : [];
    return {
      chemin: location.pathname,
      titre: document.title,
      maison: !!side,
      vues_menu: [...new Set(vues)],
      groupes: side ? [...side.querySelectorAll("button[data-view^='menue-gruppe-kopf-']")].map((b) => b.getAttribute("data-view").replace("menue-gruppe-kopf-", "")) : [],
    };
  });

  const profil = await page.evaluate(() => {
    const t = (document.body.innerText || "");
    return { entete: t.slice(0, 200).replace(/\s+/g, " ").trim() };
  });

  const resultat = {
    schema: "sim5-s3-sonde-v1",
    ligne: "S3",
    konto,
    niveau_preuve: "BROWSER_STAGING",
    staging: STAGING,
    releve_le: new Date().toISOString(),
    ecran,
    profil,
    app_state_lectures: Object.fromEntries([...lectures.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
    app_state_lues: [...lectures.entries()].filter(([, r]) => r.lignes > 0).map(([k]) => k).sort(),
    app_state_refusees_ou_absentes: [...lectures.entries()].filter(([, r]) => r.lignes === 0).map(([k]) => k).sort(),
    tables_rest: tables,
    ecritures_spontanees_de_l_app: ecrituresApp,
    stammdaten_schreibrechte: stammdaten && typeof stammdaten === "object" ? (stammdaten.schreibrechte ?? null) : null,
    stammdaten_cles: stammdaten && typeof stammdaten === "object" ? Object.keys(stammdaten).sort() : null,
    stammdaten_lu: stammdaten != null,
  };

  if (sortie) {
    mkdirSync(dirname(sortie), { recursive: true });
    writeFileSync(sortie, JSON.stringify(resultat, null, 1), "utf8");
    console.log(`écrit : ${sortie}`);
  }
  console.log(JSON.stringify({
    konto, chemin: ecran.chemin, maison: ecran.maison,
    vues_menu: ecran.vues_menu,
    lues: resultat.app_state_lues.length, refusees_ou_vides: resultat.app_state_refusees_ou_absentes.length,
    stammdaten_lu: resultat.stammdaten_lu,
    schreibrechte: resultat.stammdaten_schreibrechte,
  }, null, 1));

  await fermerCompteS3(c);
} finally {
  await browser.close().catch(() => {});
}
