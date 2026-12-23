// ============================================================
//  K4 · 23.12.2026 — LE TRAJET ENTIER DANS L'APP MONTÉE : un document arrive chez un collègue, la ville ouverte chez la direction le montre.
//  La direction : l'app entière dans un navigateur (connexion, onglet Planspiel, hôte, page directe). Le collègue : un fil à part, sa connexion,
//  sa mémoire, les vraies fonctions de l'app. Entre les deux : la base inventée et la sonnette du serveur (les lignes que son déclencheur écrit
//  vraiment dans app_state_signal, rien d'autre). Personne ne recharge rien.
//    node scripts/planspiel-fassung/host-bank.mjs --bauen <dist> --bus <bus>/docs/plan-1217        puis
//    BANK_TMP=<d> node scripts/planspiel-direkt-dokumente-1223/app.mjs --dist <dist> --karte <tsv> [--breiten 1440,390] [--bilder <d>]
// ============================================================
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { Worker } from "node:worker_threads";
import { bankStarten, KONTEN, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
const { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
let rot = 0; const ok = (n, w, m = "") => { if (!w) rot++; console.log(w ? "ok  " : "ROT ", n, typeof m === "string" ? m : JSON.stringify(m).slice(0, 500)); };

for (const breite of arg("breiten", "1440,390").split(",").map(Number)) {
  const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["planspiel:fassung_direkt_1223", "planspiel:innen_modell_1222", "planspiel:plan_konzept_1222"] }), { db } = bank;
  // le collègue
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const srv = http.createServer((q, a) => { let b = ""; q.on("data", (x) => (b += x)); q.on("end", async () => { let r; try { r = await rest.behandeln({ method: q.method, url: "https://bank.supabase.co" + q.url, headers: q.headers, body: b || null }); } catch (e) { r = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; } a.writeHead(r.status, { "content-type": "application/json", ...(r.headers || {}) }); a.end([204, 304].includes(r.status) ? undefined : r.body); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const w = new Worker(new URL("./haelfte.mjs", import.meta.url), { workerData: { k4: { port: srv.address().port, wurzel: WURZEL, tmp: path.resolve(process.env.BANK_TMP), passwort: PASSWORT, name: "kollege" } } }), warten = new Map(); let nr = 0;
  await new Promise((gut, no) => { w.once("message", gut); w.once("error", no); }); w.on("message", (m) => { const p = warten.get(m.nr); if (!p) return; warten.delete(m.nr); if (m.fehler) p.no(new Error(m.fehler)); else p.gut(m.r); });
  const kollege = (fn, x = null) => new Promise((gut, no) => { warten.set(++nr, { gut, no }); w.postMessage({ nr, text: `return (${fn.toString()})(L, an, sb, x)`, x }); });
  // au départ : le Führerschein d'une personne qui a un véhicule est échu
  const v = (await db.query("select value from public.app_state where key='state:fuhrpark'")).rows[0].value, FP = typeof v === "string" ? JSON.parse(v) : v; FP.fuehrerscheine["joris-fernbach"].gueltigBis = "2026-01-31"; await db.query("update public.app_state set value=$1, version=version+1 where key='state:fuhrpark'", [JSON.stringify(FP)]);

  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page, F = []; p.on("pageerror", (e) => F.push(e.message.slice(0, 160)));
  await s.ruhig(15000); await s.geh("/mein_zwilling"); const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.mouse.click(2, 2); await p.waitForTimeout(6000);
  const t0 = Date.now(); await p.click(K); const da = await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 120000 }).then(() => true, () => false); ok(`${breite} · die Stadt steht`, da, `${Date.now() - t0} ms`); if (!da) { console.log(s.konsole.slice(-6)); await s.zu(); await w.terminate(); srv.close(); await bank.zu(); continue; }
  const stadt = async () => { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
  const js = async (fn, a) => { for (let i = 0; i < 80; i++) { const f = await stadt(); if (f) try { return await f.evaluate(fn, a); } catch (e) { if (!/detached|destroyed|closed/i.test(String(e))) throw e; } await p.waitForTimeout(100); } return null; };
  const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `dok-${breite}-${n}.png`) }); } };
  await s.ruhig(12000); await p.waitForTimeout(5000); ok("am Anfang gilt nichts als neu", (await js(() => ZUSATZ.dok && ZUSATZ.dok.neu.length)) === 0, await js(() => ZUSATZ.dok && { neu: ZUSATZ.dok.neu.length, ng: ZUSATZ.dok.ng, ns: ZUSATZ.dok.ns }));
  const signale = async () => new Map((await db.query("select key, version from public.app_state_signal")).rows.map((r) => [r.key, String(r.version)]));
  /** Un geste du collègue, la sonnette du serveur, puis on regarde la page jusqu'à l'annonce. */
  const geste = async (name, fn, muster, haus, x) => {
    const a = await signale(), schreib = s.schreiben.length; await kollege(fn, x); const b = await signale(), k = [...b].filter(([q, z]) => a.get(q) !== z).map(([q]) => q), t = Date.now(); for (const q of k) s.klingel(q);
    let toast = null, ms = null; while (Date.now() - t < 60000 && !toast) { const r = await js((m) => { const e = document.getElementById("toast"); return e && !e.hidden && new RegExp(m).test(e.innerText) ? e.innerText.replace(/\s+/g, " ") : null; }, muster); if (r) { toast = r; ms = Date.now() - t; } else await p.waitForTimeout(80); }
    ok(`${name}: von selbst gemeldet`, !!toast, `${ms} ms · „${toast}“ · Klingel: ${k.join(", ")}`); if (!toast) { console.log("    ", await js(() => ZUSATZ.dok.neu)); await bild(name.split(" ")[0] + "-fehlt"); return; }
    await bild(name.split(" ")[0]);
    await js(() => document.querySelector("#toast button").click()); await p.waitForTimeout(500); const fe = await js(() => document.getElementById("fenster").innerText.replace(/\s+/g, " ")); await bild(name.split(" ")[0] + "-fenster"); console.log("     Fenster:", String(fe).slice(0, 420));
    const auf = await js(() => { const q = [...document.querySelectorAll("#fenster button")].find((e) => /Dokument ansehen/.test(e.innerText)); if (!q) return false; q.click(); return true; }); await p.waitForTimeout(1500);
    const ort = await js(() => ({ haus: S.haus, n: HAUS[S.haus] && HAUS[S.haus].n, raum: HAUS[S.haus] && HAUS[S.haus].r[S.raum] && HAUS[S.haus].r[S.raum][0], karte: (document.querySelector(".dkarte") || {}).innerText })); await bild(name.split(" ")[0] + "-ort");
    ok(`${name}: ein Klick führt ins richtige Haus`, auf && ort.haus === haus, `${ort.n} · ${ort.raum} · ${String(ort.karte || "").replace(/\s+/g, " ").slice(0, 200)}`); ok(`${name}: kein Überlauf`, (await js(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
    const fremd = s.schreiben.slice(schreib).filter((q) => !q.pfad.startsWith("/rest/v1/rpc/") && !/functions/.test(q.pfad) && !/tankbeleg_mahnung|aufgabenerinnerung/.test(q.body || "")); ok(`${name}: die Stadt schreibt nichts`, !fremd.length, fremd.map((q) => q.methode + " " + q.pfad).join(" | "));
    await js(() => { if (document.getElementById("fenster").open) act("zu"); act("raus"); }); await p.waitForTimeout(7500);
  };
  await geste("Führerschein vom Fuhrpark geprüft", async (L, an) => { await an("fuhrpark"); await (await L("/src/modules/fuhrpark/repository.js")).fuhrparkRepository.fuehrerscheinSetzen("joris-fernbach", { nummer: "UEB-NEU", klasse: "B", gueltigBis: "2031-12-31", geprueftVon: "Übung", rolle: "fuhrpark" }); }, "Führerschein", "fuhrpark");
  await geste("Tankbeleg eingereicht", async (L, an) => { await an("kraftstoff"); const S = await L("/src/lib/storage.js"), R = (await L("/src/modules/kraftstoff/repository.js")).kraftstoffRepository, f = await S.sGet("state:fuelreq", null), tx = f.transaktionen.find((t) => t.anfrageId === "pa-kf-3"); await R.belegEinreichen({ maId: "arvid-brachfeld", transaktionId: tx.id, dateiId: "uebung-1", belegBetrag: 1, kmStand: 1000 }); }, "[Bb]eleg", "kraftstoff");
  await geste("Nachweis vom Handy", async (L, an, sb, x) => { await an("master"); const S = await L("/src/lib/storage.js"); await S.sSet("state:qualis", [...(await S.sGet("state:qualis", [])), x]); }, "SiPo", "verwaltung", { id: "k4-q1", maId: "pa-ma-06", name: "SiPo-Schein (Übung)", ablauf: "2028-06-30", fileId: "uebung-2", fname: "x.pdf" });
  ok(`${breite} · keine Fehler in der Seite`, !F.length, F.slice(0, 3).join(" | ")); await s.zu(); await w.terminate(); srv.close(); await bank.zu();
}
console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
