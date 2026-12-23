// C4-ABNAHME-3 · 23.12.2026 — D1, D2 et D3 livrés par les VRAIS Teile et Bauer du direct, sur le monde INVENTÉ du banc, posés en fichiers pour la page.
//   node scripts/planspiel-direkt-wege-1223/daten-bauen.mjs <CLES….tsv du bus> <dossier planspiel-direkt-1223 du bus> <dossier de sortie>
//   puis : seite-bauen.mjs <bus>/docs/plan-1217 <dossier de la page> <dossier de sortie>
// UHR=2026-…T10:00:00+01:00 : tout le banc à cette heure. PROFIL=einsatzleiter : les droits de ce profil (Teil `rechte`), le paquet sans montants de K12.
// Se lance dans un dépôt où les branches du direct sont réunies.
import fs from "node:fs"; import path from "node:path"; import { oeffnen, uhrStellen } from "./bank-daten.mjs";
const [karte, bus, ziel] = process.argv.slice(2), profil = process.env.PROFIL || "chefin"; if (!ziel) { console.error("Aufruf: daten-bauen.mjs <CLES….tsv> <bus>/docs/plan-1217/planspiel-direkt-1223 <ordner>"); process.exit(2); }
if (process.env.UHR) uhrStellen(process.env.UHR);
const B = await oeffnen({ karte, bus: path.resolve(bus), profil }); console.log("Profil:", profil, "· Teile:", B.teile.length, "· Fehler beim Laden:", JSON.stringify(B.fehler), "· Lesezeit:", new Date().toString());
const t = Date.now(), K = B.kontextNeu({ sb: B.sb, jetzt: Date.now(), profil }), r = await (B.R ? B.R.laufenMitRechten : B.laufen)(K, B.teile);
console.log(`Durchgang: ${Date.now() - t} ms ; Ordnung: ${JSON.stringify(r.fehler)}`);
for (const e of r.bericht) if (e.zustand !== "fertig" || e.nurTeil || (e.nichtSichtbar && e.nichtSichtbar.length)) console.log(`  ${e.zustand} ${e.name}: ${String(e.text || e.grund || "").slice(0, 200)} ${JSON.stringify(e.nichtSichtbar || "").slice(0, 200)}`);
for (const s of (r.rechte && r.rechte.saetze) || []) console.log("  Rechte:", typeof s === "string" ? s : JSON.stringify(s));
let d3 = {}, d1 = K.werte.get("D1"), d2 = K.werte.get("D2"); for (const [n, w] of K.werte) if (n.startsWith("Z_")) d3[n.slice(2)] = w;
if (!d1) console.log("D1: nicht geliefert"); if (!d2) console.log("D2: nicht geliefert");
if (d1 && d2 && B.P && B.I) { const ich = B.I.ichVon(profil); d3.profil = { ...(d3.profil || {}), ich }; const p = B.P.fuerProfil({ d1, d2, d3 }, ich.k); d1 = p.d1; d2 = p.d2; d3 = p.d3; }
fs.mkdirSync(ziel, { recursive: true }); const schreib = (n, x) => x !== undefined && fs.writeFileSync(path.join(ziel, n), JSON.stringify(x));
schreib("d1.json", d1); schreib("d2.json", d2); schreib("d3.json", d3); schreib("bericht.json", { am: new Date().toISOString(), profil, bericht: r.bericht, rechte: r.rechte }); console.log("D3:", Object.keys(d3).join(", "));
console.log("schreibend:", [...new Set(B.rufe.filter((x) => !/^(GET|HEAD)$/.test(x[0]) && !/^rpc\//.test(x[1])).map((x) => x[0] + " " + x[1]))].join(", ") || "nichts");
await B.zu(); process.exit(0);
