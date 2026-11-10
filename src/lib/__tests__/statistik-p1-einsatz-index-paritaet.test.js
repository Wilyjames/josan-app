// ============================================================
//  statistik P1 (10.11.2026) — LE RAPPROCHEMENT DES FACTURES NE RELIT PLUS
//  TOUS LES EINSÄTZE POUR CHAQUE FACTURE.
//
//  `buildGeld` cherchait la base de chaque facture par `valid.filter(...)` :
//  jusqu'à quatre passes sur TOUS les Einsätze retenus par ligne du registre
//  (Nr. au Kasten, A-Nummer, lien manuel, nom de Baustelle), `clean()` et
//  `nrmBst()` compris — factures × Einsätze. Et `weekEinsaetze(w)` se
//  redépliait une fois par Kasten numéroté de la semaine.
//  MESURÉ (54 semaines, 120 personnes, 48 Baustellen, 19 008 Einsätze,
//  400 factures ; machine chargée) : la part « Erlös » de buildGeld
//  4,4 s → 0,5 s. Un index bâti UNE fois (`einsatzIndex`) rend les mêmes
//  listes, dans le même ordre.
//
//  CE BANC TIENT LA PARITÉ, pas l'horloge :
//   ① chaque liste de l'index ≡ le `filter` d'avant, élément par élément ;
//   ② de bout en bout, les parts (`anteile`) de chaque facture du registre
//      sont celles que la règle écrite donne par relecture complète ;
//   ③ la propriété de vitesse sans chronomètre : la Nr. d'un Einsatz se
//      résout au plus une fois par Einsatz, quel que soit le nombre de factures.
//  (Pendant la correction : sortie complète de buildGeld — erloes,
//  erloesQuellen, unmatched, forderungen, rechnungen — identique à l'octet
//  avant/après sur 4 428 Einsätze retenus et 240 factures de tous les types.)
//  Monde de démonstration, inventé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { demoData } from "../demoData.js";
import { buildGeld, normFin, einsatzIndex, nrmBst } from "../geld.js";
import { clean } from "../format.js";
import { tagStart, tagEnde } from "../dates.js";

function welt(n = 5) {
  const d = demoData(); const weeks = [];
  for (let k = n - 1; k >= 0; k--) for (const w of d.weeks) {
    const m = new Date(w.monday); m.setDate(m.getDate() - 21 * k);
    const kopie = JSON.parse(JSON.stringify(w));
    (kopie.blocks || []).forEach((b, bi) => { if ((k + bi) % 3 === 0) b.rechnr = "RE-K" + ((k * 7 + bi) % 9); });
    weeks.push({ ...kopie, monday: m.toISOString(), tag: w.tag + "-" + k });
  }
  return { ...d, weeks };
}

let D, G0, bs, anrs, rows, fin;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
  D = welt();
  G0 = buildGeld(D, normFin({}), { nurErloes: true });
  bs = [...new Set(G0.valid.map((e) => e.baustelle))]; anrs = [...new Set(G0.valid.map((e) => e.anr).filter(Boolean))];
  rows = [];
  for (let i = 0; i < 60; i++) {
    const art = i % 5, mon = "2026-" + String(7 + (i % 4)).padStart(2, "0");
    const r = { nr: art === 0 ? "RE-K" + (i % 11) : "RE-" + i, anr: "", von: mon + "-01T00:00:00.000Z", bis: mon + "-28T00:00:00.000Z",
      netto: 1000 + i, brutto: 1190 + i, eingB: 1190 + i, eingNetto: 1000 + i, offen: 0, status: "bez.", kunde: "Kunde Muster", baustelle: "", datum: mon + "-28T00:00:00.000Z" };
    if (art === 1) r.anr = anrs[i % anrs.length];
    if (art === 2) r.anr = anrs[i % anrs.length] + " / " + anrs[(i + 2) % anrs.length];
    if (art === 3) r.baustelle = "  " + bs[i % bs.length].toUpperCase() + " ";
    if (art === 4) r.baustelle = "Unbekannt " + i;
    rows.push(r);
  }
  fin = normFin({ reglinks: { "RE-4": bs[1] } });
});
afterAll(() => vi.useRealTimers());

