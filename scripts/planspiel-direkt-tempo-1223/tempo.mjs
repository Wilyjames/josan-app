// K2 · 23.12.2026 : OÙ PASSE LE TEMPS D'UNE RELECTURE, Teil par Teil : requêtes d'un côté, calcul de l'autre. Base INVENTÉE, aucun réseau.
// Trois passages sur le même état : « Basis » (PGlite répond), « nur Rechnen » (les réponses reçues sont rendues tout de suite), « Netz » (les mêmes
// réponses, chacune après --latenz ms). Le résultat JSON est réduit à une empreinte par nom : deux versions du code se comparent ainsi.
// Avec --gleichzeitig 3 (le réglage de l'hôte), les Teile se chevauchent : seul le total compte alors, pas la part de chacun.
// `--teile alle` : tous les Teile du dossier.
//   BANK_TMP=… node scripts/planspiel-direkt-tempo-1223/tempo.mjs --karte <CLES.tsv> [--key state:fuelreq] [--latenz 60] [--json f] [--wert f] [--prof]
import fs from "node:fs"; import crypto from "node:crypto";
import { dienstStarten } from "../planspiel-direkt-dokumente-1223/dienst.mjs"; import { kartelesen } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d = null) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }; process.on("unhandledRejection", () => {});
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "planspiel:baustelle_weg_1222", ...(arg("an", "") ? arg("an").split(",") : [])];
const d = await dienstStarten({ karte: { ...kartelesen(arg("karte")), ...Object.fromEntries(AN.map((k) => [k, "an"])), verlauf: "tables" } }); await d.stadt.an("chefin");
const P = "/src/modules/planspielFassung/direkt/", { kontextNeu } = await d.stadt.L(P + "kontext.js"), { laufen, betroffen, alleTeile } = await d.stadt.L(P + "lauf.js"); const VORN = process.argv.includes("--zwei") ? await d.stadt.L(P + "oeffnen.js") : null;   // --zwei : le passage en deux temps
// ce que la coque de l'app a déjà posé quand la ville s'ouvre : qui est là, et ses droits
(await d.stadt.L("/src/lib/verlauf.js")).setVerlaufAkteur({ name: "Bank", drole: "chefin" }); { const R = await d.stadt.L("/src/lib/rechte.js"); R.setRechteProfil("chefin"); await R.rechteLaden(d.stadt.sb).catch(() => {}); }
const NUR = arg("teile", "quellen,dokumente,bau-dok,dok,bau,haeuser,einzel,bsplan,bs_alt").split(","), teile = (await alleTeile()).teile.filter((t) => NUR.includes("alle") || NUR.includes(t.name));
const echt = globalThis.fetch, band = new Map(); let modus = "basis", rufe = []; const LAT = +arg("latenz", 60);
globalThis.fetch = async (u, i = {}) => {
  const url = String((u && u.url) || u), k = `${i.method || "GET"} ${url.replace(/^https?:\/\/[^/]+/, "")} ${i.body || ""}`, z = { k, von: performance.now() }; rufe.push(z);
  try {
    if (modus !== "basis" && band.has(k)) { const b = band.get(k); if (modus === "netz") await new Promise((r) => setTimeout(r, LAT)); return new Response(b.leer ? null : b.text, { status: b.status, headers: b.kopf }); }
    if (modus !== "basis") z.fremd = true;
    const r = await echt(u, i), text = await r.text(), kopf = [...r.headers].filter(([n]) => !/content-(encoding|length)|transfer/.test(n)), leer = [204, 304].includes(r.status); band.set(k, { text, kopf, status: r.status, leer }); return new Response(leer ? null : text, { status: r.status, headers: kopf });
  } finally { z.bis = performance.now(); }
};
/** Longueur du temps où au moins une requête était en route. */
const offen = (l) => { let s = 0, e = -1; for (const z of [...l].sort((a, b) => a.von - b.von)) { if (z.bis > e) { s += z.bis - Math.max(e, z.von); e = z.bis; } } return Math.round(s); };
const T0 = Date.parse(arg("jetzt", "2026-12-23T11:00:00Z")); let K = null;
const lauf = async (m, wen) => { modus = m; const alt = K; K = await kontextNeu({ sb: d.stadt.sb, alt, jetzt: T0 }); rufe = []; const alle = [], t = performance.now();
  const o = { gleichzeitig: +arg("gleichzeitig", 1) }, erste = VORN && !wen ? VORN.ersteTeile(teile) : []; if (erste.length) { K.erst = true; await laufen(K, erste, o); K.erst = false; wen = [VORN.REST]; }
  const r = await laufen(K, teile, { ...o, tabellen: wen, melde: (z) => { alle.push({ ...z, rufe, n: rufe.length, versch: new Set(rufe.map((x) => x.k)).size, wartet: offen(rufe.filter((x) => x.bis)), fremd: rufe.filter((x) => x.fremd).length }); rufe = []; } }); void r; return { ms: Math.round(performance.now() - t), alle }; };
