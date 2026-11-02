// ============================================================
//  r3638 · 01.11.2026 — K1-BAU-TEMPO-MAT : DER FESTE DATENSATZ DER ZEIT-BÄNKE.
//
//  Erfunden, deterministisch (eigener Zufall mit festem Samen), in der Größe,
//  die der Auftrag nennt (« hunderte MA, tausende Material-Buchungen ») :
//    · Material : 52 Wochen × 25 Kästen × 4 Zeilen = 5200 Planzeilen,
//      180 Artikel, 3000 Bewegungen, 300 Rückgaben, 120 Baustellen, 86 MA ;
//    · `vielfalt` mischt, was die Kette eines Artikels sonst noch liest :
//      Depot-Übergaben (offen), Storno-/Fehlschlag-/Annahme-Bezüge auf FREMDE
//      Bewegungen, verirrte `verbrauch`-Zeilen, defekte Rückgaben,
//      Baustellen in anderer Schreibweise, Lücken (null) im Plan.
//  Keine echten Namen : « MA 1 », « Baustelle 7 », « Artikel 12 ».
// ============================================================
import process from "node:process";

export function zufall(samen = 7) {
  let s = samen >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
const zwei = (n) => String(n).padStart(2, "0");

export function materialWelt({ vielfalt = false, wochen = 52, kaesten = 25, matJe = 4, artikel = 180,
  bewegungen = 3000, rueckgaben = 300, ma = 86, baustellen = 120, samen = 7 } = {}) {
  const r = zufall(samen);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const MA = Array.from({ length: ma }, (_, i) => `MA ${i + 1}`);
  const BS = Array.from({ length: baustellen }, (_, i) => `Baustelle ${i + 1}`);
  const KAT = ["absperrung", "signalmittel", "werkzeug", "verbrauch", "atws"];
  const inventar = Array.from({ length: artikel }, (_, i) => ({ id: `inv-${i}`, name: `Artikel ${i}`,
    kategorie: KAT[i % KAT.length], einheit: "Stück", bestand: 20 + (i % 50), mindest: i % 3 ? 5 : null,
    preis: (i % 40) + 1, lager: i % 7 ? "baustelle" : "buero" }));
  const start = Date.UTC(2025, 8, 1);   // Montag 01.09.2025
  const weeks = [];
  for (let w = 0; w < wochen; w++) {
    const mo = new Date(start + w * 7 * 86400000);
    const monday = `${zwei(mo.getUTCDate())}.${zwei(mo.getUTCMonth() + 1)}.${mo.getUTCFullYear()}`;
    const blocks = [];
    for (let k = 0; k < kaesten; k++) {
      const titel = pick(BS);
      blocks.push({ titles: Array.from({ length: 7 }, (_, d) => (d < 5 ? titel : "")), addr: `Straße ${k}`,
        days: Array.from({ length: 7 }, (_, d) => (d < 5 ? { uhrzeit: "07:00", kunde: "K", status: r() < 0.05 ? "storniert" : "", sid: `s-${w}-${k}-${d}` } : {})),
        pers: Array.from({ length: 4 }, () => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { name: pick(MA) } : {})) })),
        mat: Array.from({ length: matJe }, () => { const a = pick(inventar);
          return { name: a.name, artikelId: r() < 0.5 ? a.id : "", menge: String(1 + Math.floor(r() * 10)),
            tag: Math.floor(r() * 5), einheit: "Stück", status: "", standort: "" }; }) });
    }
    weeks.push({ tag: `W${w}`, monday, blocks });
  }
  const TYP = ["ausgabe", "ausgabe", "ausgabe", "rueckgabe", "rueckgabe", "verlust", "ausgabe"];
  const bew = [];
  for (let i = 0; i < bewegungen; i++) {
    const a = pick(inventar);
    const x = { id: `b${i}`, artikelId: a.id, typ: pick(TYP), menge: 1 + Math.floor(r() * 5), baustelle: pick(BS),
      empfaenger: pick(MA), wer: pick(MA), ts: new Date(start + i * 3 * 3600000).toISOString(),
      ...(r() < 0.1 ? { einheitNr: 1 + Math.floor(r() * 3) } : {}) };
    if (vielfalt) {
      const q = r();
      if (x.typ === "ausgabe" && q < 0.15) { x.uebergabeArt = "depot"; if (r() < 0.5) x.empfangBestaetigt = false; }
      if (q > 0.9 && bew.length) {
        const ziel = bew[Math.floor(r() * bew.length)];
        x.typ = "rueckgabe"; x[pick(["stornoVon", "fehlschlagVon", "annahmeVon"])] = ziel.id;
        const wahl = r(); if (wahl < 0.5) ziel.storniert = true; else if (wahl < 0.75) ziel.fehlgeschlagen = true;
      }
      if (q > 0.85 && q <= 0.9) x.typ = "verbrauch";
      if (x.typ === "rueckgabe" && r() < 0.1) x.zustand = "defekt";
      if (r() < 0.02) x.baustelleEntfallenAm = "2026-10-01";
      if (r() < 0.03) x.baustelle = `  ${x.baustelle.toUpperCase()} `;
    }
    bew.push(x);
  }
  const rg = Array.from({ length: rueckgaben }, (_, i) => { const a = pick(inventar);
    return { id: `r${i}`, artikelId: a.id, baustelle: pick(BS), menge: 1 + Math.floor(r() * 3),
      status: r() < 0.3 ? "pruefung" : "freigegeben", maName: pick(MA), maId: `ma-${i % ma}`,
      createdAt: new Date(start + i * 86400000).toISOString() }; });
  if (vielfalt && weeks[2]) weeks[2].blocks[1] = null;
  return { weeks, inventar, bewegungen: bew, rueckgaben: rg };
}

/** Ein Array, das zählt, wie oft eines seiner Elemente gelesen wird. */
export function zaehlend(arr) {
  const z = { n: 0 };
  const p = new Proxy(arr, { get(t, k, r) { if (typeof k === "string" && /^\d+$/.test(k)) z.n += 1; return Reflect.get(t, k, r); } });
  return [p, z];
}

/** CPU-Zeit (user+system) dieses Prozesses in ms — unter fremder Last ruhiger als die Wanduhr. */
export function cpuMs(fn) {
  const a = process.cpuUsage();
  const wert = fn();
  const b = process.cpuUsage(a);
  return { ms: (b.user + b.system) / 1000, wert };
}
