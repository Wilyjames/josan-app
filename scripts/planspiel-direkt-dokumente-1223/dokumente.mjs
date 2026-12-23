// ============================================================
//  K4 · 23.12.2026 — BEWEIS : un document déposé dans l'app arrive au bon endroit de la ville, avec ce qu'il débloque.
//  L'appareil (fil à part, sa propre mémoire) passe par les vraies fonctions de l'app ; la ville relit avec le socle du direct (Teile `quellen` et
//  `dokumente`, Bauer `dok`). `bau` et `KENN` : le vrai Teil / Bauer s'il est là, sinon la même chose que ausfuhr/s2.js et bauen.mjs (contrat).
//  Base INVENTÉE, aucun réseau. node scripts/planspiel-direkt-dokumente-1223/dokumente.mjs --karte <tsv> [--json <fichier>]
// ============================================================
import fs from "node:fs";
import { dienstStarten } from "./dienst.mjs";
import { kartelesen } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : null; };
process.on("unhandledRejection", () => {});
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "planspiel:baustelle_weg_1222"];
const d = await dienstStarten({ karte: { ...(arg("karte") ? kartelesen(arg("karte")) : {}), ...Object.fromEntries(AN.map((k) => [k, "an"])), verlauf: "tables" } });
const B = [], pruef = (was, ok, ist) => { B.push({ was, ok: !!ok, ist }); console.log(ok ? "  gut " : "  ROT ", was, ok ? "" : JSON.stringify(ist).slice(0, 600)); };

// Ausgangslage : der Führerschein einer Person, die ein Fahrzeug hat, ist abgelaufen ; ein zweites Fahrzeug derselben Regel hat auch keinen TÜV mehr
const FP = await d.lies("state:fuhrpark"); for (const p of ["joris-fernbach", "linus-tannreich"]) FP.fuehrerscheine[p].gueltigBis = "2026-01-31"; await d.schreib("state:fuhrpark", FP);
await d.stadt.an("chefin");
const P = "/src/modules/planspielFassung/direkt/", { kontextNeu } = await d.stadt.L(P + "kontext.js"), { laufen, betroffen, alleTeile } = await d.stadt.L(P + "lauf.js");
const { teile: da } = await alleTeile(), hat = (w) => da.some((t) => t.liefert.includes(w)), nur = da.filter((t) => ["quellen", "dokumente", "bau-dok", "bau", "haeuser", "einzel", "bsplan", "bs_alt", "lnGeld"].includes(t.name));
const HAEUSER = ["einsatzleiter", null].flatMap((p) => (p ? [["einsatzleitung", { domaene: "profil", ziel: p }]] : ["wochenplan", "mitarbeiter", "fuhrpark", "kraftstoff", "verwaltung", "berichte"].map((h) => [h, { domaene: h, ziel: null }])));
if (!hat("BAU")) nur.push({ name: "bau*", braucht: ["Q", "I", "IQ"], liefert: ["BAU"], tabellen: ["app_state"], async rechne(K) { const aus = {}; for (const [h, ref] of HAEUSER) { const r = await K.I.innenLesen(ref, { profil: K.profil, heute: K.heute, q: K.Q, quellen: K.IQ }); aus[h] = { m: (r && r.modell && r.modell.modell1222) || null }; } return { BAU: aus }; } });
if (!hat("KENN")) nur.push({ name: "kenn*", braucht: ["BAU"], liefert: ["KENN"], tabellen: [], async rechne(K) { const KENN = {}; let n = 0; for (const [h, x] of Object.entries(K.BAU)) for (const o of (x.m || {}).objekte || []) (KENN[o.id] ||= []).push([h, x.m.achse.stufen.findIndex((s) => s.id === o.stufe), n++]); return { KENN }; } });
let K = null; const ms = [], eigen = [];
const lies = async (geaendert = null) => { const alt = K, t = Date.now(); K = kontextNeu({ sb: d.stadt.sb, alt }); const wen = geaendert && betroffen(nur, geaendert), r = await laufen(K, nur, { nur: wen }); ms.push(Date.now() - t); eigen.push(["dokumente", "bau-dok"].map((n) => (r.bericht.find((e) => e.name === n) || {}).ms)); const x = r.bericht.filter((e) => !["fertig", "behalten"].includes(e.zustand)); if (x.length) console.log("  nicht gelesen:", JSON.stringify(x)); return K.werte.get("DOKUMENTE"); };
const stand = async () => new Map((await d.db.query("select key, version from public.app_state")).rows.map((r) => [r.key, r.version]));
/** Un geste sur l'appareil, puis la relecture que le temps réel demanderait : les clés vraiment écrites, rien d'autre. */
const geste = async (name, fn, x) => { const vorher = K.werte.get("DOKUMENTE"), a = await stand(); await d.geraet(fn, x); const b = await stand(), k = [...b].filter(([q, v]) => a.get(q) !== v).map(([q]) => q); const D = await lies(k.map((q) => "app_state#" + q)); console.log(`\n### ${name} · geschrieben: ${k.join(", ")} · gelesen in ${ms.at(-1)} ms`); for (const n of D.neu.filter((n) => !(vorher || { neu: [] }).neu.includes(n))) console.log("   ", n.satz, "|", n.haus, "/", n.raum, "| frei:", n.frei.map((f) => f.satz).join(" ") || "nichts", "| wartet:", n.wartet.map((f) => f.satz).join(" ; ") || "nichts"); return D; };
const vonId = (D, id) => D.liste.find((x) => x.id === id), neuVon = (D, id) => D.neu.find((x) => x.id === id);

