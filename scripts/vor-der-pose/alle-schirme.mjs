// ============================================================
//  AVANT CHAQUE POSE · Z3, 25.12.2026 — L'app construite et montée, chaque profil, chaque écran de son menu, dans un monde inventé MÉCHANT (welt-boese.mjs).
//  Pourquoi : dans la nuit du 25.12. une page entière tombait (un objet affiché comme texte dans la Lage de la direction) et aucun essai ne l'avait vu.
//    node scripts/vor-der-pose/alle-schirme.mjs <CLES-PROD….tsv>
//  Sortie 0 : tout s'ouvre. Sortie 1 : une ligne par faute — profil, écran, phrase, fichier:ligne. Sortie 2 : l'essai lui-même n'a pas pu tourner.
//  Une faute : un filet de React a attrapé une erreur (même quand l'écran d'avant la cache), « Dieser Bereich konnte nicht geladen werden », une erreur de page, un écran vide, « [object Object] ».
//  Sans rien de plus : 16 profils sur leurs écrans principaux, tout le menu pour l'administration, moins de 5 minutes avec le build. --alles : chaque profil sur tout son menu, deux mondes (environ 9 minutes).
//  Choix : --profile a,b · --schirme a,b · --welt boese|leer · --breite 390 · --teile n (essais côte à côte) · --dist <dossier> (un build déjà fait par ce script : dist-spur-karten connaît aussi les lignes) · --bilder <dossier>
//  Aucune requête hors 127.0.0.1 ; la base est inventée et vit en mémoire. Rien n'est écrit dans l'arbre.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { spawn } from "node:child_process";
const T0 = Date.now(), arg = (n, d = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, liste = (n) => (arg(n) || "").split(",").filter(Boolean);
const karteRoh = process.argv[2]; if (!karteRoh || karteRoh.startsWith("--")) { console.error("Usage : node scripts/vor-der-pose/alle-schirme.mjs <fichier des clés de la production, .tsv>"); process.exit(2); }
/** Les écrans principaux (COORD, 25.12.) : Lage, Zwilling, Wily, Plan, LN, Anträge, Lohn, Finanzen, Ressourcen, et l'écran de métier de chacun. */
const HAUPT = "lage mein_zwilling assistent plan ln antr abwesenheiten lohnauto lohn finanzen gfcockpit fzliste material unterkunft fahrgemeinschaft fuel dokumente qmcockpit".split(" ");
/** Qui ouvre quoi, sans --alles : tout le menu avec des valeurs manquantes pour l'administration ; ailleurs les écrans principaux ; listes vides : l'administration, la paie, l'app du Mitarbeiter. Les longs d'abord, pour que les essais finissent ensemble. */
const GANZ = { boese: ["master"], leer: [] }, LEER = ["master", "lohn", "mitarbeiter"], ALLES = process.argv.includes("--alles");
const ANKUNFT = 3000;
const karte = path.resolve(karteRoh), sek = () => Math.round((Date.now() - T0) / 1000), bilder = arg("bilder") && path.resolve(arg("bilder"));
const { bankStarten, appBauen, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"); const { weltBoese } = await import("./welt-boese.mjs"); const { prodRechtePosen } = await import("../c2-rollen16/prod-rechte.mjs"); const { ansichtenVon } = await import("../../src/lib/roles.js");

// ---------- un essai parmi plusieurs : sa base, son navigateur ; le parent lui donne un profil après l'autre ----------
if (process.argv.includes("--kind")) {
  const NUR = liste("schirme"), breiteFest = Number(arg("breite", 0)); let bank = null, bankWelt = null;
  const holen = async (welt) => { if (bankWelt === welt) return bank; if (bank) await bank.zu(); bank = await bankStarten({ karte, dist: arg("dist"), bauen: false, welt: async (db) => `${await prodRechtePosen(db)} ; ${await weltBoese({ leer: welt === "leer" })(db)}` }); bankWelt = welt; return bank; };
  const LESEN = () => { const sicht = (e) => e.getClientRects().length > 0, haupt = document.querySelector("main") || document.querySelector("#root") || document.body, t = haupt.innerText || "";
    const klage = [...document.querySelectorAll("div.hint, .app-fehler, [data-fehler-schirm]")].filter((e) => sicht(e) && /Dieser Bereich konnte nicht geladen werden|Neue Version verfügbar/.test(e.innerText)).length, g = window.__grenzen || []; window.__grenzen = [];
    const i = t.indexOf("[object Object]"); return { ort: location.pathname, zeichen: t.replace(/\s+/g, "").length, laedt: [...haupt.querySelectorAll(".skel-lade")].filter(sicht).length, klage, objekt: i < 0 ? null : t.slice(Math.max(0, i - 60), i + 40).replace(/\s+/g, " "), grenzen: g }; };
  const lauf = async ({ drole, welt }) => { const will = (v) => (NUR.length ? NUR.includes(v) : ALLES || GANZ[welt].includes(drole) || HAUPT.includes(v));
    const b = await holen(welt), breite = breiteFest || (drole === "mitarbeiter" ? 390 : 1440), t = Date.now(), aus = { drole, welt, breite, schirme: [], fehler: [] };
    const s = await b.sitzung({ drole, breite, planspiel: false, ruhig: 250 }), p = s.page, teile = new Set(); await p.emulateMedia({ reducedMotion: "reduce" });   // les animations mangent la machine, elles ne changent aucun écran
    let letzte = Date.now(); s.stapel = [];   // teile : les morceaux de l'app en route (un écran se télécharge à son premier affichage)
    p.on("request", (q) => { if (/\/assets\//.test(q.url())) { teile.add(q); letzte = Date.now(); } }); for (const e of ["requestfinished", "requestfailed"]) p.on(e, (q) => { if (teile.delete(q)) letzte = Date.now(); });
    p.on("pageerror", (e) => s.stapel.push({ text: String(e.message || e), stapel: String(e.stack || ""), teile: "" }));
    const fertig = async () => { await p.waitForTimeout(80); for (const bis = Date.now() + 9000; Date.now() < bis;) { await s.ruhig(3000, 160); if (!teile.size && Date.now() - letzte > 120 && !(await p.evaluate(() => [...document.querySelectorAll(".skel-lade")].some((e) => e.getClientRects().length)).catch(() => true))) break; await p.waitForTimeout(50); } };
    const messen = async (schirm) => { process.send({ wo: `${drole} › ${schirm}` }); let r = await p.evaluate(LESEN); if (r.zeichen < 40 || r.laedt) { await p.waitForTimeout(1500); await fertig(); const g = r.grenzen; r = await p.evaluate(LESEN); r.grenzen.unshift(...g); }
      const f = [...r.grenzen, ...s.stapel.splice(0)].map((x) => ({ art: "Fehler", ...x })); if (r.klage && !f.length) f.push({ art: "Bereich nicht geladen", text: "Dieser Bereich konnte nicht geladen werden.", stapel: "", teile: "" });
      if (r.zeichen < 40) f.push({ art: "leere Seite", text: `${r.zeichen} Zeichen`, stapel: "", teile: "" }); if (r.objekt) f.push({ art: "Objekt als Text", text: r.objekt, stapel: "", teile: "" });
      aus.schirme.push(schirm); for (const x of f) aus.fehler.push({ schirm, ...x, ...(x.ort && !x.ort.startsWith("/" + schirm) ? { schirm: `${x.ort.split("/")[1]}${schirm === "Start" ? "" : ` (beim Wechsel zu ${schirm})`}` } : {}) }); if (f.length && bilder) await s.bild(path.join(bilder, `${drole}-${welt}-${schirm.replace(/[^a-z0-9_]+/gi, "_")}.jpg`)).catch(() => {}); };
    // L'app lit une grande partie de ses données après coup, 3 à 6 s après l'ouverture : la panne du 25.12. ne tombait qu'à ce moment. Tant qu'elle écrit « wird gezählt », elle n'a pas fini.
    await fertig(); await p.keyboard.press("Shift");   // le premier geste monte ce que l'app garde pour après les chiffres (lib/appTempo1223.js)
    await p.waitForTimeout(ANKUNFT); for (const bis = Date.now() + 25000; Date.now() < bis;) { if (!(await p.evaluate(() => /wird gezählt/i.test(document.body.innerText)).catch(() => false))) break; await p.waitForTimeout(150); }
    await s.ruhig(8000, 700); await p.waitForTimeout(500); await fertig(); await messen("Start");
    if (drole === "mitarbeiter") { const tabs = await p.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((e) => e.dataset.anker))]); if (!tabs.length) aus.fehler.push({ schirm: "Start", art: "Leiste fehlt", text: "kein Reiter der Mitarbeiter-App", stapel: "", teile: "" });
      for (const a of tabs) { const n = a.slice(7); if (NUR.length && !NUR.includes(n)) continue; await p.evaluate((x) => [...document.querySelectorAll(`[data-anker="${x}"]`)].find((e) => e.getClientRects().length)?.click(), a); await fertig(); await messen(n); } }
    else { const menue = await p.evaluate(() => [...new Set([...document.querySelectorAll("[data-anker^=\"menue-eintrag-\"]")].map((e) => e.dataset.view))]); const da = () => p.evaluate(() => !!document.querySelector('[data-anker^="menue-eintrag-"]')), start = (await p.evaluate(() => location.pathname)).split("/")[1];
      if (!menue.length) menue.push(...ansichtenVon(drole)); else menue.sort((a, b) => (a === start) - (b === start));   // l'écran de départ revient à la fin : les données lues entre-temps y sont ; sans menu (la page de départ est tombée), la liste des droits
      if (!(await da()) && !aus.fehler.length) aus.fehler.push({ schirm: "Start", art: "Menü fehlt", text: "kein Eintrag im Menü", stapel: "", teile: "" });
      let gefallen = 0; for (const v of menue) { if (!will(v)) continue; if (!(await da()) && ++gefallen > 3) { aus.rest = true; break; }   // la page entière tombe à chaque fois : dit une fois, on n'y passe pas quatre minutes
         if (await da()) await p.evaluate((o) => { history.pushState({ josanOrt: o }, "", o); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: o } })); }, "/" + v); else { await p.goto(b.APP + "/" + v, { waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 15000 }).catch(() => {}); } await fertig(); await messen(v); } }
    aus.sek = Math.round((Date.now() - t) / 1000); await s.zu(); return aus;
  };
  process.on("message", (m) => { lauf(m).then((r) => process.send(r), (e) => process.send({ ...m, abbruch: String((e && e.stack) || e).slice(0, 700) })); });
  process.send("bereit"); await new Promise(() => {});
}

