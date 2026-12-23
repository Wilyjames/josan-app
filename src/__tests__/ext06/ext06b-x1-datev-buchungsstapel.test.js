// ============================================================
//  EXT-06b · X1 · 28.10.2026 — LE BUCHUNGSSTAPEL QUE DATEV REFUSAIT
//  (Koordinator, Écran-Test Staging, Bericht 5 : `DATEV_Buchungen_2026.csv`,
//  EXTF 700/21, 166 Sätze — en-tête vide, Konto/Gegenkonto vides, Erlöse en
//  « S », Belegfeld 1 > 36 et Belegfeld 2 > 12, 10 colonnes, Belegdatum
//  TTMMJJJJ).
//
//  Rejoué ici sur le monde VT2609 (8 factures, 119 positions de coûts,
//  année 2026), par les mêmes sources que le bouton « DATEV Buchungen ».
//   ① le validateur EXTF 700 (`pruefeExtf`) relit le fichier d'AVANT et nomme
//      les défauts du rapport — c'est la preuve que le banc voit ce qu'il doit ;
//   ② le fichier d'APRÈS passe le validateur, ligne pour ligne ;
//   ③ les refus : réglage d'en-tête manquant, catégorie sans compte, période
//      à cheval sur deux exercices ;
//   ④ la caisse : les montants du fichier refont la Rentabilität-CSV
//      (Erlös netto au total ; Kraftstoff, Unterkunft et Fremdleistung par
//      Baustelle — les trois postes que la Rentabilität ne répartit pas).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { mondeJusqua } from "../vt2609/welt/messung.js";
import { sGet } from "../../lib/storage.js";
import { normFin, isRegStorno, registerNummern } from "../../lib/geld.js";
import { buchungsstapelSaetze, datevBuchungenCsv } from "../../lib/export/datev.js";
import { expandRecurring, rentabilitaetCsv } from "../../modules/statistik/logic.js";
import { buchungsstapelExtf, extfSaetze, pruefeExtf, skrVorschlag, EXTF_SPALTEN, belegfeld1,
  datevKopfFehlt } from "../../lib/export/datevBuchungsstapel.js";

const VON = "2026-01-01", BIS = "2026-12-31";
const EINST = Object.freeze({ berater: "29098", mandant: "55003", wjBeginn: "01-01",
  sachkontenlaenge: 4, skr: "SKR03", konten: skrVorschlag("SKR03") });
const JETZT = new Date(2026, 9, 28, 10, 0, 0, 0);
const felder = (z) => { const o = []; let c = "", q = false;
  for (let i = 0; i < z.length; i++) { const x = z[i];
    if (q) { if (x === '"' && z[i + 1] === '"') { c += '"'; i++; } else if (x === '"') q = false; else c += x; }
    else if (x === '"') q = true; else if (x === ";") { o.push(c); c = ""; } else c += x; }
  o.push(c); return o; };
const cent = (x) => Math.round((+x || 0) * 100);
const zahl = (s) => +String(s).replace(",", ".");

let W, quellen;
beforeAll(async () => {
  W = await mondeJusqua(undefined);
  const rr = await sGet("state:rechnreg", { rows: [] });
  const fin = normFin(W.fin);
  const inP = (d) => !!d && String(d).slice(0, 10) >= VON && String(d).slice(0, 10) <= BIS;
  quellen = {
    regRows: (rr.rows || []).filter((r) => !isRegStorno(r.status) && inP(r.datum)),
    manuelle: (fin.rechnungen || []).filter((r) => inP(r.datum)),
    usedNr: registerNummern(rr.rows || []),
    ausgaben: (fin.ausgaben || []).filter((a) => inP(a.datum))
      .map((a) => ({ id: a.id, kategorie: a.typ, bezeichnung: a.notiz, betrag: a.betrag, datum: a.datum })),
    positionen: expandRecurring(W.kostenPositionen, { bis: BIS }).filter((k) => k && inP(k.datum)),
  };
}, 300000);

describe("① le validateur voit les défauts du rapport sur le fichier d'AVANT", () => {
  it("en-tête vide, 10 colonnes, Konto vide, Belegfeld trop longs", () => {
    const alt = datevBuchungenCsv(buchungsstapelSaetze(quellen), { bezeichnung: "Josan 2026" });
    const f = pruefeExtf(alt.split("\n").join("\r\n").replace(/\r\r/g, "\r"));
    const hat = (re) => expect(f.some((x) => re.test(x)), String(re)).toBe(true);
    hat(/Kopf 11: Beraternummer/); hat(/Kopf 12: Mandantennummer/); hat(/Kopf 13: WJ-Beginn/);
    hat(/Kopf 15: Datum vom/); hat(/Spaltenkopf: 10 Spalten/);
  });
  it("chaque ligne d'avant porte ses défauts : Konto vide, Belegfeld 1 > 36, Erlös en S", () => {
    const saetze = buchungsstapelSaetze(quellen);
    expect(saetze.filter((s) => String(s.belegfeld1).length > 36).length).toBeGreaterThan(40);
    expect(saetze.filter((s) => String(s.belegfeld2).length > 12).length).toBeGreaterThan(40);
    expect(saetze.slice(0, quellen.regRows.length).every((s) => s.sollHaben === "S")).toBe(true);
  });
});

