// ============================================================
//  S2-HANDELN 24.12.2026 — JOSAN, UNE JOURNÉE ENTIÈRE À LA VOIX, DANS L'APP MONTÉE : Einsatzleitung sur la route (360×780, PGlite, personnes inventées).
//  Le micro et la voix du navigateur sont doublés ; tout le reste est l'app. Pour chaque phrase dite : ce que Josan DIT est court, avec une question au plus,
//  la carte ou le lien est là, et rien ne part avant « ja ». Puis la même phrase, clé josan:zwilling_eins_1223 éteinte : l'écran d'hier.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/tag-stimme.mjs --karte <CLES.tsv> [--breite 360] [--bilder <d>] [--ohne-aus]
// ============================================================
import fs from "node:fs"; import path from "node:path"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = +arg("breite", "360"), KLE = "josan:zwilling_eins_1223";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); let rot = 0;
const pruefe = (n, gut, mehr = "") => { if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${breite} · ${n}${mehr ? ` · ${String(mehr).replace(/\s+/g, " ").slice(0, gut ? 330 : 900)}` : ""}`); };
const KARTE = path.join(process.env.BANK_TMP || "/tmp", `tag-karte-${process.pid}.tsv`); fs.writeFileSync(KARTE, `${fs.readFileSync(arg("karte"), "utf8").trimEnd()}\nsmart.staffelstab_lage\tein\nsmart.dauerauftrag_server\tein\n`);
const STIMME = () => {   // la reconnaissance et la synthèse du navigateur, doublées
  localStorage.setItem("josan:assistent:stimme", "ja"); window.__gesagt = [];
  class SR { start() { window.__sr = this; setTimeout(() => { if (this.onstart) this.onstart(); if (this.onaudiostart) this.onaudiostart(); }, 10); } stop() { setTimeout(() => this.onend && this.onend(), 10); } abort() { this.stop(); } }
  window.SpeechRecognition = window.webkitSpeechRecognition = SR;
  window.__sag = (t) => { const r = window.__sr, a = [{ transcript: t, confidence: 0.9 }]; a.isFinal = true; if (r.onresult) r.onresult({ resultIndex: 0, results: [a] }); setTimeout(() => r.onend && r.onend(), 30); };
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { cancel() {}, pause() {}, resume() {}, getVoices: () => [], speaking: false, addEventListener() {}, removeEventListener() {}, speak(u) { window.__gesagt.push(u.text); setTimeout(() => { if (u.onstart) u.onstart(); if (u.onend) u.onend(); }, 20); } } }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  try { Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) } }); } catch { /* déjà posé */ }
};
async function auf(bank) {
  const s = await bank.sitzung({ drole: "einsatzleiter", breite, ...(breite <= 414 ? { hoehe: 780 } : {}), planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page; await p.addInitScript(STIMME);
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/assistent"); await s.ruhig(15000, 1500); let nr = 0;
  const sag = async (satz) => { await p.evaluate(() => { window.__sr = null; window.__gesagt = []; }); await p.locator("[data-anker='assistent.mikro']").click(); await p.waitForFunction(() => !!window.__sr, null, { timeout: 8000 }); await p.waitForTimeout(120); const t0 = Date.now(); await p.evaluate((t) => window.__sag(t), satz);
    await p.waitForFunction(() => window.__gesagt.length > 0, null, { timeout: 12000 }).catch(() => {}); const ms = Date.now() - t0; await s.ruhig(5000, 300); nr += 1;
    const r = await p.evaluate(() => { const l = document.querySelectorAll("[data-anker='assistent.antwort'], [data-anker='assistent.praezisierung'], [data-anker='assistent.refus'], [data-anker='assistent.befehl']"), e = l[l.length - 1]; return { art: e ? e.dataset.anker.slice(10) : "", text: e ? e.innerText.replace(/\s+/g, " ") : "", knoepfe: e ? [...e.querySelectorAll("button")].map((b) => b.innerText.trim()).filter(Boolean) : [], verdeckt: (() => { const z = document.querySelector(".ja-eingabe"), k = e && e.querySelectorAll("button"), b = k && k.length && [...k].filter((y) => y.offsetParent && y.innerText.trim()).pop(); return !!(b && z && /praezisierung|befehl/.test(e.dataset.anker) && b.getBoundingClientRect().bottom > z.getBoundingClientRect().top + 1); })(), raus: document.documentElement.scrollWidth > innerWidth + 1, klein: e ? [...e.querySelectorAll("button")].filter((b) => b.offsetParent && b.innerText.trim() && b.getBoundingClientRect().height < 43.5).map((b) => b.innerText.trim()) : [], gesagt: window.__gesagt }; });
    if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `tag-${breite}-${String(nr).padStart(2, "0")}.png`) }); } return { ...r, ms, g: r.gesagt.join(" ") }; };
  return { s, p, sag };
}
/** phrase dite · ce que Josan dit · un bouton attendu · la sorte de réponse. */
const TAG = [
  ["Dario Beispiel ist heute krank", /als abwesend eingetragen\. Eingeteilt: 7 Uhr bis 15 Uhr, Beispielhausen Bf\. Soll ich Ersatz suchen\?$/, "Im Wochenplan öffnen", "praezisierung"],
  ["ja", /^Für Dario Beispiel heute passt .+ am besten\. Vorher klären: .+ Soll ich das im Plan vorbereiten\?$/, "Im Wochenplan öffnen", "praezisierung"],
  ["ja", /Such einen Ersatz für Dario Beispiel .+ Soll ich das machen\?$/, "Ja, ausführen", "befehl"],
  ["nein", /^Gut, ich mache nichts\.$/, null, "befehl"],
  ["Wir stehen im Stau", /Welcher Baustelle soll ich Bescheid geben\?$/, "Musterstadt Gbf", "praezisierung"],
  ["Musterstadt", /Text: Wir stehen im Stau\. Soll ich das machen\?$/, "Ja, ausführen", "befehl"],
  ["ja", /^Erledigt\.$/, null, "befehl"],
  ["Schick der Kolonne in Beispielhausen wir kommen eine Stunde später", /Text: Wir kommen eine Stunde später\. Soll ich das machen\?$/, "Ja, ausführen", "befehl"],
  ["nein", /^Gut, ich mache nichts\.$/, null, "befehl"],
  ["Das Auto XX-UE 101 springt nicht an", /Soll der Fuhrpark ein Ersatzfahrzeug stellen\?$/, "Fahrzeuge öffnen", "praezisierung"],
  ["ja", /An: Fuhrpark\. Aufgabe: XX-UE 101 ist ausgefallen.+ Soll ich das machen\?$/, "Ja, ausführen", "befehl"],
  ["ja", /^Erledigt\.$/, null, "befehl"],
  ["Ist das Fahrzeug XX-UE 101 heute einsatzbereit", /darf nicht fahren: Der TÜV ist seit dem \d\d\.\d\d\.\d{4} abgelaufen/, "Fahrzeuge öffnen", "antwort"],
  ["Ida Fantasius möchte am Montag Urlaub", /Soll die Verwaltung den Urlaub prüfen und eintragen\?$/, "Abwesenheiten öffnen", "praezisierung"],
  ["ja", /An: Verwaltung\. Aufgabe: Urlaub von Ida Fantasius .+ Soll ich das machen\?$/, "Ja, ausführen", "befehl"],
  ["nein", /^Gut, ich mache nichts\.$/, null, "befehl"],
  ["Ist die Rechnung für Musterstadt schon raus", /gehört nicht zu deinem Bereich\. Soll ich fragen\?$/, "Ja, fragen", "refus"],
  ["Ruf Ida Fantasius an", /Soll ich Ida Fantasius schreiben\?$/, "Ja, schreiben", "praezisierung"],
  ["ja", /Was soll ich schreiben\?$/, null, "praezisierung"],
  ["Treffpunkt ist heute Tor Nord", /Text: Treffpunkt ist heute Tor Nord\. Soll ich das machen\?$/, "Ja, ausführen", "befehl"],
  ["nein", /^Gut, ich mache nichts\.$/, null, "befehl"],
  ["Was ist jetzt am dringendsten", /Zuerst: \S/, "Zur Lage", "antwort"],
  ["Wer hat nächste Woche Urlaub", /KW \d+|abwesend/, "Abwesenheiten öffnen", "antwort"],
  ["Wo bin ich heute eingesetzt", /^Du bist heute nicht im Wochenplan eingeteilt\.$/, "Im Wochenplan öffnen", "antwort"],
  ["Erinnere mich um 23 Uhr an den Leistungsnachweis", /Woran: .*Leistungsnachweis\. Wann: \d\d\.\d\d\.\d{4}, 23 Uhr\. Soll ich das machen\?$/, "Ja, ausführen", "befehl"],
];
try {
  const bank = await bankStarten({ karte: KARTE, an: [KLE], ohne: [] }), { s, sag } = await auf(bank);
  for (const [satz, wort, knopf, art] of TAG) {
    const ab = s.schreiben.length, x = await sag(satz), fragen = (x.g.match(/\?/g) || []).length;
    pruefe(`„${satz}“`, wort.test(x.g) && x.art === art && (!knopf || x.knoepfe.includes(knopf)) && x.gesagt.length === 1 && fragen <= 1 && x.g.length <= 300 && !x.raus && !x.verdeckt && (breite > 768 || !x.klein.length), `${x.ms} ms · sagt: ${x.g}${wort.test(x.g) && x.art === art && (!knopf || x.knoepfe.includes(knopf)) ? "" : ` · [${x.art}] ${x.text} · ${x.knoepfe.join(" | ")}`}${x.raus ? " · RAGT HINAUS" : ""}${x.verdeckt ? " · KNÖPFE VERDECKT" : ""}${breite <= 768 && x.klein.length ? ` · KLEIN: ${x.klein.join()}` : ""}`);
    if (satz !== "ja" && satz !== "nein") { const w = s.schreiben.slice(ab).filter((y) => /josan_lauf_nehmen|notifications|smart_relais|josan_wachen/.test(y.pfad) && !/_lesen/.test(y.pfad)); if (w.length) pruefe(`„${satz}“ : vor dem Ja geht nichts raus`, false, w.map((y) => y.pfad).join()); }
  }
  const f = s.konsole.filter((y) => /pageerror/.test(y)); pruefe("keine Fehler der Seite", !f.length, f.join(" | ")); await bank.zu();
  if (!process.argv.includes("--ohne-aus")) {
    const b2 = await bankStarten({ karte: KARTE, an: [], ohne: [KLE] }), B = await auf(b2); await B.p.evaluate(() => { window.__sr = null; }); const x = await (async () => { await B.p.locator("[data-anker='assistent.mikro']").click(); await B.p.waitForFunction(() => !!window.__sr); await B.p.evaluate(() => window.__sag("Ruf Ida Fantasius an")); await B.p.waitForTimeout(3000); return B.p.evaluate(() => ({ gesagt: window.__gesagt.length, text: document.body.innerText })); })();
    pruefe("Schlüssel AUS: wie gestern, nichts wird von selbst vorgelesen", x.gesagt === 0 && !/Anrufen kann ich nicht/.test(x.text)); await b2.zu();
  }
} catch (e) { pruefe("Ablauf", false, e && e.stack); } finally { fs.rmSync(KARTE, { force: true }); }
console.log(rot ? `${rot} rot` : "alles gut"); process.exit(rot ? 1 : 0);
