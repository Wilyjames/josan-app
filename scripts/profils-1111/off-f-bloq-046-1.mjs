// ============================================================
//  PROFILS 1111 · off-f — SONDE À L'ÉCRAN de la BLOQUANTE 046-1
//  (src/supabase.js l.288 / 353 / 1054-1064 + src/lib/kvEigen.js : course au
//  démarrage, la Verwaltung marquée « lue en part », ses pièces refusées 42501).
//  Faute déjà routée chez A.l-supakv (a/l-supakv-1111) : cette sonde ne la
//  rouvre pas, elle la REJOUE au navigateur sur chaque train.
//
//  Geste (parcours 046) : base où state:verwaltung n'existe pas encore (le monde
//  de banc PGlite LOCAL n'en a pas ; la sonde s'en assure) ; Verwaltung
//  connectée ; Personal → Dokumente → Unterlagenkasten d'une personne →
//  « ＋ Dokument hinzufügen » → type, dates → Speichern.
//  VERT si : aucun message « app_state_eigen … » ni « keine Berechtigung » à
//  l'écran, et la pièce est dans state:verwaltung côté serveur (double PGlite).
//
//  node scripts/profils-1111/off-f-bloq-046-1.mjs [--neu-bauen] [--zeuge]   (TZ=UTC)
//  --zeuge : même geste, ligne state:verwaltung posée AVANT la connexion (témoin, VERT attendu).
//  Code 0 = vert, 1 = rouge, 2 = banc cassé. Local seulement, données du banc.
// ============================================================
import { bauen, servir, welt, navigateur, kontext, anmelden, text, warten, richter, kaputt } from "./off-f-banc.mjs";

const KEY = "state:verwaltung";
await bauen().catch((e) => kaputt("build", e));
const { server, APP } = await servir();
const { db, rest } = await welt().catch((e) => kaputt("welt", e));
const ZEUGE = process.argv.includes("--zeuge");   // témoin : la ligne existe AVANT la connexion → doit être VERT
// Le monde de banc n'a pas de state:verwaltung : la base est « neuve » comme au parcours 046 (on s'en assure).
await db.query("delete from public.app_state where key = $1", [KEY]);
if (ZEUGE) await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify({ maDokumente: [] })]);
const stueck = async () => { const r = (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0];
  if (!r) return -1; try { const v = typeof r.value === "string" ? JSON.parse(r.value) : r.value; return (v.maDokumente || []).length; } catch { return -2; } };
const browser = await navigateur();
const { urteil, ende } = richter();
let code = 2;
try {
  const c = await kontext(browser, { APP, rest, taille: 1440 });
  const page = await c.newPage();
  const toasts = [];
  page.on("console", (m) => { if (/app_state_eigen|42501|Berechtigung/i.test(m.text())) toasts.push("console: " + m.text().slice(0, 140)); });
  await anmelden(page, APP, "verwaltung");
  await warten(3000);
  for (const name of ["Personal", "Dokumente"]) {
    const z = page.getByRole("button", { name, exact: true }).or(page.getByRole("link", { name, exact: true })).first();
    if (await z.count()) { await z.click().catch(() => {}); await warten(2500); }
  }
  await page.waitForSelector('[data-anker="verwaltung-radare-dokumente"]', { timeout: 60000 }).catch((e) => kaputt("écran Dokumente", e));
  const vorher = await stueck();
  await page.locator("text=UNTERLAGENKASTEN").first().scrollIntoViewIfNeeded();
  const zeile = page.locator("tr", { has: page.locator("td") }).filter({ hasNotText: "UNTERLAGENKASTEN" });
  await page.locator("text=UNTERLAGENKASTEN").first().locator("xpath=following::tr[td][1]").click().catch(() => zeile.first().click());
  await warten(600);
  await page.locator('[data-anker="verwaltung.dokument-neu"]').first().click().catch((e) => kaputt("dokument-neu", e));
  await warten(400);
  const form = page.locator('[data-anker="verwaltung.dokument-form"]').first();
  await form.locator(".jw-knopf").first().click().catch((e) => kaputt("type", e));
  await warten(300);
  const opt = page.locator('[role="option"]').filter({ hasNotText: "wählen" }).first();
  if (!(await opt.count())) kaputt("type", "aucun type de document proposé");
  await opt.click();
  const daten = form.locator("input[type=date]");
  if (await daten.count()) await daten.nth(0).fill("2026-11-01");
  if ((await daten.count()) > 1) await daten.nth(1).fill("2028-06-30");
  await page.locator('[data-anker="verwaltung.dokument-speichern"]').first().click();
  await warten(6000);
  const t = await text(page);
  const roh = /app_state_eigen|ne reçoit pas d'entrée|keine Berechtigung/i.exec(t);
  const nachher = await stueck();
  console.log(`state:verwaltung côté serveur : ${vorher} → ${nachher} pièce(s)` + (toasts.length ? ` ; ${toasts.slice(0, 2).join(" | ")}` : ""));
  urteil("046-1/ecran", !roh, roh ? `message à l'écran : « …${t.slice(Math.max(0, roh.index - 40), roh.index + 90)}… »` : "aucun refus à l'écran");
  urteil("046-1/serveur", nachher > Math.max(0, vorher), `la pièce est au serveur (${vorher} → ${nachher})`);
  code = ende();
} catch (e) { console.error("BANK KAPUTT (lauf):", e.message); code = 2; }
await browser.close(); server.close();
process.exit(code);
