// C2-PS-INNEN-W2 · 23.12.2026 — ÉGALITÉ du Teil « sakra » avec le script d'origine (bus, ausfuhr/s7.js), sur le même monde inventé.
//   S7=<bus>/docs/plan-1217/planspiel-direkt-1223/ausfuhr/s7.js KARTE=<clés>.tsv BANK_TMP=… node scripts/planspiel-innen-w2-1223/sakra-gleich.mjs
//   Monde A : des décisions sans maison saisie, dans le domaine où s7 dit vrai (égalité exacte, l'identifiant mis à part).
//   Monde B : maisons, « Fahrt », « offen », séjour à venir, sans fin, personne déjà au lit : les écarts voulus, listés.
import fs from "node:fs";
import { bankNode } from "./bank-node.mjs";
process.on("unhandledRejection", (e) => console.log("nicht gefangen:", String((e && e.message) || e).slice(0, 160)));
const tag = (n) => { const d = new Date(Date.now() + n * 86400000); return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d); };
const e = (id, von, bis, o = {}) => ({ id, von, bis, wahl: "unterkunft", zurueck: false, name: "Testperson " + id.toUpperCase(), baustelle: "Prüffeld " + id.toUpperCase(), daten: { nachtSchicht: false, entschiedenAm: tag(-9) }, ...o });
const A = [e("a", tag(-1), tag(1)), e("b", tag(0), tag(0), { daten: { nachtSchicht: true } }), e("c", tag(-6), tag(-2)), e("d", tag(-8), tag(-7), { zurueck: true }), e("f", tag(-12), tag(-9), { daten: { nachtSchicht: true, entschiedenAm: tag(-20) } })];
const B = [...A, e("g", tag(-2), ""), e("h", tag(3), tag(5)), e("i", tag(-1), tag(2), { wahl: "fahrt" }), e("j", tag(1), tag(2), { wahl: "offen" }), e("k", tag(0), tag(2), { daten: { schritt: "bedarf_bestaetigt" } }), e("l", tag(-3), tag(-3), { wahl: "offen" })];
const legen = async (db, reihe) => { await db.query("delete from unterkunft_entscheidungen"); for (const x of reihe) await db.query("insert into unterkunft_entscheidungen (id, baustelle, von, bis, wahl, zurueckgenommen, daten) values ($1,$2,$3,$4,$5,$6,$7::jsonb)", [x.id, x.baustelle, x.von, x.bis, x.wahl, x.zurueck, JSON.stringify({ mitarbeiterId: "ma-" + x.id, mitarbeiterName: x.name, ...x.daten })]); };

const welt = process.argv[2] || "A";
const bank = await bankNode({ saat: async (db) => { if (welt === "A") { await db.query("update app_state set value = '{\"unterkuenfte\":[]}'::jsonb where key = 'state:unterkunft'"); await db.query("delete from schicht_zeilen").catch(() => {}); } await legen(db, welt === "A" ? A : B); } });
const { kontextNeu } = await bank.lade("/src/modules/planspielFassung/direkt/kontext.js"), { laufen } = await bank.lade("/src/modules/planspielFassung/direkt/lauf.js");
const { teil: quellen } = await bank.lade("/src/modules/planspielFassung/direkt/teile/quellen.js"), { teil } = await bank.lade("/src/modules/planspielFassung/direkt/teile/sakra.js");
const K = kontextNeu({ sb: bank.sb }); await laufen(K, [quellen]);
bank.zaehl.tabellen.clear();
const { bericht } = await laufen(K, [quellen, teil], { nur: new Set(["sakra"]) }), z = bericht.find((x) => x.name === "sakra");
if (z.zustand !== "fertig") { console.log(z); process.exit(1); }
const neu = K.SAKRA, tabellen = [...bank.zaehl.tabellen];
let alt = null;
const text = fs.readFileSync(process.env.S7, "utf8").replaceAll("2026-12-22", K.heute), F = Object.getPrototypeOf(async function () {}).constructor;
await new F("I", "Q", "IQ", "DB", "FS", "S", text)(K.I, K.Q, K.IQ, bank.db, { writeFileSync: (_p, t) => { alt = JSON.parse(t); } }, "");
neu.sakra = JSON.parse(JSON.stringify(neu.sakra));
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b), ohneId = (l) => l.map(({ id, ...o }) => o), nach = (l) => [...l].sort((a, b) => a.name.localeCompare(b.name));
const eigen = neu.unterkunft.objekte.filter((o) => /^unterkunft:/.test(o.id)), altN = nach(ohneId(alt.unterkunft.objekte)), neuN = nach(ohneId(JSON.parse(JSON.stringify(eigen))));
console.log(JSON.stringify({ welt, ms: z.ms, tabellen, sakraGleich: gleich(alt.sakra, neu.sakra), sakraDinge: neu.sakra.objekte.length, entscheidungen: altN.length, gleich: altN.filter((o) => neuN.some((x) => gleich(x, o))).length }));
for (const o of altN) { const x = neuN.find((y) => y.name === o.name); if (!x) console.log("  nicht mehr als Bett:", o.name, "| war", o.stufe); else if (!gleich(x, o)) console.log("  anders:", o.name, "|", o.stufe, o.zustand, o.grund, "→", x.stufe, x.zustand, x.grund); }
console.log("  Antwort alt:", alt.unterkunft.antwort, "\n  Antwort neu:", neu.unterkunft.antwort, "\n  Hinweise:", neu.unterkunft.hinweise, neu.unterkunft.nichtGelesen || "", "\n  Räume:", neu.unterkunft.achse.stufen.map((s) => `${s.name} ${neu.unterkunft.objekte.filter((o) => o.stufe === s.id).length}`).join(" · "), "\n  Achse gleich:", gleich(alt.unterkunft.achse, neu.unterkunft.achse), "HTTP", bank.http4);
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(neu));
await bank.zu(); process.exit(0);