describe("② le fichier d'APRÈS passe le validateur EXTF 700", () => {
  it("aucun écart, 125 colonnes, une ligne par écriture non nulle", () => {
    const saetze = extfSaetze(quellen);
    const p = buchungsstapelExtf(saetze, EINST, { von: VON, bis: BIS, bezeichnung: "Josan 2026", jetzt: JETZT });
    expect(p.ok).toBe(true);
    expect(p.ohneKonto).toEqual([]);
    expect(pruefeExtf(p.text)).toEqual([]);
    const zeilen = p.text.split("\r\n").filter(Boolean);
    expect(felder(zeilen[1])).toEqual([...EXTF_SPALTEN]);
    expect(EXTF_SPALTEN).toHaveLength(125);
    expect(zeilen.length - 2).toBe(saetze.filter((s) => cent(s.betrag)).length);
    expect(p.text.charCodeAt(0)).not.toBe(0xFEFF);
  });
  it("l'en-tête porte les réglages : Berater, Mandant, WJ-Beginn, Sachkontenlänge, Datum vom/bis, SKR", () => {
    const p = buchungsstapelExtf(extfSaetze(quellen), EINST, { von: VON, bis: BIS, bezeichnung: "Josan 2026", jetzt: JETZT });
    const k = felder(p.text.split("\r\n")[0]);
    expect(k).toHaveLength(31);
    expect(k.slice(0, 6)).toEqual(["EXTF", "700", "21", "Buchungsstapel", "13", "20261028100000000"]);
    expect([k[10], k[11], k[12], k[13], k[14], k[15], k[16], k[21], k[26]])
      .toEqual(["29098", "55003", "20260101", "4", "20260101", "20261231", "Josan 2026", "EUR", "03"]);
  });
  it("Erlöse en H sur le compte de recette, coûts en S, Gutschrift/Differenz inversée", () => {
    const p = buchungsstapelExtf(extfSaetze(quellen), EINST, { von: VON, bis: BIS, jetzt: JETZT });
    const erl = p.zeilen.filter((z) => z.kategorie === "erloes");
    expect(erl).toHaveLength(8);
    expect(erl.every((z) => z.sollHaben === "H" && z.konto === "8400" && z.gegenkonto === "1400")).toBe(true);
    const kosten = p.zeilen.filter((z) => z.kategorie !== "erloes");
    for (const z of kosten) expect([z.nr, z.sollHaben]).toEqual([z.nr, z.betrag >= 0 ? "S" : "H"]);
    expect(kosten.some((z) => z.sollHaben === "H")).toBe(true);   // les Belegdifferenzen négatives
  });
  it("Belegfeld 1 stable d'un tirage à l'autre et unique dans le fichier ; le numéro qui tient garde sa forme", () => {
    const a = buchungsstapelExtf(extfSaetze(quellen), EINST, { von: VON, bis: BIS, jetzt: JETZT });
    const b = buchungsstapelExtf(extfSaetze(quellen), EINST, { von: VON, bis: BIS, jetzt: JETZT });
    expect(a.zeilen.map((z) => z.beleg1)).toEqual(b.zeilen.map((z) => z.beleg1));
    expect(new Set(a.zeilen.map((z) => z.beleg1)).size).toBe(a.zeilen.length);
    expect(a.zeilen.filter((z) => z.kategorie === "erloes").map((z) => z.beleg1)).toContain("RE-VT2609-9003-N1");
    expect(belegfeld1("kraftstoff:anfrage:c34bc3d6-38ec-4df1-82d1-b0a9d4df1265", "kraftstoff")).toMatch(/^KRA-[0-9A-Z]{7}$/);
    expect(a.text).toBe(b.text);
  });
});

