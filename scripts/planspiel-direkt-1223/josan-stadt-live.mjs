// C2-ANTWORTEN · ligne 15 · une question posée DANS la ville : réponse sur place, source, heure, même nombre qu'à l'écran, bon endroit ouvert. App montée, base inventée ; rien n'est écrit.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/josan-stadt-live.mjs --dist <dist> --karte <CLES.tsv> [--droles chefin,teamleiter] [--breiten 1440,390] [--bilder <dossier>] [--aus 1 : clé éteinte]     rc 0 = tout vert
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0;
const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).replace(/\s+/g, " ").slice(0, 420)}` : ""}`); if (!w) rot++; return w; };
const bis = async (f, max = 90000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(60); } return null; };
const AUS = arg("aus") === "1", BILD = arg("bilder"); if (BILD) fs.mkdirSync(BILD, { recursive: true });
// jede Frage: [Satz, was in der Antwort stehen muss, sprich: wohin der erste Knopf führt]
const FRAGEN = [["Was brennt heute?", /offen/], ["Wer kann einspringen?", /Weg|keine Schicht ohne Person|kein Ersatz/], ["Wie viele Stunden sind diese Woche in Gefahr?", /In Gefahr|in Gefahr/], ["Welche Bedingungen blockieren Stunden?", /Größte Ursache/],
  ["Wie viele Stunden fehlen uns diese Woche?", /offen.*Std/i], ["Was ist der Engpass?", /Am engsten/], ["Warum ist Bestätigt rot?", /^Bestätigt: /], ["Wie viele Leistungsnachweise fehlen?", /\d|nicht gelesen/], ["Welche Dokumente laufen bald ab?", /Frist/], ["Wie viele Kraftstoff-Anfragen sind offen?", /Tankanfragen/], ["Welche Schichten sind diese Woche unbesetzt?", /^Geplant/], ["Wer hat für den Plan noch keine Unterkunft?", /Bett brauchen/], ["Wie aktuell ist der Zwilling?", /Gelesen um/], ["Welche Schichten haben noch keine Fahrt?", /Fahrt/], ["Was haben wir entschieden?", /./], ["Was passiert, wenn § ausfällt?", /./]];
