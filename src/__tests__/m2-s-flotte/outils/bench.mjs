// exploration (non commité) : coût d'une écriture selon la taille du blob
import { basisAufbauen, als } from "../../droits-fuites/_basis.js";
const db = await basisAufbauen();
const tage = (i) => `2026-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`;
const fuel = (n) => ({
  anfragen: Array.from({ length: n }, (_, i) => ({ id: "a" + i, maId: "ma-" + (i % 60), name: "Person " + (i % 60), status: "abgeschlossen", tag: tage(i), betragVorschlag: 40 + i % 9, betragFreigegeben: 40, kmEinfach: 33, startAdresse: "Musterweg " + i + ", 12345 Ort", zielAdresse: "Baustelle " + (i % 40), fahrzeugId: "fz-" + (i % 20), nachrichten: [{ von: "ma", text: "bitte", ts: i }] })),
  transaktionen: Array.from({ length: n }, (_, i) => ({ id: "t" + i, anfrageId: "a" + i, betrag: 40, ts: "2026-05-01T10:00:00Z", status: "gesendet" })),
  belege: Array.from({ length: n }, (_, i) => ({ id: "b" + i, transaktionId: "t" + i, maId: "ma-" + (i % 60), status: "geprueft", belegBetrag: 39.5 + (i % 7), kmStand: 10000 + i * 37, dateiId: "datei-" + i, dateien: ["datei-" + i], dateienSha256: ["sha" + i], ocrTickets: [{ ticketNr: "T" + i, station: "ARAL " + (i % 9), datum: tage(i), betrag: 39.5 + (i % 7), menge: 20 + (i % 5), uhrzeit: "10:" + String(i % 60).padStart(2, "0") }] })),
  chats: [], verbrauchRegeln: {}, konten: Object.fromEntries(Array.from({ length: 60 }, (_, i) => ["ma-" + i, { saldo: 0 }])),
  bewegungen: Array.from({ length: n }, (_, i) => ({ id: "bw" + i, maId: "ma-" + (i % 60), betrag: -1, grund: "tankbeleg_differenz" })),
  lohnabzuege: [], rueckzahlungen: [], doppelFreigaben: [],
});
const mat = (n) => ({
  inventar: Array.from({ length: 300 }, (_, i) => ({ id: "m" + i, name: "Artikel " + i, kategorie: "werkzeug", einheit: "Stk", bestand: 10, mindest: 2, preis: 5, code: "W-" + String(i).padStart(4, "0") })),
  bewegungen: Array.from({ length: n }, (_, i) => ({ id: "bw" + i, materialId: "m" + (i % 300), typ: "ausgabe", menge: 1, baustelle: "BS " + (i % 40), tag: tage(i), status: "ausgegeben", empfaengerId: "ma-" + (i % 60), ts: "2026-05-01T10:00:00Z" })),
  rueckgaben: Array.from({ length: Math.floor(n / 4) }, (_, i) => ({ id: "r" + i, materialId: "m" + (i % 300), maId: "ma-" + (i % 60), menge: 1, status: "bestaetigt" })),
  verbrauch: [], nichtErhalten: [], audit: Array.from({ length: n }, (_, i) => ({ id: "au" + i, typ: "material_ausgabe", ts: "2026-05-01T10:00:00Z", wer: "x", artikel: "m" + (i % 300) })),
  miete: Array.from({ length: Math.floor(n / 10) }, (_, i) => ({ id: "mi" + i, artikel: "Bagger " + i, von: tage(i), bis: tage(i + 3), preisTag: 120, baustelle: "BS " + (i % 40) })),
  vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, geloeschteStammdaten: {},
});
const messen = async (key, wert, aendern, rolle) => {
  const v0 = JSON.stringify(wert); const ta = performance.now();
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1,$2,1,now()) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, v0]);
  console.log("  pose initiale ms", key, Math.round(performance.now() - ta)); const zeiten = [];
  for (let k = 0; k < 5; k++) {
    aendern(wert, k);
    const v = JSON.stringify(wert);
    const t = performance.now();
    await als(db, rolle, () => db.query("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1", [key, v]));
    zeiten.push(performance.now() - t);
  }
  zeiten.sort((a, b) => a - b);
  return { ko: Math.round(v0.length / 1024), median: Math.round(zeiten[2]), min: Math.round(zeiten[0]), max: Math.round(zeiten[4]) };
};
for (const n of (process.argv[2] || "100").split(",").map(Number)) {
  const f = fuel(n);
  console.log("fuelreq", n, JSON.stringify(await messen("state:fuelreq", f, (w, k) => { w.anfragen[3].status = "s" + k; }, "kraftstoff")));
  const f2 = fuel(n);
  console.log("fuelreq+beleg", n, JSON.stringify(await messen("state:fuelreq", f2, (w, k) => { w.belege.push({ id: "neu" + k, transaktionId: "t1", maId: "ma-1", status: "eingereicht", belegBetrag: 12.34 + k, kmStand: 999000 + k, dateien: [], ocrTickets: [{ ticketNr: "N" + k, station: "X", datum: "2026-11-1" + k, betrag: 12.34 + k, menge: 9 }] }); }, "kraftstoff")));
  const m = mat(n);
  console.log("material", n, JSON.stringify(await messen("state:material", m, (w, k) => { w.bewegungen[3].status = "s" + k; }, "material")));
}
