// P-INNEN-SIGNALE · 20.12.2026 (ordre COORD2 n°102, L2) — banc de fix:planspiel_innen_signale_1220.
// DONNÉES INVENTÉES, aucune requête réseau, aucune écriture. Scène : _signale1220Szene.js.
//  AUS : le rendu des 15 intérieurs est IDENTIQUE À L'OCTET à celui de la prod af681c95c5 (empreintes sha256 de _signale1220Ref.json,
//        produites par scripts/c3-innen-signale-1220/ref.test.jsx sur af681c95c5), avec et sans `meldungen` ; les fonctions rendent
//        l'objet reçu lui-même.
//  AN  : la source `signale` est lue par les 12 lecteurs à liste + la section Signale de Baustelle et de Mitarbeiter (« gelesen »,
//        plus « Signale: nicht gelesen ») ; sans `meldungen` : rien n'est posé (« nicht gelesen » comme avant, jamais 0) ;
//        paie, absence, message réglé : jamais comptés ; titel / text / details / daten : jamais montrés.
import { describe, it, expect, afterAll, vi } from "vitest";
import crypto from "node:crypto";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { karteVon, quellenVon, moduleLaden, meldungenVon, allesRendern, LISTE, DOMAENEN, FALLE } from "./_signale1220Szene.js";
import REF from "./_signale1220Ref.json";
import { INNEN_SIGNALE_1220_SCHALTER, innenSignaleQuellen, innenSignaleSektion, signaleAusMeldungen, innenSignaleAn } from "../innenSignale1220.js";
vi.mock("../../lesen/ablaeufeV2_1216.gen.json", async (orig) => (await import("./_katalogHier1223.js")).katalogHier(await orig()));   // les gestes nés depuis la référence, nommés

const sha = (s) => (s == null ? null : crypto.createHash("sha256").update(s).digest("hex"));
const fuer = (o) => Object.fromEntries(Object.entries(o).map(([d, v]) => [d, { sha256: sha(v.html), laenge: v.html == null ? null : v.html.length }]));
afterAll(() => schalterLeserSetzen(null));

async function szene(plus, mitMeldungen) {
  const karte = karteVon(plus);
  schalterLeserSetzen(() => karte);
  const q = quellenVon(karte);
  const quellen = mitMeldungen ? { ...q, meldungen: meldungenVon(await moduleLaden(), q.baustellen[0].id) } : q;
  return { karte, quellen, r: await allesRendern(quellen, karte) };
}

describe("fix:planspiel_innen_signale_1220 — AUS : la prod af681c95c5 à l'octet", () => {
  it("clé absente, sans et avec meldungen : empreintes = référence af681c95c5", async () => {
    expect(REF.basis).toBe("af681c95c5");
    expect(fuer((await szene([], false)).r)).toEqual(REF.ohneMeldungen);
    expect(fuer((await szene([], true)).r)).toEqual(REF.mitMeldungen);
  }, 120000);
  it("clé ≠ \"an\" ou illisible : les mêmes objets", async () => {
    const q = { meldungen: [], baustellen: [] }, m = { domaene: "baustelle", signale: [] };
    for (const an of [() => false, (k) => (k === INNEN_SIGNALE_1220_SCHALTER ? "an" : false), () => { throw new Error("x"); }]) {
      expect(innenSignaleAn(an)).toBe(false);
      for (const d of DOMAENEN) { expect(innenSignaleQuellen(d, q, { an, codes: {} })).toBe(q); expect(innenSignaleSektion(d, m, { signale: [] }, { an })).toBe(m); }
    }
  });
});

describe("fix:planspiel_innen_signale_1220 — AN", () => {
  it("les 12 lecteurs à liste, Baustelle et Mitarbeiter lisent signale ; Signale inchangé", async () => {
    const { r } = await szene([INNEN_SIGNALE_1220_SCHALTER], true);
    const aus = (await szene([], true)).r;
    for (const d of [...LISTE, "baustelle", "mitarbeiter"]) {
      const m = r[d].modell;
      expect(r[d].art, d).toBe("innen");
      expect(Array.isArray(m.signale), d).toBe(true);
      expect(m.stand.quellen.signale, d).toBe("gelesen");
      expect((m.nichtGelesen || []).some((x) => x && x.id === "signale"), d).toBe(false);
      expect(r[d].html, d).not.toMatch(/Signale: nicht gelesen/);
      expect(r[d].html, d).not.toBe(aus[d].html);
    }
    // un message par lecteur dans la scène ; + tausch_offen (Anträge), fz_panne (Fuhrpark), material_nicht_bereit (Material) de la personne / la Baustelle
    const ZAHL = { antraege: 2, fuhrpark: 2, material: 2 };
    for (const d of LISTE) expect(r[d].modell.signale.reduce((s, x) => s + x.anzahl, 0), d).toBe(ZAHL[d] || 1);
    // Mitarbeiter m1 : fz_panne (ziel person) + tausch_offen (an ma:m1) ; ni l'absence, ni la paie, ni le message réglé
    expect(r.mitarbeiter.modell.signale.map((s) => [s.code, s.anzahl])).toEqual([["fz_panne", 1], ["tausch_offen", 1]]);
    expect(r.baustelle.modell.signale.map((s) => [s.code, s.anzahl])).toEqual([["material_nicht_bereit", 1]]);
    expect(r.signale.html).toBe(aus.signale.html);   // l'intérieur Signale ne change pas
    for (const d of DOMAENEN) {
      expect(r[d].html, d).not.toContain(FALLE);
      if (d === "signale") continue;   // son catalogue (inchangé, comme la prod) nomme le type d'absence ; jamais relié à une personne
      expect(r[d].html, d).not.toMatch(/Abwesenheit zu bearbeiten|lohn_ist_abweichung/);
      expect(JSON.stringify(r[d].modell.signale), d).not.toMatch(/abwesenheit|lohn/i);
    }
  }, 120000);
  it("sans meldungen : rien n'est posé — « nicht gelesen » comme la prod, jamais 0", async () => {
    const an = await szene([INNEN_SIGNALE_1220_SCHALTER], false);
    expect(fuer(an.r)).toEqual(REF.ohneMeldungen);
  }, 120000);
  it("la dérivation : paie, absence, réglé, sans id : dehors ; seuls des identifiants lus", () => {
    const e = signaleAusMeldungen([
      { id: "a", typ: "fz_panne", titel: FALLE, ziel: { objekt: { art: "person", id: "m9" } } },
      { id: "b", typ: "abwesenheit_offen", ziel: { objekt: { art: "person", id: "m9" } } },
      { id: "c", typ: "lohn_ist_abweichung" }, { id: "d", typ: "fz_panne", bestaetigt_am: "x" }, { typ: "fz_panne" }, null,
      { id: "e", typ: "material_nicht_bereit", ziel: { baustelleKey: "BS Nord" } },
    ], { baustellen: [{ id: "bs-nord", name: "BS Nord" }] });
    expect(e.map((x) => [x.id, x.code, x.ma || null, x.baustelle || null])).toEqual([["meldung:a", "fz_panne", "m9", null], ["meldung:e", "material_nicht_bereit", null, "bs-nord"]]);
    expect(JSON.stringify(e)).not.toContain(FALLE);
    expect(signaleAusMeldungen(null)).toBe(null);
  });
});