try {
  const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", ...(AUS ? [] : ["planspiel:josan_antwort_1223"])], dist: arg("dist") });
  for (const drole of arg("droles", "chefin").split(",")) for (const breite of arg("breiten", "1440").split(",").map(Number)) {
    const s = await bank.sitzung({ drole, breite, planspiel: false, skala: 1 }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]', N = `${drole} ${breite} · `;
    await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url()) && await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "" && !RE.wird).catch(() => false)) return f; return null; };
    let f = await bis(stadt, 180000); if (!f) { ok(N + "die Stadt steht", false); await s.zu(); continue; }
    await warte(6000); f = await bis(stadt);
    const bild = async (n) => { if (BILD) await p.screenshot({ path: `${BILD}/${drole}-${breite}-${n}.png` }); };
    // la personne ouvre « Josan fragen », tape sa phrase, touche « Fragen »
    const fragen = async (satz) => {
      f = await bis(stadt); await f.evaluate(() => { const x = document.querySelector("#fenster[open] [data-do=zu]"); if (x) x.click(); act("josan"); }); await f.waitForSelector("#josanText"); await f.fill("#josanText", satz); const t = Date.now(); await f.click('[data-do="josanFrage:eigen"]');
      const r = await bis(async () => { if (new URL(p.url()).searchParams.get("ort") === "/assistent" || /assistent/.test(p.url())) return { app: true }; return f.evaluate(() => { const e = document.querySelector('#fenster[open] [data-jo="da"]'); return e && { titel: e.querySelector(".sprich").innerText.trim(), text: e.innerText, quelle: (e.querySelector(".joq") || {}).innerText || "", kn: [...e.querySelectorAll(".jokn button")].map((b) => [b.dataset.do, b.innerText.trim()]) }; }); }, 70000);
      return { ms: Date.now() - t, ...(r || { nichts: true }) };
    };
    if (AUS) { const r = await fragen(FRAGEN[0][0]); ok(N + "Schalter aus: der Assistent öffnet sich wie bisher", r.app === true, JSON.stringify(r)); await s.zu(); continue; }
    const vorher = s.schreiben ? s.schreiben.length : 0;
    for (const [satz0, muss] of FRAGEN) {
      f = await bis(stadt); const satz = satz0.replace("§", await f.evaluate(() => { const i = Object.values(ZUSATZ.kern.eo).map((d) => OBJ[d]).flatMap((o) => o.v ? [] : []).length; return (MA.find((m) => m.r && m.r.some((x) => x && x.length)) || MA[i]).n; }));
      const r = await fragen(satz); ok(N + satz, !!r.titel && muss.test(r.titel + " " + r.text), `${r.ms} ms · ${r.titel || JSON.stringify(r)}`); if (!r.titel) { if (r.app) break; continue; }
      ok(N + "  Quelle und Uhrzeit", /Quelle: .+\. (Gelesen|Alter Stand|Stand) .*\d\d:\d\d Uhr/.test(r.quelle.replace(/\s+/g, " ")), r.quelle); ok(N + "  unter 2 Sekunden", r.ms < 2000, r.ms + " ms");
      ok(N + "  läuft nicht über", await f.evaluate(() => { const e = document.getElementById("fenster"); return e.scrollWidth <= e.clientWidth + 1 && [...e.querySelectorAll(".jokn button,.josan-feld button,.josan-feld input")].every((b) => b.getBoundingClientRect().height >= 43.5); }));
      await bild(satz.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").slice(0, 28));
      if (/Bedingungen|fehlen uns/.test(satz)) { const k = /fehlen/.test(satz) ? "luecke" : "blockade", w = await f.evaluate((x) => UEBER.kz(x).w, k); ok(N + "  dieselbe Zahl wie auf der Tafel", r.titel.includes(w), w); }
      const KA = { Leistungsnachweise: ["ln", 0], Dokumente: ["papier", 2], Kraftstoff: ["tank", 0], Unterkunft: ["betten", 1] }, ka = KA[Object.keys(KA).find((x) => satz.includes(x))];
      if (ka) { const n = await f.evaluate(([k, i]) => { const v = UEBER.ansicht(k)[i]; return UEBER.wieviel(v); }, ka); ok(N + "  dieselbe Zahl wie die Kachel", n == null ? /nicht gelesen/.test(r.titel) : new RegExp(`: ${n || "keine"}( von .*)?\\.$`).test(r.titel), String(n)); }
      if (/brennt/.test(satz)) { const l = await f.evaluate(() => ({ jo: [...document.querySelectorAll('#fenster [data-do^="josanZu:"]')].map((b) => b.dataset.do.slice(8)), ta: UEBER.ordne(faelle()).slice(0, 5).map((q) => q.f.id) })); ok(N + "  dieselben Fälle wie auf der Tafel, gleiche Reihenfolge", l.jo.length > 0 && l.jo.join() === l.ta.join(), l.jo.join(", ")); await f.click('[data-do^="josanZu:"]'); await warte(700); ok(N + "  ein Fall geht auf", await f.evaluate((id) => S.fall === id && !document.getElementById("fenster").open, l.jo[0])); continue; }
      ok(N + "  kein Kürzel der Funktionen", !/\b\d{3} (HELFER|SA|SI|BE)\b/.test(r.text), (/\b\d{3} (HELFER|SA|SI|BE)\b/.exec(r.text) || [""])[0]);
      if (/in Gefahr/.test(satz)) { const g = await f.evaluate(() => { try { const x = KLAR.gefahr(); return { std: x.every((q) => q.std != null) ? Math.round(x.reduce((n, q) => n + q.std, 0) * 10) / 10 : null, n: x.length }; } catch (e) { return { f: String(e) }; } }); ok(N + "  dieselbe Zahl wie die Kachel „In Gefahr“", g.std != null && r.titel.includes(g.std.toLocaleString("de-DE")), JSON.stringify(g)); }
      { const ng = await f.evaluate(() => ((RE.kz || {}).luecke || {}).ng || []); if (/Gefahr|fehlen uns|Bedingungen/.test(satz)) ok(N + "  eine Teilsumme sagt es, eine ganze nicht", ng.length > 0 === /mindestens|kann größer sein/i.test(r.text), ng.map((x) => x.name).join(", ") || "alles gelesen"); }
      if (r.kn.length) { await f.click(`[data-do="${r.kn[0][0]}"]`); await warte(700); const z = await f.evaluate(() => ({ haus: S.haus, fall: S.fall, modus: S.modus, offen: document.getElementById("fenster").open, titel: (document.querySelector("#fenster[open] h2") || {}).innerText || "" })); ok(N + "  der Knopf öffnet die Stelle", !!(z.haus || z.fall || (z.offen && z.titel !== "Josan")), `${r.kn[0][1]} → ${JSON.stringify(z)}`); await f.evaluate(() => { const x = document.querySelector("#fenster[open] [data-do=zu]"); if (x) x.click(); }); }
    }
    ok(N + "nichts geschrieben", !s.schreiben || s.schreiben.slice(vorher).every((x) => !/zwilling_auftrag|zwilling_soll|wochenplan|assistent/.test(JSON.stringify(x))), s.schreiben ? JSON.stringify(s.schreiben.slice(vorher)).slice(0, 200) : "");
    const r = await fragen("Wie wird das Wetter in Kandel?"); ok(N + "Was die Stadt nicht weiß, geht in den Assistenten", r.app === true, JSON.stringify(r)); await warte(1500);
    ok(N + "  die Frage steht dort im Feld", await bis(() => p.evaluate(() => [...document.querySelectorAll("input,textarea")].some((e) => /Wetter in Kandel/.test(e.value)) || /Wetter in Kandel/.test(document.body.innerText)), 15000)); await s.zu();
  }
  await bank.zu();
} catch (e) { ok("Ablauf ganz", false, String((e && e.stack) || e).slice(0, 1500)); }
console.log(rot ? `ROT: ${rot}` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