const KEY = arg("key", "state:fuelreq"), wen = ["app_state#" + KEY]; console.log("betroffen:", [...betroffen(teile, wen)].join(", "));
const zeigen = (n, l) => { console.log(`\n${n}: ${l.ms} ms`); for (const z of l.alle) if (z.ms || z.zustand !== "behalten") console.log(`  ${z.name.padEnd(10)} ${z.zustand.padEnd(9)} ${String(z.ms).padStart(5)} ms · ${z.n} Rufe, ${z.versch} verschiedene, wartet ${z.wartet} ms${z.fremd ? `, ${z.fremd} neu` : ""} ${z.grund || ""}`); };
await lauf("basis", null); await lauf("basis", wen); const B = await lauf("basis", wen); zeigen("Basis", B);
const R = []; for (let i = 0; i < 3; i++) R.push(await lauf("rechnen", wen)); if (arg("prof") !== null || process.argv.includes("--prof")) { const { Session } = await import("node:inspector/promises"); const s = new Session(); s.connect(); await s.post("Profiler.enable"); await s.post("Profiler.start"); await lauf("rechnen", wen); await lauf("rechnen", wen); const { profile } = await s.post("Profiler.stop"); fs.writeFileSync(arg("prof-datei", "/tmp/tempo.cpuprofile"), JSON.stringify(profile)); }
R.sort((a, b) => a.ms - b.ms); zeigen("nur Rechnen (Mitte von 3)", R[1]); const N = []; for (let i = 0; i < 3; i++) N.push(await lauf("netz", wen)); N.sort((a, b) => a.ms - b.ms); zeigen(`Netz ${LAT} ms (Mitte von 3)`, N[1]);
if (process.argv.includes("--neu")) console.log("nicht im Band:", [...new Set(R[1].alle.flatMap((z) => z.rufe.filter((x) => x.fremd).map((x) => x.k.slice(0, 260))))].join("\n  "));
if (process.argv.includes("--orte") && K.werte.has("BAU")) console.log("Orte (ms):", Object.entries(K.werte.get("BAU")).map(([n, x]) => [n, x.ms]).sort((a, b) => b[1] - a[1]).map((x) => x.join(" ")).join(", "));
const doppelt = {}; for (const z of N[1].alle) { const c = {}; for (const x of z.rufe) c[x.k] = (c[x.k] || 0) + 1; doppelt[z.name] = Object.entries(c).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${n}× ${k.slice(0, 170)}`); } if (process.argv.includes("--doppelt")) console.log(JSON.stringify(doppelt, null, 1));
// l'empreinte : la même forme avant et après ; les durées (`ms`) et l heure de lecture (`gelesenAm`) n en font pas partie
const ord = (x) => (x instanceof Map ? { __Map: [...x].map(ord) } : x instanceof Set ? { __Set: [...x].map(ord) } : x instanceof Date ? x.toISOString() : Array.isArray(x) ? x.map(ord) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).filter((k) => k !== "ms").sort().map((k) => [k, k === "gelesenAm" && x[k] ? "gelesen" : ord(x[k])])) : typeof x === "function" ? "fn" : x);
const wert = {}; for (const n of teile.flatMap((t) => t.liefert).filter((n) => !["I", "IQ", "Q"].includes(n)).sort()) if (K.werte.has(n)) wert[n] = JSON.stringify(ord(K.werte.get(n)));
console.log("\nEmpreinte", Object.entries(wert).map(([n, t]) => `${n} ${crypto.createHash("sha1").update(t).digest("hex").slice(0, 10)} (${Math.round(t.length / 1024)} KB)`).join(" · "));
// --gegen : une vraie Absage écrite dans la base, la relecture partielle, puis un passage tout neuf à la même heure figée : tout doit être égal
if (process.argv.includes("--gegen")) { const lies = async () => { const v = (await d.db.query("select value from public.app_state where key = 'state:conf2'")).rows[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
  const c = await lies(), tag = K.werte.get("WOCHE").tag, y = Object.entries(c).filter(([n]) => n.startsWith(tag + "_")).flatMap(([, x]) => Object.values(x.schichten || {})).find((x) => x.st === "bestaetigt"); y.st = "abgelehnt"; y.grund = "Probe";
  await d.db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:conf2'", [JSON.stringify(c)]);
  const bild = () => Object.fromEntries(teile.flatMap((t) => t.liefert).filter((n) => !["I", "IQ", "Q"].includes(n) && K.werte.has(n)).map((n) => [n, JSON.stringify(ord(K.werte.get(n)))])), vor = bild();
  await lauf("basis", arg("melden", "app_state#state:conf2,app_state#state:notifv2,zwilling_fakten").split(",")); const teil = bild(); K = null; await lauf("basis", null); const neu = bild();
  console.log("Absage ändert:", Object.keys(teil).filter((n) => teil[n] !== vor[n]).length, "Namen"); fs.writeFileSync(arg("gegen") + "-teil.json", JSON.stringify(teil)); fs.writeFileSync(arg("gegen") + "-neu.json", JSON.stringify(neu)); }
if (arg("wert")) fs.writeFileSync(arg("wert"), JSON.stringify(wert)); console.log("HTTP-Fehler", JSON.stringify(d.http4)); process.exit(0);
