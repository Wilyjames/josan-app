// C2-PLAN-BILD · 23.12.2026 — DIE ERSTE ÖFFNUNG IN EINER TABELLE: Start, Lesen, Rechnen, Zeichnen. Für jede Playwright-Seite, auf der „Mein Zwilling“ offen ist: Bank, Vorproduktion, Produktion.
//   import { zeitachse } from "…/zeitachse.mjs"; console.log(await zeitachse(page))       klickt selbst auf „Planspiel“ und wartet, bis alles gelesen ist
// Gibt nur Namen von Schlüsseln, Funktionen und Teilen aus, dazu Dauer und Größe: keine Werte, keine Adresse, keinen Zeitraum, kein Token. Ohne aufgehobene Lesung: vorher ohneAufgehobene(ctx).
const REITER = '[data-geste="planspiel-reiter-planspiel"]', warte = (ms) => new Promise((r) => setTimeout(r, ms));
// der Server im Netz liefert die Seite ohne „.html“ aus (/stadt), die Bank mit: beides zählt
const istStadt = (f) => { try { return /\/stadt(\.html)?$/.test(new URL(f.url()).pathname); } catch { return false; } };
const vereint = (l) => { const s = [...l].sort((a, b) => a[0] - b[0]), o = []; for (const [a, b] of s) { const z = o[o.length - 1]; if (z && a <= z[1]) z[1] = Math.max(z[1], b); else o.push([a, b]); } return o; };
const summe = (l, von = -Infinity, bis = Infinity) => l.reduce((n, [a, b]) => n + Math.max(0, Math.min(b, bis) - Math.max(a, von)), 0);
/** Name ohne Werte: die Funktion oder Tabelle, bei den Sammelanfragen die Zahl der Schlüssel. */
const nennen = (r) => { const u = new URL(r.url()), n = u.pathname.replace(/^.*\/(rest|functions)\/v1\//, ""), leib = r.postData() || "", k = (leib.match(/"p_keys":\[([^\]]*)\]/) || leib.match(/"p_tags":\[([^\]]*)\]/) || [])[1], in_ = (decodeURIComponent(u.search).match(/key=in\.\(([^)]*)\)/) || [])[1]; return n + (k ? ` ×${k.split(",").length}` : in_ ? ` ×${in_.split(",").length}` : ""); };

/** VOR dem Öffnen von „Mein Zwilling“ rufen: Die Frage nach der aufgehobenen Lesung bekommt eine leere Liste, die neue wird nicht hinterlegt. In der Datenbank ändert sich nichts. Rend l'arrêt. */
export async function ohneAufgehobene(ctx) {
  const PF = /\/rest\/v1\/(planspiel_fassung(\?|$)|rpc\/planspiel_fassung_ablegen)/, leer = (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-expose-headers": "*" }, body: /rpc\//.test(r.request().url()) ? "null" : "[]" });
  await ctx.route(PF, (r) => (r.request().method() === "OPTIONS" ? r.fallback() : leer(r))); return () => ctx.unroute(PF);
}
/** Mit aufgehobener Lesung zählt „alles gelesen“ erst, wenn die Uhrzeit der Seite eine andere ist als beim ersten Bild. */
export async function zeitachse(p, { reiter = REITER, hoechstens = 120000, zeilen = 15 } = {}) {
  const R = [];
  const auf = (r) => { if (/\/(rest|functions)\/v1\//.test(r.url()) && r.method() !== "OPTIONS") R.push({ r, an: Date.now(), ab: null, n: 0 }); }, zu = (r) => { const x = R.find((y) => y.r === r); if (x) x.ab = Date.now(); };
  // wer fragt? Was die Seite selbst schickt, merkt sie sich ; der Rest kommt aus dem Worker des Motors (sein fetch ist ein anderer)
  await p.evaluate(() => { if (window.__appFragt) return; const l = window.__appFragt = [], f = window.fetch; window.fetch = function (u, i) { l.push(String((u && u.url) || u)); return f.call(this, u, i); }; });
  p.on("request", auf); p.on("requestfinished", zu); p.on("requestfailed", zu); const uhr = await p.evaluate(() => performance.now()), t0 = Date.now(); await p.click(reiter); let stadt = null, ganz = null, mess = [], frisch = null, erstStand;
  while (!ganz && Date.now() - t0 < hoechstens) {
    for (const f of p.frames()) if (istStadt(f)) try { const x = await f.evaluate(() => (window.FERTIG === 1 && window.frameElement.className === "" ? document.body.innerText : "")); if (x) { stadt = stadt || Date.now() - t0; const u = (x.match(/Stand (?:\d\d\.\d\d\.,? )?(\d\d:\d\d)/) || [])[1] || null; if (erstStand === undefined) erstStand = u; const neu = await f.evaluate(() => window.D && window.D.quelle ? window.D.quelle === "direkt" : null).catch(() => null); if (frisch === null && (neu === true || u !== erstStand)) frisch = Date.now() - t0; const fertigJetzt = await p.evaluate(() => performance.getEntriesByName("psf:senden").length); if (/vollständig gelesen/.test(x) && fertigJetzt) ganz = Date.now() - t0; } } catch { /* wechselt */ }
    await warte(60);
  }
  await warte(1000); const app = await p.evaluate(() => window.__appFragt.map((u) => new URL(u, location.href).href)); mess = (await p.evaluate(() => performance.getEntriesByType("measure").filter((e) => /^psf1?:/.test(e.name)).map((e) => [e.name, e.startTime, e.duration]))).map(([n, a, d]) => [n, a - uhr, d]).filter((x) => x[1] > -50);
  p.off("request", auf); p.off("requestfinished", zu); p.off("requestfailed", zu);
  const ende = ganz || hoechstens, motor = (() => { const n = new Map(); for (const u of app) n.set(u, (n.get(u) || 0) + 1); return R.filter((x) => { const k = n.get(x.r.url()); if (k) { n.set(x.r.url(), k - 1); return false; } return true; }); })(), L = vereint(motor.map((x) => [x.an - t0, (x.ab || t0 + ende) - t0])), erste = L.length ? L[0][0] : ende, fertig = Math.min(ende, Math.max(0, ...mess.filter((x) => x[0] === "psf:senden").map((x) => x[1] + x[2])) || ende), z = (n) => String(Math.round(n)).padStart(7);
  const zeile = (name, von, bis) => `${name.padEnd(28)}${z(bis - von)}${z(summe(L, Math.max(von, erste), bis))}${z(Math.max(0, bis - Math.max(von, erste)) - summe(L, Math.max(von, erste), bis))}`, m = stadt || ende, wo = (von, bis) => motor.filter((x) => x.an - t0 >= von && x.an - t0 < bis).length;
  // nichts gefunden: sagen, woran es liegt, statt nur „null“
  const wo_ = stadt && ganz ? [] : [`ACHTUNG, ${stadt ? "nie „vollständig gelesen“" : "keine Stadt erkannt"}. Rahmen: ${(await Promise.all(p.frames().slice(1).map(async (f) => { let pf = "?"; try { pf = new URL(f.url()).pathname; } catch { /* leer */ } return pf + " " + await f.evaluate(() => `FERTIG=${window.FERTIG} Klasse=„${window.frameElement ? window.frameElement.className : "–"}“ Kopf=${(document.body.innerText.match(/vollständig gelesen|wird neu gelesen|wird gelesen|nicht gelesen/g) || []).slice(0, 3).join("/") || "–"}`).catch(() => "nicht lesbar"); }))).join(" · ") || "keiner"}`];
  return [...wo_, `Stadt ${stadt} ms · andere Uhrzeit ${frisch ?? "nie"} ms · alles gelesen ${ganz} ms · ${motor.length} Anfragen des Motors, ${R.length - motor.length} der App`,
    "Abschnitt                       ganz  Lesen nur Rechnen   (Lesen: mindestens eine Anfrage des Motors ist unterwegs, dabei wird auch gerechnet)", `Klick bis zur ersten Frage  ${z(erste)}`, zeile("bis die Stadt da ist", erste, m) + `   ${wo(0, m)} Anfragen`, zeile("bis der Motor fertig ist", m, Math.max(m, fertig)) + `   ${wo(m, 1e9)} Anfragen`, `Zeichnen der neuen Lesung   ${z(Math.max(0, ende - fertig))}`,
    "Längste Anfragen:", ...motor.map((x) => [((x.ab || t0 + ende) - x.an), x.an - t0, nennen(x.r)]).sort((a, b) => b[0] - a[0]).slice(0, zeilen).map(([d, a, n]) => `  ${z(d)} ms  ab ${z(a)}  ${n}`),
    "Längste Teile (Rechnen und eigenes Warten):", ...mess.sort((a, b) => b[2] - a[2]).slice(0, zeilen).map(([n, a, d]) => `  ${z(d)} ms  ab ${z(a)}  ${n}`)].join("\n");
}
