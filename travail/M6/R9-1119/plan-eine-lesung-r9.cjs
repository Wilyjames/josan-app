// =============================================================================
//  R9 · plan:schreiben_eine_lesung · DEUX SESSIONS, MÊME SEMAINE (M6.perf, 19.11.2026)
//  À JOUER PAR M6 AU STAGING SEULEMENT, AUS puis AN. Hors dépôt.
//
//  Ce que le script prouve, ou non :
//   - deux navigateurs (deux contextes) connectés au MÊME compte Dispo de test
//     ouvrent la MÊME semaine lointaine (2027, valeurs inventées) ;
//   - les DEUX bases sont prises AVANT toute écriture (aucune ne voit l'autre) ;
//   - A ajoute une Baustelle le lundi, B le mardi, EN MÊME TEMPS (vraie fusion W2) ;
//   - puis un TROISIÈME contexte, neuf, relit la semaine : les deux noms doivent y être ;
//   - le réseau est compté (témoin INDICATIF, hors verdict) : pendant la sauvegarde, la copie KV
//     de la semaine (app_state … plan:week:<tag>) est relue sous AUS, et ne devrait plus l'être
//     sous AN, sauf relecture ordinaire déclenchée par le temps réel.
//
//  Usage (M6) :
//    MODE=AUS EMAIL=<compte dispo de test> node plan-eine-lesung-r9.cjs
//    (allumer plan:schreiben_eine_lesung au STAGING, attendre la minute pleine)
//    MODE=AN  EMAIL=<compte dispo de test> node plan-eine-lesung-r9.cjs
//  Variables : MODE (AUS|AN, étiquette + témoin réseau), EMAIL, MONTAG (défaut 2027-06-07),
//              WIDTH (défaut 1440), OUT (dossier des captures, défaut ./r9-eine-lesung-out).
//  Login : ./login.cjs fourni par M6 — anmelden(browser, email, width) rend une Page
//  connectée, profil « Administrator » choisi (ou { page, context }).
//  Aucun mot de passe, aucun nom de personne dans ce fichier.
// =============================================================================
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const { anmelden } = require("./login.cjs");

const MODE = (process.env.MODE || "AUS").toUpperCase();
const EMAIL = process.env.EMAIL;
const MONTAG = process.env.MONTAG || "2027-06-07";
const WIDTH = Number(process.env.WIDTH || 1440);
const OUT = process.env.OUT || path.join(__dirname, "r9-eine-lesung-out");
const LAUF = new Date().toISOString().replace(/[-:]/g, "").slice(9, 15);   // HHMMSS, pour des noms neufs à chaque tour
const NAME_A = `R9-EL-${MODE}-${LAUF}-A`;
const NAME_B = `R9-EL-${MODE}-${LAUF}-B`;

if (!EMAIL) { console.error("EMAIL manquant (compte Dispo de TEST)"); process.exit(2); }
if (!/^2027-/.test(MONTAG)) { console.error("MONTAG doit être en 2027 (semaine lointaine, aucun vrai plan)"); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });

// Le tag d'une semaine : « dd.mm-dd.mm.yy » (lundi-dimanche), comme lib/woche.js.
function tagVon(isoMontag) {
  const m = new Date(isoMontag + "T00:00:00Z"); const s = new Date(m.getTime() + 6 * 86400000);
  const z = (n) => String(n).padStart(2, "0");
  return `${z(m.getUTCDate())}.${z(m.getUTCMonth() + 1)}-${z(s.getUTCDate())}.${z(s.getUTCMonth() + 1)}.${String(s.getUTCFullYear()).slice(2)}`;
}
const TAG = tagVon(MONTAG);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19) + "Z", ...a);

async function seite(browser) {
  const r = await anmelden(browser, EMAIL, WIDTH);
  return r && r.page ? r.page : r;
}

// Le réseau d'une page : écritures du plan et relectures de la copie KV de CETTE semaine.
function zaehler(page, wer) {
  const z = { wer, schreiben: 0, kvWoche: 0, phase: "laden", kvWocheBeimSpeichern: 0 };
  const kvMuster = encodeURIComponent("plan:week:" + TAG);
  page.on("request", (req) => {
    const u = req.url();
    if (/\/rpc\/plan_woche_schreiben(_zeile)?\b/.test(u)) z.schreiben++;
    if (/\/app_state\?/.test(u) && (u.includes(kvMuster) || u.includes("plan:week:" + TAG))) {
      z.kvWoche++; if (z.phase === "speichern") z.kvWocheBeimSpeichern++;
    }
  });
  return z;
}

async function zurWoche(page, { anlegen }) {
  log("nav → Wochen-Übersicht");
  await page.getByText("Wochen-Übersicht", { exact: true }).first().click();
  await page.locator('[data-anker="quartal"]').waitFor({ timeout: 30000 });
  const kopf = page.locator("th.kwcol", { has: page.locator("small", { hasText: TAG }) }).first();
  for (let i = 0; i < 12 && !(await kopf.count()); i++) {   // « … +12 » jusqu'à la semaine de 2027
    await page.locator("th.kwcol", { hasText: "… +12" }).first().click();
    await page.waitForTimeout(300);
  }
  if (!(await kopf.count())) throw new Error("semaine " + TAG + " introuvable dans la Wochen-Übersicht");
  if (!anlegen && (await kopf.innerText()).includes("＋")) throw new Error("la semaine " + TAG + " n'existe pas encore (elle devait être créée par A)");
  await kopf.click();
  // plan:woche_jahr_garde : une année lointaine peut poser une question — on confirme la création.
  const ja = page.getByRole("button", { name: /^(Ja|Anlegen|Trotzdem anlegen|Woche anlegen)$/ });
  if (await ja.count().catch(() => 0)) { log("question d'année → confirmée"); await ja.first().click(); }
  await page.locator('[data-anker="wochenplan.raster"]').waitFor({ timeout: 30000 });
  await page.locator('[data-testid="plan-speicher-wartet"]').waitFor({ state: "detached", timeout: 30000 }).catch(() => {});
  log("semaine ouverte", TAG);
}

