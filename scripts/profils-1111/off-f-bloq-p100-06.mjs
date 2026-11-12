// ============================================================
//  PROFILS 1111 · off-f — SONDE À L'ÉCRAN de la BLOQUANTE P100-06 = P070-01
//  (src/lib/hartNeuLaden.js:26-38 + texte de src/components/FaulerBildschirm.jsx:118-125).
//  Faute déjà routée chez A.l-horsligne (a/l-horsligne-1111) : cette sonde ne la
//  rouvre pas, elle la REJOUE au navigateur sur chaque train.
//  Candidate du train 30 @2a8b95bc09 : /a et /b VERTS (la garde onLine de
//  hartNeuLaden.js:32 y est), /c ROUGE (le texte « Neue Version … » reste).
//
//  Geste (parcours 070 / 100) : GF connectée en ligne, SW actif, repos ;
//  réseau coupé ; menu → un écran jamais ouvert en ligne (chunk absent du
//  cache) ; l'écran propose « Neu laden » ; tap.
//  VERT si : l'écran ne dit pas « Neue Version verfügbar … soeben aktualisiert »
//  hors ligne (2e cause de P100-06, FaulerBildschirm.jsx:118-125) ; après le tap, le cache josan-cockpit-* garde la coquille (« / » ou
//  « /index.html ») ET un onglet neuf, toujours hors ligne, rend l'app (pas une
//  page d'erreur du navigateur).
//
//  node scripts/profils-1111/off-f-bloq-p100-06.mjs [--neu-bauen]   (TZ=UTC)
//  Code 0 = vert, 1 = rouge, 2 = banc cassé. Local seulement.
// ============================================================
import { bauen, servir, welt, navigateur, kontext, anmelden, swBereit, horsLigne, cacheUrls, text, warten, richter, kaputt } from "./off-f-banc.mjs";

const KANDIDATEN = ["Verlauf", "Personal", "Audit-Mappe", "Datencenter", "Papierkorb", "Stammdaten"];

await bauen().catch((e) => kaputt("build", e));
const { server, APP } = await servir();
const { rest } = await welt().catch((e) => kaputt("welt", e));
const browser = await navigateur();
const { urteil, ende } = richter();
const api = { aus: false };
let code = 2;
try {
  const c = await kontext(browser, { APP, rest, taille: 1440, api });
  const page = await c.newPage();
  await anmelden(page, APP, "chefin");
  await swBereit(page);
  await page.reload({ waitUntil: "load" });           // la page passe sous le contrôle du SW
  await warten(15000);                                  // le SW range coquille + fichiers vus
  const vorher = (await cacheUrls(page)).filter((u) => u.startsWith("josan-cockpit-"));
  console.log(`cache avant : ${vorher.length} fichiers`);
  await horsLigne(c, api, true);
  let neuLaden = null, gewaehlt = null;
  for (const name of KANDIDATEN) {
    const ziel = page.getByRole("button", { name, exact: true }).or(page.getByRole("link", { name, exact: true })).first();
    if (!(await ziel.count())) continue;
    await ziel.click().catch(() => {});
    await warten(4000);
    const k = page.getByRole("button", { name: /Neu laden/ }).first();
    if (await k.count()) { neuLaden = k; gewaehlt = name; break; }
  }
  if (!neuLaden) kaputt("geste", "aucun écran hors ligne ne propose « Neu laden » (" + KANDIDATEN.join(", ") + ")");
  const hinweis = await page.locator(".hint", { has: page.getByRole("button", { name: /Neu laden/ }) }).first().innerText().catch(() => "");
  console.log(`écran « ${gewaehlt} » hors ligne : ${hinweis.replace(/\s+/g, " ").slice(0, 200)}`);
  urteil("P100-06/c", !/Neue Version|soeben aktualisiert/i.test(hinweis), `hors ligne, l'écran ne prétend pas à une nouvelle version (FaulerBildschirm.jsx:118-125) : « ${hinweis.replace(/\s+/g, " ").slice(0, 90)} »`);
  await neuLaden.click();
  await warten(4000);
  const nachher = (await cacheUrls(page).catch(() => [])).filter((u) => u.startsWith("josan-cockpit-"));
  const schale = nachher.some((u) => / \/(index\.html)?$/.test(u));
  urteil("P100-06/a", schale && nachher.length > 0, `après « Neu laden » hors ligne, cache ${nachher.length}/${vorher.length} fichiers, coquille ${schale ? "présente" : "ABSENTE"}`);
  const p2 = await c.newPage();
  const r = await p2.goto(APP, { waitUntil: "load", timeout: 20000 }).then(() => "ok", (e) => String(e.message).split("\n")[0]);
  const t2 = r === "ok" ? await text(p2).catch(() => "") : "";
  const lebt = r === "ok" && (await p2.locator("#root, #boot0").count()) > 0;
  urteil("P100-06/b", lebt, `onglet neuf hors ligne : ${r === "ok" ? (lebt ? "l'app" : "page sans app : " + t2.slice(0, 80)) : r}`);
  code = ende();
} catch (e) { console.error("BANK KAPUTT (lauf):", e.message); code = 2; }
await browser.close(); server.close();
process.exit(code);
