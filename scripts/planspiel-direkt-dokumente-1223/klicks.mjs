// ============================================================
//  K4 · 23.12.2026 — LE MÊME TRAJET, AUX CLICS DES PERSONNES : aucune fonction de l'app n'est appelée ici, chaque geste passe par son écran.
//  Téléphone (390) : la personne envoie son Tankbeleg, puis sa Krankmeldung. Bureau : Kraftstoff garde le montant du Beleg, puis l'Einsatzleitung
//  confirme la Krankmeldung. La direction a la ville ouverte et ne touche à rien. Entre eux : la base inventée et la sonnette du serveur
//  (app_state_signal, la clé seule), portée à toutes les sessions ouvertes dès que le déclencheur l'écrit.
//  Chaque pas dit où part le temps : envoi (doigt → base) · Klingel + regroupement · passage des Teile · dessin de la page.
//    BANK_TMP=<d> node scripts/planspiel-direkt-dokumente-1223/klicks.mjs --dist <dist> --karte <tsv> [--breiten 1440,390] [--weg annehmen|ablehnen] [--bilder <d>]
//  `--weg ablehnen` : les deux refus. Beleg refusé avec son motif, la personne le lit sur son téléphone et en envoie un autre ; Krankmeldung refusée.
// ============================================================
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
let rot = 0; const ok = (n, w, m = "") => { if (!w) rot++; console.log(w ? "ok  " : "ROT ", n, typeof m === "string" ? m : JSON.stringify(m).slice(0, 500)); };
const NEIN = arg("weg", "annehmen") === "ablehnen", MA = "enno-sandmark", NAME = "Enno Sandmark", iso = (t) => { const d = new Date(Date.now() + t * 864e5); return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d); };