let D = await lies(); console.log("Ausgang:", D.liste.length, "Dokumente,", ms[0], "ms"); pruef("Alle vier Häuser gelesen", !D.nichtGelesen.length, D.nichtGelesen);
pruef("Erste Lesung: nichts gilt als neu", D.neu.length === 0, D.neu); D = await lies(["app_state"]); pruef("Ruhe: eine zweite Lesung meldet nichts", D.neu.length === 0, D.neu);
const schichten = D.liste.find((x) => x.id === "dokument:pa-md-si-10"), haus = K.BAU.verwaltung.m.objekte.find((o) => o.id === "dokument:pa-md-si-10"), n = +(/(\d+) Schicht/.exec(haus.grund) || [0, 0])[1];
pruef("Abgelaufener Nachweis: dieselbe Zahl Schichten wie im Haus Verwaltung", n > 0 && schichten.haelt.filter((h) => h.art === "schicht").length === n, [n, schichten.haelt]);
pruef("Jede Schicht hat eine Nummer in der Stadt", Object.values(K.Z_dok.d).flatMap((x) => x.w).every(([, i]) => i != null), Object.values(K.Z_dok.d));

D = await geste("Tankbeleg vom Handy", async (L, an) => { await an("mitarbeiter"); await an("kraftstoff"); const S = await L("/src/lib/storage.js"), R = (await L("/src/modules/kraftstoff/repository.js")).kraftstoffRepository, f = await S.sGet("state:fuelreq", null), tx = f.transaktionen.find((t) => t.anfrageId === "pa-kf-3"); await R.belegEinreichen({ maId: "arvid-brachfeld", transaktionId: tx.id, dateiId: "uebung-1", belegBetrag: 1, kmStand: 1000 }); });
pruef("Tankbeleg liegt im Raum „Tankbeleg zu prüfen“", (vonId(D, "anfrage:pa-kf-3") || {}).raum === "Tankbeleg zu prüfen", vonId(D, "anfrage:pa-kf-3")); pruef("… er gibt noch nichts frei", neuVon(D, "anfrage:pa-kf-3") && !neuVon(D, "anfrage:pa-kf-3").frei.length && neuVon(D, "anfrage:pa-kf-3").wartet.length === 1, neuVon(D, "anfrage:pa-kf-3"));
D = await geste("Tankbeleg geprüft und abgeschlossen", async (L) => { const S = await L("/src/lib/storage.js"), R = (await L("/src/modules/kraftstoff/repository.js")).kraftstoffRepository, wer = { bearbeiter: "Übung", rolle: "kraftstoff" }, holen = async () => { const f = await S.sGet("state:fuelreq", null), tx = f.transaktionen.find((t) => t.anfrageId === "pa-kf-3"); return f.belege.find((b) => b.transaktionId === tx.id); }; let b = await holen(); if ((b.teile || []).length) { for (const t of b.teile) await R.belegTeilPruefen({ belegId: b.id, teilId: t.id, betragFinal: 1, ...wer }); b = await holen(); if (b.status === "eingereicht") await R.belegAbschliessen({ belegId: b.id, ...wer }); } else await R.belegPruefen({ belegId: b.id, betragFinal: 1, ...wer }); });
pruef("Die Tankanfrage ist frei", (neuVon(D, "anfrage:pa-kf-3") || { frei: [] }).frei.some((f) => f.art === "anfrage"), D.neu);
const schein = async (L, an, sb, x) => { await an("fuhrpark"); await (await L("/src/modules/fuhrpark/repository.js")).fuhrparkRepository.fuehrerscheinSetzen(x, { nummer: "UEB-NEU", klasse: "B", gueltigBis: "2031-12-31", geprueftVon: "Übung", rolle: "fuhrpark" }); };
D = await geste("Führerschein, Fahrzeug sonst in Ordnung", schein, "joris-fernbach"); let e = neuVon(D, "schein:joris-fernbach") || { frei: [], wartet: [] };
pruef("Das Fahrzeug ist wieder frei, sonst sperrt nichts", e.frei.length === 1 && e.frei[0].id === "fahrzeug:pa-fz-4" && !e.wartet.length, e); pruef("… und steht im Fuhrpark unter „Im Einsatz“", K.BAU.fuhrpark.m.objekte.find((o) => o.id === "fahrzeug:pa-fz-4").stufe === "vergeben");
D = await geste("Führerschein, aber der TÜV fehlt weiter", schein, "linus-tannreich"); e = neuVon(D, "schein:linus-tannreich") || { frei: [], wartet: [] };
pruef("Führerschein gilt, und der TÜV bleibt genannt", e.frei.length === 1 && e.wartet.some((w) => /TÜV abgelaufen/.test(w.satz)), e);
const Q = { id: "k4-q1", maId: "pa-ma-06", name: "SiPo-Schein (Übung)", ablauf: "2028-06-30", fileId: "uebung-2", fname: "x.pdf" };
D = await geste("Nachweis vom Handy", async (L, an, sb, x) => { await an("master"); const S = await L("/src/lib/storage.js"); await S.sSet("state:qualis", [...(await S.sGet("state:qualis", [])), x]); }, Q); e = neuVon(D, "beleg:quali:k4-q1") || { frei: [], wartet: [] };
pruef("Nachweis liegt unter „Noch nicht geprüft“ und gibt noch nichts frei", vonId(D, "beleg:quali:k4-q1")?.raum === "Noch nicht geprüft" && !e.frei.length, e); pruef("… die Schichten warten auf ihn", e.wartet.filter((w) => w.art === "schicht").length === n, e.wartet);
D = await geste("Nachweis übernommen", async (L, an, sb, x) => { await an("verwaltung"); await (await L("/src/modules/verwaltung/nachweisUebernahme.js")).nachweisUebernehmen(x); }, Q); e = neuVon(D, "dokument:dok-q-k4-q1") || { frei: [], wartet: [] };
pruef("Übernommen, aber ungeprüft: Person und Schichten warten weiter", !e.frei.length && e.wartet.some((w) => w.art === "person") && e.wartet.filter((w) => w.art === "schicht").length === n, e);
D = await geste("Nachweis geprüft", async (L) => { await (await L("/src/modules/verwaltung/repository.js")).verwaltungRepository.dokumentPruefen({ id: "dok-q-k4-q1", status: "geprueft", akteur: "Übung" }); }); e = neuVon(D, "dokument:dok-q-k4-q1") || { frei: [], wartet: [] };
pruef("Geprüft: Schichten und Person sind frei", e.frei.filter((w) => w.art === "schicht").length === n && e.frei.some((w) => w.art === "person"), e);
D = await geste("Leistungsnachweis eingereicht", async (L, an) => { await an("lnb"); const S = await L("/src/lib/storage.js"), idx = await S.sGet("state:ln", {}); void idx; const R = (await L("/src/modules/ln/repository.js")).lnRepository, W = await L("/src/lib/dates.js"); void W; const h = new Date(), mo = new Date(h.getFullYear(), h.getMonth(), h.getDate() - ((h.getDay() + 6) % 7)), so = new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + 6), z = (n) => String(n).padStart(2, "0"), tag = `${z(mo.getDate())}.${z(mo.getMonth() + 1)}-${z(so.getDate())}.${z(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`; await R.einreichen({ key: `${tag}|1|1`, fileId: "uebung-3", fname: "ln.pdf", wer: "Übung", quelle: "ln_manager" }); });
e = D.neu.find((x) => x.sorte === "leistungsnachweis" && x.um === K.uhr) || { wartet: [] }; pruef("Leistungsnachweis ist angekommen und nennt seine Schicht", e.wartet.length === 1 || e.lage === "gut", D.neu[0]);
const LG = () => K.LNGELD.schichten.find((s) => s.id === "schicht:1-1"), vorher = [LG().ln, K.LNGELD.nachgewiesen.stunden]; pruef("lnGeld sagt dasselbe: eingereicht, nicht belegt", LG().ln === "eingereicht" && LG().belegt === false, LG());
D = await geste("Leistungsnachweis angenommen", async (L) => { const S = await L("/src/lib/storage.js"), R = (await L("/src/modules/ln/managementRepository.js")).lnManagementRepository, [key, rec] = Object.entries(await S.sGet("state:ln", {})).filter(([, r]) => r.fileId === "uebung-3")[0]; await R.akzeptieren({ key, rec, akteur: "Übung", baustelle: "Übung", wer: "Übung" }); });
e = D.neu.find((x) => x.sorte === "leistungsnachweis") || { frei: [], wartet: [] }; pruef("Angenommen: Die Stunden der Schicht sind belegt", e.lage === "gut" && e.frei.length === 1 && e.frei[0].art === "stunden", e);
pruef("lnGeld sagt dasselbe: angenommen, um genau diese Stunden mehr", LG().ln === "akzeptiert" && LG().belegt && LG().stunden > 0 && Math.abs(K.LNGELD.nachgewiesen.stunden - vorher[1] - LG().stunden) < 0.01, [vorher, LG(), K.LNGELD.nachgewiesen]); pruef("Der Stand der Rechnung kommt aus lnGeld", e.wartet.length === 1 && e.wartet[0].satz.endsWith(LG().rechnungText.replace(/^Rechnung /, "")), [e.wartet, LG().rechnungText]);
if (K.werte.has("D1")) {   // avec le vrai Bauer `haeuser` : le numéro désigne bien la chose nommée par la phrase
  const o = K.D1.o, haupt = (t) => String(t || "").split(/ [–·] /)[0], falsch = K.DOKUMENTE.neu.map((n, i) => [n, K.Z_dok.neu[i].o]).filter(([n, i]) => i != null && !(o[i] && (n.satz.includes(haupt(o[i].n).replace(/^Führerschein von /, "")) || o[i].n.split(" – ").some((t) => n.satz.includes(t)))));
  const paare = K.Z_dok.neu.flatMap((n) => [...n.f, ...n.w]).concat(Object.values(K.Z_dok.d).flatMap((x) => x.w)).filter(([, i]) => i != null), schief = paare.filter(([t, i]) => !(o[i] && t.includes(haupt(o[i].n).trim())));
  pruef("Echtes D1: jede Nummer trifft das genannte Ding", !falsch.length && !schief.length && paare.length > 0, { falsch: falsch.map(([n, i]) => [n.satz, o[i] && o[i].n]), schief: schief.map(([t, i]) => [t, o[i] && o[i].n]) });
}
pruef("Kein Dokument der Medizin, kein Dateiname in den Daten der Seite", !/x\.pdf|uebung-|medizin|attest/i.test(JSON.stringify(K.Z_dok)), 0); pruef("Keine abgewiesene Anfrage an die Datenbank", !Object.keys(d.http4).length, d.http4);
console.log(`\n${B.filter((x) => x.ok).length} von ${B.length} gut · Lesung nach einem Gerät: ${ms.slice(2).map((x) => x + " ms").join(", ")} · Teil/Bauer allein (ms): ${eigen.map((x) => x.join("/")).join(", ")} · Z_dok ${JSON.stringify(K.Z_dok).length} Zeichen`);
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ B, ms, Z_dok: K.Z_dok }, null, 1));
process.exit(B.every((x) => x.ok) ? 0 : 1);