// ---------- le parent : build et monde en même temps, puis les profils se partagent ----------
let dist = arg("dist") && path.resolve(arg("dist"));
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme"), sage = (x) => console.log(`[${String(sek()).padStart(3)} s] ${x}`);
try {
  sage("construire l'app et le monde inventé…");
  const weltKind = new Promise((ok, nein) => { const k = spawn(process.execPath, ["--input-type=module", "-e", `const { weltHolen } = await import(${JSON.stringify(path.join(WURZEL, "scripts/planspiel-abnahme-1222/bank.mjs"))}); const db = await weltHolen(); await db.close(); process.exit(0);`], { cwd: WURZEL, stdio: ["ignore", "ignore", "pipe"] }); let t = ""; k.stderr.on("data", (d) => { t += d; }); k.on("exit", (c) => (c ? nein(new Error("monde : " + t.slice(-500))) : ok())); });
  weltKind.catch(() => {}); await new Promise((r) => setTimeout(r, 300));
  if (!dist) dist = appBauen({ dist: path.join(TMP, "dist-spur"), spur: true });
  await weltKind; sage("app et monde prêts");
} catch (e) { console.error("L'essai n'a pas pu commencer : " + String((e && e.message) || e).replace(/\x1b\[[0-9;]*m/g, "").slice(-1200)); process.exit(2); }

const NURP = liste("profile"), welten = arg("welt") ? [arg("welt")] : ["boese", "leer"];
const LANG = ["master", "qm", "chefin", "teamleiter", "lohn", "einsatzleiter"], rang = (d) => (LANG.includes(d) ? LANG.indexOf(d) : 99);
const profile = [...new Set(KONTEN.filter((k) => !k.person).map((k) => k.drole))].filter((d) => !NURP.length || NURP.includes(d)).sort((a, b) => rang(a) - rang(b));
const schlange = welten.flatMap((welt) => profile.filter((d) => welt === "boese" || ALLES || NURP.length || LEER.includes(d)).map((drole) => ({ drole, welt }))), ergebnis = [], teile = Math.max(1, Math.min(schlange.length, Number(arg("teile", Math.max(1, Math.min(5, os.cpus().length + 1))))));
await Promise.all(Array.from({ length: teile }, (_, nr) => new Promise((ok) => {
  let meine = nr ? "boese" : "leer"; const naechste = () => { const i = schlange.findIndex((x) => x.welt === meine), x = schlange.splice(Math.max(0, i), 1)[0] || null; if (x) meine = x.welt; return x; };   // chacun garde son monde tant qu'il y a du travail : en changer coûte dix secondes
  const kind = spawn(process.execPath, [new URL(import.meta.url).pathname, karte, "--kind", "--dist", dist, ...(ALLES ? ["--alles"] : []), ...["schirme", "breite", "bilder"].flatMap((n) => (arg(n) ? ["--" + n, arg(n)] : []))], { cwd: process.cwd(), stdio: ["ignore", "ignore", "pipe", "ipc"] });
  let akt = null, laut = "", uhr = null, ort = "", hing = false; kind.stderr.on("data", (d) => { laut = (laut + d).slice(-900); });
  const wache = () => { clearTimeout(uhr); uhr = setTimeout(() => { hing = true; kind.kill("SIGKILL"); }, 60000); };   // un écran qui ne finit pas en 60 s : cet essai s'arrête, son nom est dit
  const weiter = () => { clearTimeout(uhr); akt = naechste(); if (!akt) { kind.kill("SIGKILL"); return ok(); } wache(); kind.send(akt); };
  kind.on("message", (m) => { if (m.wo) { ort = m.wo; return wache(); } if (m !== "bereit" && m.abbruch && !m.nochmal) { sage(`${m.drole} : arrêt, un second essai`); schlange.unshift({ drole: m.drole, welt: m.welt, nochmal: true }); } else if (m !== "bereit") { ergebnis.push(m); sage(`${m.drole} (${m.welt === "leer" ? "listes vides" : "valeurs manquantes"}) : ${m.abbruch ? "ARRÊT" : `${m.schirme.length} écrans, ${m.fehler.length} faute(s), ${m.sek} s${m.rest ? " ; la page entière tombe, le reste n'est pas ouvert" : ""}`}`); akt = null; } weiter(); });
  kind.on("exit", () => { clearTimeout(uhr); if (akt) ergebnis.push({ ...akt, abbruch: `${hing ? "plus de réponse depuis 60 s" : "le processus s'est arrêté"}, dernier écran « ${ort} » : ${laut.slice(-400)}` }); ok(); });
})));
while (schlange.length) ergebnis.push({ ...schlange.shift(), abbruch: "pas joué" });

// ---------- la ligne du code : les cartes des sources du build ----------
// Un écran rouge : le même build une seconde fois, avec les cartes (les fichiers portent les mêmes noms) ; vert, personne n'attend pour elles.
const mitZeile = ergebnis.some((r) => !r.abbruch && r.fehler.some((f) => f.stapel || f.teile)); let kartenDist = dist;
if (mitZeile && !arg("dist")) { sage("des fautes : je cherche les lignes du code (2 minutes)…"); try { kartenDist = appBauen({ dist: path.join(TMP, "dist-spur-karten"), spur: true, karten: true }); } catch (e) { sage("cartes impossibles : " + String(e.message).slice(0, 120)); } }
const { TraceMap, originalPositionFor } = await import("@jridgewell/trace-mapping"); const karten = new Map();
const ort = (z) => { const m = z.match(/\/assets\/([^:?)\s]+\.js)[^:]*:(\d+):(\d+)/); if (!m) return null; const f = path.join(kartenDist, "assets", m[1] + ".map"); if (!karten.has(f)) karten.set(f, fs.existsSync(f) ? new TraceMap(fs.readFileSync(f, "utf8")) : null); const k = karten.get(f); if (!k) return null; const o = originalPositionFor(k, { line: +m[2], column: +m[3] - 1 }); return o.source ? { datei: path.relative(WURZEL, path.resolve(path.dirname(f), o.source)), zeile: o.line } : null; };
const stelle = (f) => { for (const t of [f.stapel, f.teile]) for (const z of t.split("\n")) { const o = ort(z); if (o && /^src\//.test(o.datei) && !/FaulerBildschirm|Rueckfall|errorLog/.test(o.datei)) return `${o.datei}:${o.zeile}`; } return "ligne inconnue"; };
const klar = (t) => { const m = t.match(/Minified React error #(\d+);.*?errors\/\d+\?(\S*)/); return m ? `React #${m[1]}${m[1] === "31" ? " (un objet affiché comme texte)" : ""} : ${decodeURIComponent(m[2].replace(/args\[\]=/g, "").replace(/&/g, " · ")).slice(0, 160)}` : t.replace(/\s+/g, " ").slice(0, 200); };
const gruppen = new Map(); let schirme = 0; const abbruch = ergebnis.filter((r) => r.abbruch);
for (const r of ergebnis) if (!r.abbruch) { schirme += r.schirme.length; for (const f of r.fehler) { const wo = f.stapel || f.teile ? stelle(f) : "", k = `${wo}|${f.art}|${f.text.slice(0, 120)}`; if (!gruppen.has(k)) gruppen.set(k, { wo, art: f.art, text: klar(f.text), bei: new Set() }); gruppen.get(k).bei.add(`${r.drole} › ${f.schirm}${r.welt === "leer" ? " (listes vides)" : ""}`); } }
console.log("");
for (const g of gruppen.values()) { const b = [...g.bei]; console.log(`FAUTE  ${g.wo || "—"}\n       ${g.art} : ${g.text}\n       ${b.slice(0, 6).join(" ; ")}${b.length > 6 ? ` ; et ${b.length - 6} autres` : ""}`); }
for (const r of abbruch) console.log(`ARRÊT  ${r.drole} (${r.welt}) : ${r.abbruch}`);
console.log(`\n${gruppen.size || abbruch.length ? "ROUGE" : "VERT"} : ${profile.length} profils, ${schirme} écrans ouverts, ${gruppen.size} faute(s), ${abbruch.length} arrêt(s), ${sek()} s`);
process.exit(gruppen.size ? 1 : abbruch.length ? 2 : 0);