async function baustelleHinzufuegen(page, tagIndex, name) {
  const plus = page.locator('button.wm-slot[title="Baustelle hinzufügen"]').nth(tagIndex);
  await plus.click();
  const feld = page.locator('[data-anker="kasten-titel"]').last();
  await feld.waitFor({ timeout: 15000 });
  await feld.fill(name);
  await feld.blur();
}

async function ruhig(page, z, ms = 4000) {   // la file part 400 ms après la dernière frappe : on attend qu'elle se taise
  let vorher = -1;
  for (let i = 0; i < 20 && vorher !== z.schreiben; i++) { vorher = z.schreiben; await page.waitForTimeout(ms / 2); }
}

async function nameDa(page, name) {
  const text = await page.locator('[data-anker="wochenplan.raster"]').innerText().catch(() => "");
  if (text.includes(name)) return true;
  const werte = await page.locator('[data-anker="kasten-titel"]').evaluateAll((els) => els.map((e) => e.value)).catch(() => []);
  return werte.includes(name);
}

(async () => {
  log(`R9 plan:schreiben_eine_lesung · MODE=${MODE} · semaine ${TAG} · ${NAME_A} / ${NAME_B}`);
  const browser = await chromium.launch();
  const ergebnis = { mode: MODE, tag: TAG, a: NAME_A, b: NAME_B };
  try {
    // 1) A ouvre (et crée si besoin) la semaine ; B l'ouvre ensuite. Les DEUX bases sont prises avant toute écriture.
    const A = await seite(browser); const zA = zaehler(A, "A");
    await zurWoche(A, { anlegen: true });
    const B = await seite(browser); const zB = zaehler(B, "B");
    await zurWoche(B, { anlegen: false });
    await A.screenshot({ path: path.join(OUT, `${MODE}-1-A-ouvert.png`) });

    // 2) Les deux sauvegardent EN MÊME TEMPS, chacune sa cellule (A lundi, B mardi).
    zA.phase = zB.phase = "speichern";
    await Promise.all([baustelleHinzufuegen(A, 0, NAME_A), baustelleHinzufuegen(B, 1, NAME_B)]);
    await Promise.all([ruhig(A, zA), ruhig(B, zB)]);
    zA.phase = zB.phase = "fertig";
    await A.screenshot({ path: path.join(OUT, `${MODE}-2-A-apres.png`) });
    await B.screenshot({ path: path.join(OUT, `${MODE}-2-B-apres.png`) });

    // 3) Relecture par un TROISIÈME contexte neuf (aucune mémoire locale), puis par A et B rechargés.
    const C = await seite(browser);
    await zurWoche(C, { anlegen: false });
    await C.screenshot({ path: path.join(OUT, `${MODE}-3-C-relu.png`), fullPage: true });
    ergebnis.C = { a: await nameDa(C, NAME_A), b: await nameDa(C, NAME_B) };
    for (const [n, P] of [["A", A], ["B", B]]) {
      await P.reload(); await zurWoche(P, { anlegen: false });
      ergebnis[n] = { a: await nameDa(P, NAME_A), b: await nameDa(P, NAME_B) };
    }
    ergebnis.netz = {
      A: { schreiben: zA.schreiben, kvWocheBeimSpeichern: zA.kvWocheBeimSpeichern },
      B: { schreiben: zB.schreiben, kvWocheBeimSpeichern: zB.kvWocheBeimSpeichern },
    };
    const beide = ["A", "B", "C"].every((n) => ergebnis[n].a && ergebnis[n].b);
    const geschrieben = zA.schreiben > 0 && zB.schreiben > 0;
    // Témoin de l'interrupteur : AUS relit la copie KV pendant la sauvegarde, AN non.
    const kv = zA.kvWocheBeimSpeichern + zB.kvWocheBeimSpeichern;
    // Témoin INDICATIF seulement (hors verdict) : pendant la fenêtre, une relecture ordinaire
    // déclenchée par le temps réel (l'autre poste vient d'écrire) relit aussi la copie KV.
    const zeuge = MODE === "AN" ? kv === 0 : kv > 0;
    ergebnis.verdict = beide && geschrieben ? "VERT" : "ROUGE";
    ergebnis.pourquoi = [
      beide ? "les deux saisies sont relues partout" : "PERTE : une saisie manque à la relecture",
      geschrieben ? "les deux postes ont écrit" : "un poste n'a pas écrit (sauvegarde pas partie)",
      `témoin KV (indicatif) : ${kv} relecture(s) de la copie KV pendant la fenêtre de sauvegarde — ${zeuge ? "conforme" : "à lire"} pour ${MODE} (le temps réel peut en ajouter)`,
    ];
  } catch (e) {
    ergebnis.verdict = "ERREUR"; ergebnis.fehler = String(e && e.message || e);
  } finally {
    fs.writeFileSync(path.join(OUT, `${MODE}-ergebnis.json`), JSON.stringify(ergebnis, null, 2));
    log(JSON.stringify(ergebnis));
    await browser.close();
  }
  process.exit(ergebnis.verdict === "VERT" ? 0 : 1);
})();
// Après les deux tours : les deux Baustellen de test restent dans la semaine 2027 (aucun DELETE).
// M6 peut les retirer par l'écran (wochenplan.baustelle-loeschen) s'il le souhaite.