describe("statistik P1 — einsatzIndex ≡ les filtres d'avant", () => {
  it("⓪ le monde est assez riche pour juger : Kästen numérotés, A-Nummern, plusieurs Baustellen", () => {
    expect(G0.valid.length).toBeGreaterThan(150);
    expect(new Set(G0.valid.map((e) => G0.rnOf(e))).size).toBeGreaterThan(3);
    expect(anrs.length).toBeGreaterThan(2);
    expect(bs.length).toBeGreaterThan(5);
  });

  it("① nr · bst · bstN · mitAnr : mêmes Einsätze, même ordre, pour chaque clé", () => {
    const { valid, rnOf } = G0; const ix = einsatzIndex(valid, rnOf);
    const nrn = new Set(valid.map((e) => rnOf(e)));
    for (const x of [...nrn, "RE-inconnue", undefined]) expect(ix.nr.get(x) || []).toEqual(valid.filter((e) => rnOf(e) === x));
    for (const x of [...bs, "Nirgends"]) expect(ix.bst.get(x) || []).toEqual(valid.filter((e) => e.baustelle === x));
    for (const x of [...new Set(bs.map(nrmBst)), "nirgends"]) expect(ix.bstN.get(x) || []).toEqual(valid.filter((e) => nrmBst(e.baustelle) === x));
    const mengen = [new Set([anrs[0]]), new Set([anrs[1], anrs[0]]), new Set(anrs), new Set(["A-0000"]), new Set()];
    for (const set of mengen) {
      const erwartet = valid.filter((e) => e.anr && set.has(clean(e.anr)));
      const erhalten = ix.mitAnr(set);
      expect(erhalten.length).toBe(erwartet.length);
      erhalten.forEach((e, i) => expect(e).toBe(erwartet[i]));   // l'identité ET l'ordre
    }
  });

  it("② de bout en bout : les parts de chaque facture = la règle écrite, par relecture complète", () => {
    const G = buildGeld(D, fin, { rechnreg: { rows }, nurErloes: true });
    const { valid, rnOf } = G;
    const split = (s) => new Set(String(s || "").split(/[,;/]/).map((x) => clean(x)).filter(Boolean));
    let mitBasis = 0;
    for (const r of rows) {
      const von = tagStart(r.von), bis = tagEnde(r.bis);
      const inZ = (e) => !(von && e.date < von) && !(bis && e.date > bis);
      let base = valid.filter((e) => rnOf(e) === r.nr);                                   // 1) Nr. am Kasten — greift immer
      const set = split(r.anr);
      if (!base.length && set.size) base = valid.filter((e) => e.anr && set.has(clean(e.anr)) && inZ(e));   // 2) A-Nummer
      if (!base.length && fin.reglinks[r.nr]) base = valid.filter((e) => e.baustelle === fin.reglinks[r.nr] && inZ(e));   // 3) lien manuel
      if (!base.length && r.baustelle) { const bn = nrmBst(r.baustelle); if (bn) base = valid.filter((e) => nrmBst(e.baustelle) === bn && inZ(e)); }   // 4) nom
      const tot = base.reduce((s, e) => s + e.net, 0);
      let erwartet = null;
      if (tot) { erwartet = {}; base.forEach((e) => { erwartet[e.baustelle] = (erwartet[e.baustelle] || 0) + e.net / tot; }); mitBasis++; }
      expect(G.rechnungen.find((x) => x.nr === r.nr).anteile, r.nr).toEqual(erwartet);
    }
    expect(mitBasis, "le banc doit juger de vraies bases, pas des vides").toBeGreaterThan(15);
    expect(G.unmatched.length).toBe(rows.length - mitBasis);
    // et l'argent : rien ne se perd, rien ne se double
    const zugeteilt = Object.values(G.erloes).reduce((s, x) => s + x, 0);
    const erwartetEur = rows.reduce((s, r) => s + r.eingNetto, 0) - G.unmatched.reduce((s, r) => s + r.eingNetto, 0);
    expect(Math.round(zugeteilt * 100)).toBe(Math.round(erwartetEur * 100));
  });

  it("③ la Nr. d'un Einsatz se résout au plus une fois par Einsatz — 60 factures ou 600", () => {
    const zaehlen = (n) => { let gelesen = 0; const karte = new Proxy({}, { get() { gelesen++; return undefined; } });
      const G = buildGeld(D, fin, { rechnreg: { rows: Array.from({ length: n }, (_, i) => rows[i % rows.length]) }, nurErloes: true, schichtRechnung: karte });
      return { gelesen, valid: G.valid.length }; };
    const a = zaehlen(60), b = zaehlen(600);
    expect(a.gelesen).toBeLessThanOrEqual(a.valid);
    expect(b.gelesen).toBe(a.gelesen);
  });
});
