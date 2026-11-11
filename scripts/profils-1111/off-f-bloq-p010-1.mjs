// ============================================================
//  PROFILS 1111 · off-f — SONDE À L'ÉCRAN de la BLOQUANTE P010-1 = P100-07 = P060-F1
//  (src/lib/startWache.js:43, appelée par src/components/StartWache.jsx → AuthGate).
//  Faute déjà routée chez A.l-horsligne (a/l-horsligne-1111, 854eb12723) : cette
//  sonde ne la rouvre pas, elle la REJOUE au navigateur sur chaque train.
//
//  Geste (parcours 100) : un profil connecté en ligne, SW actif ; réseau coupé ;
//  un 2e onglet de l'app est ouvert (= la PWA rouverte sans réseau) ; 14 s.
//  VERT si, pour chaque profil : aucun des deux onglets ne montre le formulaire
//  de connexion ni « Deine Sitzung ist abgelaufen », et le jeton de session
//  (localStorage sb-*-auth-token) est toujours là.
//
//  node scripts/profils-1111/off-f-bloq-p010-1.mjs [--neu-bauen] [--profil mitarbeiter,chefin]   (TZ=UTC)
//  Code 0 = vert, 1 = rouge, 2 = banc cassé. Local seulement.
// ============================================================
import { bauen, servir, welt, navigateur, kontext, anmelden, swBereit, horsLigne, text, warten, richter, kaputt } from "./off-f-banc.mjs";

const arg = process.argv.indexOf("--profil");
const PROFILE = (arg > 0 ? process.argv[arg + 1] : "mitarbeiter,chefin").split(",");

await bauen().catch((e) => kaputt("build", e));
const { server, APP } = await servir();
const { rest } = await welt().catch((e) => kaputt("welt", e));
const browser = await navigateur();
const { urteil, ende } = richter();
let code = 2;
const draussen = async (p) => ({
  formular: (await p.locator("input[type=password]").count()) > 0,
  abgelaufen: /Sitzung ist abgelaufen/i.test(await text(p).catch(() => "")),
  jeton: await p.evaluate(() => Object.keys(localStorage).some((k) => /^sb-.*-auth-token$/.test(k))).catch(() => null),
});
try {
  for (const drole of PROFILE) {
    const api = { aus: false };
    const c = await kontext(browser, { APP, rest, taille: drole === "mitarbeiter" ? 390 : 1440, api });
    const a = await c.newPage();
    await anmelden(a, APP, drole);
    await swBereit(a);
    await a.reload({ waitUntil: "load" });
    await warten(8000);
    const s0 = await draussen(a);
    if (s0.jeton !== true || s0.formular) kaputt("témoin", `${drole} en ligne : jeton ${s0.jeton}, formulaire ${s0.formular}`);
    await horsLigne(c, api, true);
    const b = await c.newPage();
    await b.goto(APP, { waitUntil: "load", timeout: 30000 }).catch((e) => kaputt("onglet B", e));
    await warten(14000);                       // la garde de démarrage parle à 8 s
    const sa = await draussen(a), sb = await draussen(b);
    const gut = (s) => !s.formular && !s.abgelaufen && s.jeton !== false;
    urteil(`P010-1/${drole}/onglet-B`, gut(sb), `PWA rouverte hors ligne : formulaire ${sb.formular}, « abgelaufen » ${sb.abgelaufen}, jeton ${sb.jeton}`);
    urteil(`P010-1/${drole}/onglet-A`, gut(sa), `onglet qui marchait : formulaire ${sa.formular}, « abgelaufen » ${sa.abgelaufen}, jeton ${sa.jeton}`);
    await c.close();
  }
  code = ende();
} catch (e) { console.error("BANK KAPUTT (lauf):", e.message); code = 2; }
await browser.close(); server.close();
process.exit(code);