describe("③ les refus nommés", () => {
  it("sans réglages : pas de fichier, et chaque manque est nommé", () => {
    const p = buchungsstapelExtf(extfSaetze(quellen), null, { von: VON, bis: BIS });
    expect(p.ok).toBe(false); expect(p.text).toBeNull();
    expect(p.kopfFehlt).toEqual(datevKopfFehlt({}));
    expect(p.kopfFehlt.join(" ")).toMatch(/Beraternummer.*Mandantennummer.*Wirtschaftsjahres.*Sachkontenlänge.*Kontenrahmen/);
  });
  it("une catégorie sans compte : ses lignes restent dehors et sont comptées", () => {
    const konten = { ...EINST.konten }; delete konten.verpflegung;
    const p = buchungsstapelExtf(extfSaetze(quellen), { ...EINST, konten }, { von: VON, bis: BIS, jetzt: JETZT });
    expect(p.ok).toBe(true);
    const n = extfSaetze(quellen).filter((s) => s.kategorie === "verpflegung").length;
    expect(p.ohneKonto).toEqual([expect.objectContaining({ kategorie: "verpflegung", anzahl: n })]);
    expect(p.zeilen.some((z) => z.kategorie === "verpflegung")).toBe(false);
    expect(pruefeExtf(p.text)).toEqual([]);
  });
  it("une semaine à cheval sur deux exercices est refusée", () => {
    const p = buchungsstapelExtf(extfSaetze(quellen), EINST, { von: "2026-12-28", bis: "2027-01-03" });
    expect(p.ok).toBe(false);
    expect(p.fehler.join(" ")).toMatch(/zwei Wirtschaftsjahren/);
  });
});

describe("④ la caisse : le fichier refait la Rentabilität-CSV", () => {
  const rent = () => {
    const [kopf, ...z] = rentabilitaetCsv(W.rent).trim().split("\r\n").map(felder);
    return z.map((r) => Object.fromEntries(kopf.map((k, i) => [k, r[i]])));
  };
  it("Σ Erlös netto des factures du fichier = Erloes de la ligne Summe", () => {
    const p = buchungsstapelExtf(extfSaetze(quellen), EINST, { von: VON, bis: BIS, jetzt: JETZT });
    const summe = rent().find((r) => r.Baustelle === "Summe");
    const netto = p.zeilen.filter((z) => z.kategorie === "erloes").reduce((s, z) => s + cent(z.netto), 0);
    expect(netto).toBe(cent(zahl(summe.Erloes)));
    expect(netto).toBe(18930000);
  });
  it("par Baustelle : Kraftstoff, Unterkunft, Fremdleistung du fichier = colonnes de la Rentabilität", () => {
    const p = buchungsstapelExtf(extfSaetze(quellen), EINST, { von: VON, bis: BIS, jetzt: JETZT });
    // les montants du TEXTE, rapprochés des lignes qui les ont écrits
    const txt = p.text.split("\r\n").filter(Boolean).slice(2).map(felder);
    expect(txt.map((f) => cent(zahl(f[0])) * (f[1] === "H" ? -1 : 1)))
      .toEqual(p.zeilen.map((z) => cent(z.betragAbs) * (z.sollHaben === "H" ? -1 : 1)));
    const signe = (z) => (z.sollHaben === "S" ? 1 : -1) * cent(z.betragAbs);
    const je = (b, kat) => p.zeilen.filter((z) => z.baustelle === b && z.kategorie === kat).reduce((s, z) => s + signe(z), 0);
    let n = 0;
    for (const r of rent().filter((x) => /^VT2609-B0\d /.test(x.Baustelle))) {
      expect([r.Baustelle, "kraftstoff", je(r.Baustelle, "kraftstoff")]).toEqual([r.Baustelle, "kraftstoff", cent(zahl(r.Kraftstoff))]);
      expect([r.Baustelle, "unterkunft", je(r.Baustelle, "unterkunft")]).toEqual([r.Baustelle, "unterkunft", cent(zahl(r.Unterkunft))]);
      const zeile = W.rent.zeilen.find((z) => z.baustelle === r.Baustelle);
      const fl = ((zeile.kategorien || []).find((k) => k.kategorie === "fremdleistung") || {}).betrag || 0;
      expect([r.Baustelle, "fremdleistung", je(r.Baustelle, "fremdleistung")]).toEqual([r.Baustelle, "fremdleistung", cent(fl)]);
      n++;
    }
    expect(n).toBe(7);
  });
});

describe("le bouton « DATEV Buchungen » passe par cette porte", () => {
  it("StatistikBereich appelle buchungsstapelExtf avec les réglages, et plus datevBuchungenCsv", () => {
    const jsx = readFileSync(new URL("../../modules/statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");
    expect(jsx).toMatch(/buchungsstapelExtf\(saetze, ctx\.st\.einstellungen && ctx\.st\.einstellungen\.datev/);
    expect(jsx).toMatch(/if \(!p\.ok\) \{/);
    expect(jsx).not.toMatch(/datevBuchungenCsv\(/);
    // A6 23.12. : les réglages sont montés par DatevKonten, qui dit au-dessus ce qui n'a pas de compte.
    expect(jsx).toMatch(/<DatevKonten /); expect(readFileSync("src/modules/statistik/components/DatevKonten.jsx", "utf8")).toMatch(/<DatevEinstellungen /);
  });
});