for (const breite of arg("breiten", "1440,390").split(",").map(Number)) {
  const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["planspiel:fassung_1223", "planspiel:fassung_direkt_1223", "planspiel:innen_modell_1222", "planspiel:plan_konzept_1222"] }), { db } = bank, sitz = new Set();
  // départ : la Tankanfrage acceptée dont le Beleg manque est celle de la personne qui a un compte
  const v = (await db.query("select value from public.app_state where key='state:fuelreq'")).rows[0].value, f = typeof v === "string" ? JSON.parse(v) : v, a0 = f.anfragen.find((x) => x.id === "pa-kf-3"); Object.assign(a0, { maId: MA, name: NAME }); for (const t of f.transaktionen) if (t.anfrageId === "pa-kf-3" && t.maId) t.maId = MA; for (const b of f.belege) if (b.transaktionId === "pa-kt-3") { b.maId = MA; if (b.name) b.name = NAME; } await db.query("update public.app_state set value=$1, version=version+1 where key='state:fuelreq'", [JSON.stringify(f)]);
  // la sonnette du serveur, sans arrêt
  const lies = async () => new Map((await db.query("select key, version from public.app_state_signal")).rows.map((r) => [r.key, String(r.version)])); let alt = await lies(), lauf = true; const klingeln = [];
  const pumpe = (async () => { while (lauf) { const n = await lies(), k = [...n].filter(([q, z]) => alt.get(q) !== z).map(([q]) => q); alt = n; if (k.length) { klingeln.push({ t: Date.now(), k }); for (const s of sitz) for (const q of k) try { s.klingel(q); } catch { /* fermée */ } } await new Promise((r) => setTimeout(r, 100)); } })();
  const auf = async (o) => { const s = await bank.sitzung({ planspiel: false, ...o }); sitz.add(s); await s.ruhig(15000); return s; }, zu = async (s) => { sitz.delete(s); await s.zu(); };
  const bild = async (s, n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await s.page.screenshot({ path: path.join(arg("bilder"), `klick-${NEIN ? "nein-" : ""}${breite}-${n}.png`) }); } };

  const s = await auf({ drole: "chefin", breite }), p = s.page, F = []; p.on("pageerror", (e) => F.push(e.message.slice(0, 160)));
  await s.geh("/mein_zwilling"); const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.mouse.click(2, 2); await p.waitForTimeout(6000);
  await p.evaluate(() => { window.__gez = []; addEventListener("message", (e) => { if (e.data && e.data.von === "josan-planspiel" && e.data.art === "gezeigt") window.__gez.push({ t: Date.now(), ms: e.data.ms }); }); });
  const t0 = Date.now(); await p.click(K); const da = await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 120000 }).then(() => true, () => false); ok(`${breite} · die Stadt steht`, da, `${Date.now() - t0} ms`); if (!da) process.exit(1);
  const stadt = async () => { for (const q of p.frames()) if (/\/stadt\.html/.test(q.url())) try { if (await q.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return q; } catch { /* il part */ } return null; };
  const js = async (fn, x) => { for (let i = 0; i < 80; i++) { const q = await stadt(); if (q) try { return await q.evaluate(fn, x); } catch (e) { if (!/detached|destroyed|closed/i.test(String(e))) throw e; } await p.waitForTimeout(100); } return null; };
  /** Ce que la ville porte : chaque chose avec sa maison ; comparé avant / après. */
  const inhalt = () => js(() => OBJ.map((o) => JSON.stringify(o)));
  const tel = await auf({ drole: "mitarbeiter", breite: 390 }), h = tel.page; await h.waitForTimeout(3000); await s.ruhig(12000); await p.waitForTimeout(8000);
  const PNG = await (async () => { const c = await tel.ctx.newPage(); await c.setContent("<body style='font:28px monospace;padding:24px'>BELEG UEBUNG<br>erfunden</body>"); const b = await c.screenshot({ clip: { x: 0, y: 0, width: 390, height: 300 } }); await c.close(); return b; })(), DATEI = { name: "uebung.png", mimeType: "image/png", buffer: PNG };

  /** Un pas : le geste sur l'écran d'une autre personne ; `finger` finit par le clic qui envoie et rend son heure. */
  const schritt = async (nr, name, finger, key, erwartet) => {
    const vor = await inhalt(), davor = { V: vor, dok: await js(() => ZUSATZ.dok.neu.map((x) => x.z + x.t)), name: NAME }, n0 = klingeln.length, schreib = s.schreiben.length, ruf0 = s.rufe.length; let t;
    try { t = await finger(); } catch (e) { ok(`${nr} ${name}: Klickweg`, false, String(e.message || e).split("\n").slice(0, 3).join(" ")); return false; }
    const bis = Date.now() + 60000; let kl = null; while (!kl && Date.now() < bis) { kl = klingeln.slice(n0).find((q) => q.t >= t && q.k.some((x) => key.test(x))); if (!kl) await p.waitForTimeout(50); }
    if (!kl) { ok(`${nr} ${name}: gespeichert`, false, klingeln.slice(n0)); return false; }
    // la première image dessinée après la sonnette et qui montre le changement attendu
    let r = null, g = null; while (Date.now() < bis + 30000) { r = await js(erwartet, davor); if (r) { g = await p.evaluate((q) => window.__gez.filter((x) => x.t > q).at(-1) || null, kl.t); if (g) break; } await p.waitForTimeout(80); }
    const m = await p.evaluate(() => performance.getEntriesByType("measure").filter((x) => x.name.startsWith("psf:")).map((x) => ({ n: x.name.slice(4), d: Math.round(x.duration), stau: Math.round((x.detail || {}).stau || 0), a: performance.timeOrigin + x.startTime }))), teile = m.filter((x) => x.a >= kl.t && (!g || x.a + x.d <= g.t));
    if (arg("roh")) fs.writeFileSync(path.join(arg("roh"), `zeit-${breite}-${nr}.json`), JSON.stringify({ t, kl, g, klingeln: klingeln.slice(-12), m: m.filter((x) => x.a > kl.t - 30000) }));
    if (!r || !g) { ok(`${nr} ${name}: die Stadt zeigt es`, false, { klingel: kl.k, teile: teile.length, gez: await p.evaluate(() => window.__gez.slice(-3)) }); await bild(s, nr + "-fehlt"); }
    else {
      const a = Math.min(...teile.map((x) => x.a)), e = Math.max(...teile.map((x) => x.a + x.d));
      ok(`${nr} ${name}: die Stadt zeigt es von selbst`, true, `${g.t - t} ms · ${JSON.stringify(r).slice(0, 420)}`);
      console.log(`     Zeit: Finger → Datenbank ${kl.t - t} · Klingel + Sammeln ${Math.round(a - kl.t)} · Durchgang ${Math.round(e - a)} (${teile.length} Teile) · Übergabe + Warten ${Math.round(g.t - g.ms - e)} · Zeichnen ${g.ms}   [Klingel: ${kl.k.join(", ")}]`);
      console.log(`     Teile: ${[...teile].sort((x, y) => y.d - x.d).slice(0, 12).map((x) => `${x.n} ${Math.round(x.a - a)}+${x.d}${x.stau > 50 ? " (Bildschirm " + x.stau + ")" : ""}`).join(", ")}`);
      const rufe = s.rufe.slice(ruf0); console.log(`     Anfragen der Stadt-Sitzung: ${rufe.length}, zusammen ${rufe.reduce((x, y) => x + y[2], 0)} ms`);
    }
    await bild(s, nr + "-stadt"); await s.ruhig(12000); await p.waitForTimeout(4000);
    const nach = await inhalt(), V = new Set(vor), N = new Set(nach), d = { weg: vor.filter((x) => !N.has(x)), neu: nach.filter((x) => !V.has(x)) }; if (arg("roh")) fs.writeFileSync(path.join(arg("roh"), `diff-${breite}-${nr}.json`), JSON.stringify(d, null, 1)); console.log(`     geändert in der Stadt: ${d.neu.length} Dinge neu oder anders`);
    const med = d.neu.concat(await js(() => document.getElementById("toast").innerText)).filter((x) => /AU-Bescheinigung|arbeitsunfähig|Diagnose|krank|uebung\.png/i.test(x)); ok(`${nr} kein medizinisches Wort, kein Dateiname`, !med.length, med.slice(0, 2).join(" ").slice(0, 300));
    const fremd = s.schreiben.slice(schreib).filter((q) => !q.pfad.startsWith("/rest/v1/rpc/") && !/functions/.test(q.pfad) && !/tankbeleg_mahnung|aufgabenerinnerung/.test(q.body || "")); ok(`${nr} die Stadt schreibt nichts`, !fremd.length, fremd.map((q) => q.methode + " " + q.pfad + " " + q.body.slice(0, 80)).join(" | "));
    return !!r;
  };
  const tipp = async (l) => { await l.scrollIntoViewIfNeeded({ timeout: 15000 }); await l.tap({ timeout: 15000 }); await h.waitForTimeout(600); };
  const knopf = (q, n) => q.getByRole("button", { name: n }).filter({ visible: true }).first();

  const belegNeu = (q) => { const n = ZUSATZ.dok.neu.find((x) => /eleg/.test(x.t) && !q.dok.includes(x.z + x.t)); return n && { satz: n.t, haus: HAUS[n.h].n, frei: n.f.map((x) => x[0]), wartet: n.w.map((x) => x[0]) }; };
  const belegSenden = (nr) => async () => {
    await tipp(h.locator('[data-anker="ma-tab-tank"]')); await tel.ruhig(8000); await tipp(h.getByText(/Tankbeleg fehlt noch|Beleg abgelehnt/).filter({ visible: true }).first()); await bild(tel, nr + "-handy-leer"); await tipp(knopf(h, /^\W*Beleg senden/)); await h.waitForTimeout(800);
    await h.locator('[role=dialog] input[type=file], input[type=file][accept*="pdf"]').first().setInputFiles(DATEI); await h.waitForTimeout(2500); await h.getByPlaceholder("z. B. 84 210").fill("84210"); await h.getByPlaceholder("0,00").first().fill("1,00"); await bild(tel, nr + "-handy");
    const k = h.getByRole("button", { name: /Beleg senden/ }).filter({ visible: true }).last(), t = Date.now(); await k.tap(); return t;
  };
  await schritt("1", "Handy schickt den Tankbeleg", belegSenden("1"), /fuelreq/, belegNeu);
  await bild(tel, "1-handy-danach");

  const kf = await auf({ drole: "kraftstoff", breite: 1440 }), q = kf.page; await kf.geh("/fuel"); await kf.ruhig(8000);
  // der Bildschirm zeigt die Vorschau über allem: erst schließen, dann entscheiden
  const vorschauZu = async (x) => { await x.waitForTimeout(2500); const z = x.getByRole("button", { name: /^(×|✕|Schließen)/ }).filter({ visible: true }).last(); if (await z.count()) await z.click(); await x.waitForTimeout(500); };
  if (NEIN) await schritt("2", "Büro lehnt den Tankbeleg ab", async () => {
    await q.getByText("→ Belege & Konten").first().click(); await kf.ruhig(6000); const karte = q.locator('[data-anker="kraftstoff.teilbelege-pruefung"], [data-anker="kraftstoff.beleg-pruefung"]').first(); await karte.scrollIntoViewIfNeeded({ timeout: 15000 }); await karte.getByText(/Öffnen 1/).or(karte.getByText(/^📎? ?Beleg 1$/)).first().click(); await vorschauZu(q);
    await karte.locator('[data-anker="kraftstoff.beleg-ablehnen"]').click({ timeout: 15000 }); await q.locator("input[name=kba-grund]").first().check(); await q.locator("#kba-kommentar").fill("Übung: das Foto ist nicht lesbar"); await bild(kf, "2-buero"); const k = q.locator('[data-anker="kraftstoff.beleg-ablehnen-bestaetigen"]'), t = Date.now(); await k.click(); return t;
  }, /fuelreq/, belegNeu);
  else await schritt("2", "Büro prüft den Tankbeleg und schließt ihn ab", async () => {
    await q.getByText("→ Belege & Konten").first().click(); await kf.ruhig(6000); const karte = q.locator('[data-anker="kraftstoff.teilbelege-pruefung"], [data-anker="kraftstoff.beleg-pruefung"]').first(); await karte.scrollIntoViewIfNeeded({ timeout: 15000 }); await bild(kf, "2-buero"); await karte.getByText(/Öffnen 1/).or(karte.getByText(/^📎? ?Beleg 1$/)).first().click(); await vorschauZu(q);
    let t = Date.now(); await karte.getByRole("button", { name: /^\W*(Prüfen|Eingabe behalten)/ }).first().click({ timeout: 15000 }); await kf.ruhig(6000); await bild(kf, "2-buero-geprueft"); const ab = karte.locator('[data-anker="kraftstoff.beleg-abschliessen"]'); if ((await ab.count()) && await ab.isEnabled({ timeout: 1000 }).catch(() => false)) { t = Date.now(); await ab.click({ timeout: 15000 }); }   /* gleich hoch wie freigegeben: er schließt von selbst */ return t;
  }, /fuelreq/, (q) => { const n = ZUSATZ.dok.neu.find((x) => /eleg/.test(x.t) && !q.dok.includes(x.z + x.t) && x.f.length); return n && { satz: n.t, haus: HAUS[n.h].n, frei: n.f.map((x) => x[0]), wartet: n.w.map((x) => x[0]) }; });
  await bild(kf, "2-buero-danach"); await zu(kf);
  if (NEIN) { await tel.ruhig(8000); await h.waitForTimeout(2500); await h.keyboard.press("Escape"); await tipp(h.locator('[data-anker="ma-tab-tank"]')); await h.waitForTimeout(1500); await bild(tel, "2-handy-abgelehnt"); const w = await h.evaluate(() => document.body.innerText.replace(/\s+/g, " ")); ok("2 das Handy zeigt die Ablehnung", /abgelehnt/i.test(w), (w.match(/.{60}abgelehnt.{120}/i) || [w.slice(0, 200)])[0]); await schritt("2b", "Handy schickt einen neuen Tankbeleg", belegSenden("2b"), /fuelreq/, belegNeu); }

  await schritt("3", "Handy schickt die Krankmeldung", async () => {
    await h.keyboard.press("Escape"); await tipp(h.locator('[data-anker="ma-tab-heute"]')); await tel.ruhig(8000); await tipp(h.getByText(/Verhinderung melden/).filter({ visible: true }).first()); await tel.ruhig(8000); await tipp(knopf(h, /Krankmeldung/));
    await h.locator("#wf-von").fill(iso(0)); await h.locator("#wf-bis").fill(iso(2)); await h.locator("#wf-file").setInputFiles(DATEI); await h.waitForTimeout(1500); await bild(tel, "3-handy"); const k = knopf(h, /Krankmeldung senden/), t = Date.now(); await k.tap(); return t;
  }, /antraege/, (q) => { const V = new Set(q.V), l = OBJ.filter((o) => /Abwesenheit/.test(o.n) && o.n.includes(q.name) && !V.has(JSON.stringify(o))); return l.length ? l.map((o) => [o.n, o.g, o.b.map((x) => x[0])]) : null; });
  await bild(tel, "3-handy-danach");

  const el = await auf({ drole: "einsatzleiter", breite: 1440 }), b = el.page; await el.geh("/antr"); await el.ruhig(8000);
  if (NEIN) await schritt("4", "Einsatzleitung lehnt die Krankmeldung ab", async () => {
    const zeile = b.locator("div,li,article").filter({ hasText: NAME }).filter({ hasText: /Krankmeldung/ }).filter({ has: b.getByRole("button", { name: /^\W*Bestätigen/ }) }).last(); await b.getByText(/AU-Bescheinigung herunterladen/).first().click(); await vorschauZu(b);
    await zeile.getByRole("button", { name: /^Ablehnen/ }).first().click({ timeout: 15000 }); await b.waitForTimeout(700); const d = b.getByRole("dialog").last(); await d.locator("textarea").first().fill("Übung: Zeitraum bitte klären"); await bild(el, "4-buero"); const k = d.getByRole("button", { name: /^Ablehnen/ }).last(), t = Date.now(); await k.click({ timeout: 15000 }); return t;
  }, /antraege/, (q) => { const l = OBJ.filter((o) => /Abwesenheit/.test(o.n) && o.n.includes(q.name)), V = new Set(q.V), neu = l.filter((o) => !V.has(JSON.stringify(o))); return neu.length || !l.length ? { offen: l.map((o) => [o.n, o.z, o.g, o.b.map((x) => x[0])]), abwesendInSchichten: OBJ.filter((o) => o.a === "schicht" && o.g.includes(q.name) && /abwesend/i.test(o.g)).length } : null; });
  else await schritt("4", "Einsatzleitung bestätigt die Krankmeldung", async () => {
    const k = b.locator("div,li,article").filter({ hasText: NAME }).filter({ hasText: /Krankmeldung/ }).filter({ has: b.getByRole("button", { name: /^\W*Bestätigen/ }) }).last().getByRole("button", { name: /^\W*Bestätigen/ }).first(); await k.scrollIntoViewIfNeeded(); await b.getByText(/AU-Bescheinigung herunterladen/).first().click(); await vorschauZu(b); await bild(el, "4-buero"); let t = Date.now(); await k.click({ timeout: 15000 }); await b.waitForTimeout(700); const ja = knopf(b, /^Ja,/); if (await ja.count()) { t = Date.now(); await ja.click(); } return t;
  }, /antraege/, (q) => { const V = new Set(q.V), l = OBJ.filter((o) => o.a === "schicht" && o.g.includes(q.name) && !V.has(JSON.stringify(o))); return l.length ? { schichten: l.length, erste: [l[0].n, l[0].u, l[0].g, l[0].k] } : null; });
  await bild(el, "4-buero-danach"); if (NEIN) { await h.waitForTimeout(2500); await bild(tel, "4-handy-danach"); }
  if (process.argv.includes("--einzeln")) {   // jede Klingel allein, nur die Stadt offen: was liest sie neu, was rechnet der Bildschirm, was braucht die Datenbank
    for (const x of [...sitz]) if (x !== s) await zu(x); await s.ruhig(15000); await p.waitForTimeout(12000); const cdp = await s.ctx.newCDPSession(p); await cdp.send("Performance.enable"); const mess = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
    for (const key of ["state:notifv2", "state:dokumentregister", "state:fuelreq", "state:antraege", "state:msgs", "state:ist", "state:notifv2"]) {
      const t = Date.now(), ab = s.rufe.length, m0 = await mess(); s.klingel(key); let l = [], ruhe = 0; while (Date.now() - t < 45000 && ruhe < 30) { await p.waitForTimeout(100); const n = await p.evaluate((q) => performance.getEntriesByType("measure").filter((x) => x.name.startsWith("psf:") && performance.timeOrigin + x.startTime + x.duration > q).map((x) => [x.name.slice(4), Math.round(performance.timeOrigin + x.startTime - q), Math.round(x.duration)]), t); ruhe = n.length > l.length ? 0 : ruhe + 1; l = n; if (!n.length && Date.now() - t > 6000) break; }
      const m1 = await mess(), R = s.rufe.slice(ab), a = l.length ? Math.min(...l.map((x) => x[1])) : 0, e = l.length ? Math.max(...l.map((x) => x[1] + x[2])) : 0;
      console.log(`     nur ${key}: ${l.length} Teile, Durchgang ${e - a} ms; Bildschirm rechnet ${Math.round((m1.TaskDuration - m0.TaskDuration) * 1000)} ms (Skript ${Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000)}); Datenbank ${R.length} Anfragen, ${R.reduce((x, y) => x + y[2], 0)} ms · ${[...l].sort((x, y) => y[2] - x[2]).slice(0, 8).map((x) => `${x[0]} ${x[2]}`).join(", ")}`); await s.ruhig(8000); await p.waitForTimeout(5000);
    }
  }
  ok(`${breite} · kein Überlauf`, (await js(() => document.documentElement.scrollWidth - innerWidth)) <= 0); ok(`${breite} · keine Fehler in der Seite`, !F.length, F.slice(0, 3).join(" | "));
  if (rot) console.log("     http ≥ 400:", [...new Set([...tel.http4, ...el.http4])].slice(0, 8));
  lauf = false; await pumpe; for (const x of [...sitz]) await zu(x); await bank.zu();
}
console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
